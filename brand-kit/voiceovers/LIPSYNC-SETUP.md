# Lip-syncing LEXIS's real footage on CPU (MuseTalk) — working setup, 15 Dec 2026

Why this file exists: `brand-kit/dr-hiring/hiring/reads.mjs` says the "LEXIS reads"
clip was lip-synced with MuseTalk on CPU, but the repo recorded no setup steps, so
the method could not be repeated. This is a setup that ran end to end in a Claude
Code cloud container (4 CPUs, 15 GB RAM, no GPU) on 15 Dec 2026. It is not a
product dependency and nothing in the app imports it.

Cost: free. No credits. MuseTalk and its weights are MIT-licensed.

## Result of the first test

An 8 s Thai clip (an existing Aom narration, used only to test Thai) lip-synced onto
her website footage took **926 s** on 4 CPUs: about 4 min of face detection, then
about 1.75 s per frame in the model. Face detection is cached with `--saved_coord`,
so a second clip on the same footage skips it. Budget **about 15 min per 18 s
clip**. Visually clean at phone size (natural mouth shapes, no blending seam).
Whether the mouth timing matches Thai speech was **not verified by anything but
eyes**: a mouth-motion/audio-loudness correlation gave +0.19 for the output and
+0.16 for the untouched footage, so it cannot tell them apart.

## Environment

Python 3.11, in a venv outside the repo (`uv venv /home/user/mt-env --python 3.11`).

```bash
source /home/user/mt-env/bin/activate
uv pip install torch==2.0.1 torchvision==0.15.2 torchaudio==2.0.2 --index-url https://download.pytorch.org/whl/cpu
uv pip install numpy==1.23.5 opencv-python-headless==4.9.0.80 diffusers==0.30.2 accelerate==0.28.0 \
  transformers==4.39.2 huggingface_hub==0.30.2 librosa==0.11.0 einops==0.8.1 soundfile==0.12.1 \
  omegaconf ffmpeg-python moviepy "imageio[ffmpeg]" tqdm scipy pillow
uv pip install mmengine
uv pip install "mmcv==2.0.1" -f https://download.openmmlab.com/mmcv/dist/cpu/torch2.0.0/index.html   # prebuilt wheel exists for cp311
uv pip install "mmdet==3.1.0"
# mmpose needs three workarounds:
uv pip install pip setuptools wheel cython
uv pip install --no-build-isolation chumpy xtcocotools        # chumpy's setup.py imports pip
uv pip install --no-deps "mmpose==1.1.0"
uv pip install json_tricks munkres matplotlib scipy
uv pip install "setuptools<70"                                 # mmengine still imports pkg_resources
```

Skipped on purpose: `tensorflow` and `gradio` from MuseTalk's requirements (inference
does not use them). mmcv pulls in a non-headless `opencv-python`; `import cv2` still works.

## Code and weights

Code: `git clone --depth 1 https://github.com/TMElyralab/musetalk` (third-party, MIT).
Weights go in its `models/` folder, v1.5 only (about 4 GB), downloaded with
`huggingface_hub.snapshot_download(..., allow_patterns=[...])`. The `huggingface-cli`
module path differs in newer versions, so use the Python API:

| Repo | Files | To |
|---|---|---|
| `TMElyralab/MuseTalk` | `musetalkV15/musetalk.json`, `musetalkV15/unet.pth` | `models/` |
| `stabilityai/sd-vae-ft-mse` | `config.json`, `diffusion_pytorch_model.bin` | `models/sd-vae` |
| `openai/whisper-tiny` | `config.json`, `pytorch_model.bin`, `preprocessor_config.json` | `models/whisper` |
| `yzd-v/DWPose` | `dw-ll_ucoco_384.pth` | `models/dwpose` |
| `ManyOtherFunctions/face-parse-bisent` | `79999_iter.pth`, `resnet18-5c106cde.pth` | `models/face-parse-bisent` |

The face-parsing weight is a Google Drive link in MuseTalk's own script; the Hugging
Face mirror above has the same two files. The training-only syncnet weight is not needed.

## Face footage

Her real website footage, the continuous 8.4 to 19.2 s take of
`frontend/public/marketing/lexis-intro-hero.mp4`, played forward then reversed
(a ping-pong, as `reads.mjs` describes) so a clip longer than 10.8 s does not jump:

```bash
ffmpeg -ss 8.4 -t 10.8 -i lexis-intro-hero.mp4 -an -r 25 -vf scale=720:966 fwd.mp4
ffmpeg -i fwd.mp4 -vf reverse rev.mp4
printf "file 'fwd.mp4'\nfile 'rev.mp4'\n" > list.txt
ffmpeg -f concat -safe 0 -i list.txt -c:v libx264 -crf 14 -pix_fmt yuv420p face-loop.mp4   # 21.76 s
```

## Run

```bash
cat > task.yaml <<'EOF'
task_0:
 video_path: "/abs/path/face-loop.mp4"
 audio_path: "/abs/path/voice.wav"      # 16 kHz mono wav
EOF
cd musetalk && export PYTHONPATH=$PWD
python -m scripts.inference --inference_config task.yaml --result_dir out \
  --unet_model_path models/musetalkV15/unet.pth --unet_config models/musetalkV15/musetalk.json \
  --whisper_dir models/whisper --version v15 --ffmpeg_path /usr/bin --batch_size 4 \
  --saved_coord --output_vid_name clip.mp4
```

Output is `out/v15/clip.mp4`, 25 fps, same size as the input, with the audio attached.
The `sd-vae` "no safetensors" line in the log is harmless.

## What is still not built

A Thai caption and card builder over the lip-synced clip (the `reads.mjs` layout, in
LEXIS's own palette rather than Digital Renaissance's). See
`brand-kit/social-os/2026-12-week-1/LEXIS-ON-CAMERA.md` for the plan, the six
first-person scripts and the open decisions.

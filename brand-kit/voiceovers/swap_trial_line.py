# Replaces a badly heard "ทดลองฟรีสิบห้านาที" with a clean take of the same
# words, same voice, from another reel (24 Dec 2026).
#
# Why: in vo-live-th-grammar-freeze.mp3 whisper-1 and gpt-4o-transcribe both
# heard "25 minutes", on the whole file and on the clip alone. ฟรี running into
# สิบห้า sounds like ยี่สิบห้า. The trial is 15 minutes, so a listener would be
# told the wrong offer. Grab and coffee were heard correctly most of the time
# but not every time. Re-recording would also have meant paying for the
# lip-sync again; the swapped line is within a few percent of the same length,
# so the mouth still fits.
#
# Cuts fall inside silences measured with ffmpeg silencedetect. Output is
# lexis-cam/vo-cam-<key>.mp3, which build_lexis_cam.mjs prefers over
# vo-live-<key>.mp3. The originals are left alone.
import os, subprocess
import numpy as np

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lexis-cam')
SR = 24000
# key: (start, end) of the line to replace, source reel, (start, end) there
SWAPS = {
    'th-grammar-freeze': ((16.69, 19.87), 'th-colleague', (16.06, 19.15)),
    'th-grab': ((18.17, 19.97), 'th-directions', (19.00, 20.78)),
    'th-coffee': ((18.34, 20.17), 'th-directions', (19.00, 20.78)),
}

def load(path, *flt):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, *flt, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

rms = lambda x: float(np.sqrt(np.mean(x ** 2)))
PAD = 0.06  # keep a little of the silence each side, for the fades

for key, ((a, b), src, (sa, sb)) in SWAPS.items():
    base = load(f'{D}/vo-live-{key}.mp3')
    tempo = (sb - sa) / (b - a)
    assert 0.94 < tempo < 1.06, (key, tempo)
    line = load(f'{D}/vo-live-{src}.mp3', '-af',
                f'atrim={sa - PAD}:{sb + PAD},asetpts=PTS-STARTPTS,atempo={tempo:.5f}')
    i = int((a - PAD) * SR); n = min(len(line), len(base) - i)
    line = line[:n] * (rms(base[int(a * SR):int(b * SR)]) / rms(line))
    f = int(0.04 * SR); up = np.linspace(0, 1, f)
    line[:f] = line[:f] * up + base[i:i + f] * (1 - up)
    line[-f:] = line[-f:] * up[::-1] + base[i + n - f:i + n] * (1 - up[::-1])
    base[i:i + n] = line
    out = f'{D}/vo-cam-{key}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', out],
                   input=np.clip(base, -1, 1).tobytes(), check=True)
    print(key, f'<- {src}  tempo {tempo:.3f}  {len(base) / SR:.2f}s')

"""LEXIS Pinterest batch: 70 image pins + 30 video pins, scheduled 7 images
and 3 videos a day for 10 days, with a title, description, alt text, board
and tracked link for every pin in CAPTIONS.md (and pins.json for scheduling).

Run from the repo root (owner's plan, 22 Dec 2026):
    python3 brand-kit/pinterest/build_pins.py           # everything
    python3 brand-kit/pinterest/build_pins.py images    # skip the videos
Needs what ../reels/social/build_social.py needs (imageio-ffmpeg fonttools
brotli pillow requests) plus node with the frontend's playwright-core.

Audience. Pinterest in Thailand is small; Pinterest's strength is English-
speaking travellers planning a trip. So every pin here is English, about
Thailand, and pitches LEXIS's Thai practice: the same audience and CTA as the
travel reels.

Where the words come from, so nothing drifts:
- every Thai phrase, its tone-marked romanization and meaning is read from
  ../carousel/phrases.data.mjs, the copy the carousels already print. Pins
  pick phrases by their Thai text and add only a short English headline;
- places, tips and dishes are read from build_social.py's TOP10 / GUIDES /
  DISHES, the copy the travel reels already use, photos included;
- the trial length (and whether a card is needed) is read from facts.js.
Copy rules are the repo's (CLAUDE.md): no human or teacher claims, no
"AI" wording, no outcome promises, prices only from facts.js (none here).

Photos are Unsplash (free for commercial use; credits in
../reels/social/CREDITS.md). No pin shows LEXIS's face and nothing is
AI-generated, so Pinterest's AI-modified label does not apply.
"""
import json, os, re, subprocess, sys, tempfile
from datetime import date, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'brand-kit', 'reels', 'social'))
import build_social as bs  # noqa: E402  (converts fonts into its own temp dir on import)

IMG, VID = os.path.join(HERE, 'img'), os.path.join(HERE, 'video')
FACTS = open(os.path.join(ROOT, 'frontend/src/content/facts.js'), encoding='utf8').read()
CARD = re.search(r'TRIAL\s*=\s*\{[^}]*cardRequired:\s*(true|false)', FACTS, re.S)
TRIAL = f'Try {bs.TRIAL_MIN} minutes free' + ('' if CARD and CARD.group(1) == 'true' else ', no card needed') + '.'
SITE = 'https://learnwithlexis.com/'
CAMPAIGN = 'pinterest-2026-12'
START = date(2026, 12, 23)  # day 1. Move it if the account is linked later; see CAPTIONS.md.
IMG_TIMES = ['07:00', '09:00', '11:00', '13:00', '16:00', '19:00', '21:00']
VID_TIMES = ['08:00', '15:00', '20:00']
B_PHRASES, B_TRAVEL, B_FOOD = 'Thai Phrases for Travellers', 'Thailand Travel Tips', 'Thai Food: What to Order'
PITCH = ('Practise saying it out loud with LEXIS, a voice conversation partner for English and Thai. ' + TRIAL)
PITCH_LIST = PITCH.replace('saying it', 'saying them')

# ---- phrases, read from the carousel copy ----------------------------------
dump = subprocess.run(['node', '--input-type=module', '-e',
                       "import {CAROUSELS} from './brand-kit/carousel/phrases.data.mjs';"
                       "console.log(JSON.stringify(CAROUSELS.filter(c => c.lang === 'en')))"],
                      cwd=ROOT, check=True, capture_output=True, text=True).stdout
DECKS = {c['id']: c for c in json.loads(dump)}
P = {}  # Thai text -> {th, rom, en, note, deck}
for c in DECKS.values():
    for g in c['phrases']:
        for it in g['items']:
            P[it['th']] = dict(it, note=g.get('note'), deck=c['id'])
POLITE = 'End with ครับ (khráp) if you’re a man, or ค่ะ (khâ) if you’re a woman.'
# A pin stays findable for months, so a note written for one week of the
# carousels ("this week") is reworded here for the pins only.
NOTE_FOR_PINS = {'สุขสันต์วันคริสต์มาส': 'You’ll see it on mall signs all over Bangkok in December.'}

# (Thai text as in the data, headline, photo key, board). The headline is the
# only new copy; the Thai, romanization and meaning come from P.
SINGLE = [
    ('สุขสันต์วันคริสต์มาส', 'Merry Christmas', 'rooftop', B_PHRASES),
    ('สวัสดีปีใหม่', 'Happy New Year', 'yi_peng', B_PHRASES),
    ('ขอให้มีความสุขมาก ๆ', 'Wishing you lots of happiness', 'wat_pho', B_PHRASES),
    ('เที่ยวให้สนุกนะ', 'Have a fun trip', 'phi_phi', B_PHRASES),
    ('สวัสดีครับ/ค่ะ', 'Hello', 'wat_arun', B_PHRASES),
    ('ขอบคุณครับ/ค่ะ', 'Thank you', 'floating_market', B_PHRASES),
    ('ขอโทษครับ/ค่ะ', 'Sorry', 'chinatown', B_PHRASES),
    ('ไม่เป็นไรครับ/ค่ะ', 'No worries', 'lumphini', B_PHRASES),
    ('เอาอันนี้ครับ/ค่ะ', 'I’ll have this one', 'street_food', B_FOOD),
    ('ไม่เผ็ด', 'Not spicy', 'food_somtam', B_FOOD),
    ('เผ็ดนิดหน่อย', 'A little spicy', 'food_tomyum', B_FOOD),
    ('อร่อยมาก', 'Really delicious', 'pad_thai', B_FOOD),
    ('เช็กบิลด้วยครับ/ค่ะ', 'The bill, please', 'khao_soi', B_FOOD),
    ('ไปสนามบินครับ/ค่ะ', 'To the airport, please', 'airport', B_PHRASES),
    ('ไปสนามบินกี่บาทครับ/คะ', 'How much to the airport?', 'tuk_tuk', B_PHRASES),
    ('ห้องน้ำอยู่ที่ไหนครับ/คะ', 'Where’s the bathroom?', 'chatuchak', B_PHRASES),
    ('เลี้ยวซ้าย · เลี้ยวขวา', 'Turn left, turn right', 'bkk_skyline', B_PHRASES),
    ('จอดตรงนี้ครับ/ค่ะ', 'Stop here, please', 'old_phuket', B_PHRASES),
]
HOLIDAY = {'สุขสันต์วันคริสต์มาส', 'สวัสดีปีใหม่', 'ขอให้มีความสุขมาก ๆ', 'เที่ยวให้สนุกนะ'}
LISTS = [  # (id, title, subtitle, [Thai texts])
    ('cheat-sheet', 'Survival Thai cheat sheet', 'Eight phrases you’ll use every day of your trip.',
     ['สวัสดีครับ/ค่ะ', 'ขอบคุณครับ/ค่ะ', 'ขอโทษครับ/ค่ะ', 'ไม่เป็นไรครับ/ค่ะ', 'ไม่เผ็ด', 'อร่อยมาก',
      'เช็กบิลด้วยครับ/ค่ะ', 'ห้องน้ำอยู่ที่ไหนครับ/คะ']),
    ('polite', 'Polite Thai: the words to learn first', 'ครับ or ค่ะ, and four phrases to put them on.',
     [it['th'] for g in DECKS['en-polite-particles']['phrases'] for it in g['items']]),
    ('food', 'Order food in Thai', 'The menu, the spice and the bill, in five short lines.',
     [it['th'] for g in DECKS['en-food-ordering']['phrases'] for it in g['items']]),
    ('around', 'Get around Thailand in Thai', 'Taxis, directions and finding the bathroom.',
     [it['th'] for g in DECKS['en-getting-around']['phrases'] for it in g['items']]),
    ('holiday', 'Holiday wishes in Thai', 'Merry Christmas, Happy New Year, and one for anyone travelling.',
     [it['th'] for g in DECKS['en-holiday-wishes']['phrases'] for it in g['items']]),
]

# ---- places, read from the travel reels' copy ------------------------------
STOPS = {}  # photo key -> (city, title, note)
for slug, (city, cover, _ph, items) in bs.TOP10.items():
    for k, t, n in items:
        STOPS.setdefault(k, (city, t, n))
for slug, (_kicker, _title, cover, _ph, items) in bs.GUIDES.items():
    city = {'chiang-rai': 'Chiang Rai', 'ayutthaya': 'Ayutthaya'}[slug]
    for k, t, n in items:
        STOPS[k] = (city, t, n)
GUIDE_LISTS = [  # (id, kicker, title, cover, [photo keys], board)
    ('bangkok', 'Bangkok', '10 things to do in Bangkok', 'wat_arun', [k for k, _, _ in bs.TOP10['bangkok'][3]], B_TRAVEL),
    ('chiang-mai', 'Chiang Mai', '10 things to do in Chiang Mai', 'doi_suthep', [k for k, _, _ in bs.TOP10['chiang-mai'][3]], B_TRAVEL),
    ('phuket', 'Phuket', '10 things to do in Phuket', 'kamala', [k for k, _, _ in bs.TOP10['phuket'][3]], B_TRAVEL),
    ('chiang-rai', 'Day trip from Chiang Mai', 'Chiang Rai: 4 stops in one day', 'cr_white', [k for k, _, _ in bs.GUIDES['chiang-rai'][4]], B_TRAVEL),
    ('ayutthaya', 'Day trip from Bangkok', 'Ayutthaya, the old capital', 'ay_chaiwat', [k for k, _, _ in bs.GUIDES['ayutthaya'][4]], B_TRAVEL),
]
PLACE_PINS = ['grand_palace', 'wat_arun', 'wat_pho', 'chatuchak', 'doi_suthep', 'cm_market',
              'cr_white', 'cr_blue', 'ay_head', 'big_buddha', 'old_phuket', 'phang_nga']
PLACE_VIDS = ['chinatown', 'floating_market', 'chao_phraya', 'doi_inthanon', 'khao_soi', 'yi_peng',
              'cr_black', 'ay_chaiwat', 'promthep']
REELS = [  # already built by build_social.py; reused as video pins, not re-rendered
    ('reel-chiang-rai', 'reels/social/thailand-guide-chiang-rai.mp4', 'Chiang Rai: 4 Stops in One Day (Thailand Day Trip)',
     'Chiang Rai in one day: the White Temple, the Blue Temple, the Black House and Wat Huay Pla Kang.', B_TRAVEL),
    ('reel-ayutthaya', 'reels/social/thailand-guide-ayutthaya.mp4', 'Ayutthaya Day Trip from Bangkok: What to See',
     'Ayutthaya was Thailand’s capital from 1351 to 1767. See the Buddha head in the tree roots and Wat Chaiwatthanaram at sunset.', B_TRAVEL),
    ('reel-food', 'reels/social/thailand-food-5-dishes.mp4', '5 Thai Dishes to Try and How to Order Them',
     'Pad kra-pao, som tam, tom yam, pad thai and mango sticky rice, each with its Thai name.', B_FOOD),
]


def link(pid):
    return f'{SITE}?utm_source=pinterest&utm_medium=social&utm_campaign={CAMPAIGN}&utm_content={pid}'


def clip(s, n):
    assert len(s) <= n, f'{len(s)} > {n}: {s}'
    return s


# ---- build the pin list ------------------------------------------------------
pins = []  # dicts: id, kind (image/video), design, file, board, title, description, alt, link, holiday
specs = []  # image specs for render_pins.mjs


def add_image(pid, tpl, board, title, desc, alt, spec, holiday=False, half=0):
    out = os.path.join(IMG, f'{pid}.jpg')
    specs.append(dict(spec, id=pid, tpl=tpl, out=out))
    pins.append(dict(id=pid, kind='image', file=os.path.relpath(out, os.path.join(ROOT, 'brand-kit')), board=board,
                     title=clip(title, 100), description=clip(desc, 500), alt=clip(alt, 500),
                     link=link(pid), holiday=holiday, half=half))


for th, say, key, board in SINGLE:
    p = P[th]
    note = NOTE_FOR_PINS.get(th) or p['note'] or POLITE
    means = '' if p['en'].lower().rstrip('!.') == say.lower() else f' It means: {p["en"]}.'
    slug = re.sub(r'[^a-z]+', '-', say.lower().replace('’', '')).strip('-')
    title = f'How to Say “{say}” in Thai (with Pronunciation)'
    desc = (f'How to say “{say}” in Thai: {th} ({p["rom"]}).{means} {note} '
            f'Save this pin for your trip to Thailand. {PITCH}')
    alt = f'Pin showing the Thai phrase {th}, pronounced {p["rom"]}, meaning “{p["en"]}”.'
    spec = dict(say=say, th=th, rom=p['rom'], en=p['en'], note=note, photo=bs.photo(key))
    add_image(f'say-{slug}-a', 'phrase', board, title, desc, alt, spec, th in HOLIDAY, 0)
    add_image(f'say-{slug}-b', 'phrase-card', board, f'“{say}” in Thai: Survival Thai for Travellers', desc, alt, spec, th in HOLIDAY, 1)

for lid, title, sub, ths in LISTS:
    items = [P[t] for t in ths]
    words = '; '.join(f'{it["th"]} ({it["rom"]}): {it["en"]}' for it in items)
    desc = f'{title}. {sub} {words}. {PITCH_LIST}'
    if len(desc) > 500:  # a long list keeps the English meanings and the pitch; the Thai is on the pin
        desc = f'{title}. {sub} Inside: ' + ', '.join(it['en'] for it in items) + f'. {PITCH_LIST}'
    alt = f'Cheat-sheet pin titled “{title}”, listing {len(items)} Thai phrases with tone-marked romanization and English meanings.'
    spec = dict(title=title, sub=sub, items=[dict(th=i['th'], rom=i['rom'], en=i['en']) for i in items])
    hol = lid == 'holiday'
    add_image(f'list-{lid}-a', 'list', B_PHRASES, f'{title}: Thai Phrases with Pronunciation', desc, alt, spec, hol, 0)
    add_image(f'list-{lid}-b', 'list-cream', B_PHRASES, f'{title} (Save for Your Trip)', desc, alt, spec, hol, 1)

for gid, kicker, title, cover, keys, board in GUIDE_LISTS:
    items = [dict(t=STOPS[k][1], n=STOPS[k][2]) for k in keys]
    names = ', '.join(i['t'] for i in items)
    desc = clip(f'{title}: {names}. Save this pin for your Thailand itinerary. '
                'Want to speak a little Thai while you’re there? ' + PITCH, 500)
    alt = f'Travel pin titled “{title}” with a numbered list: {names}.'
    spec = dict(kicker=kicker, title=title, items=items, photo=bs.photo(cover), grid=[bs.photo(k) for k in keys[:4]])
    add_image(f'guide-{gid}-a', 'travel', board, f'{title} (Thailand Travel Guide)', desc, alt, spec, False, 0)
    add_image(f'guide-{gid}-b', 'travel-collage', board, f'{title}: Thailand Itinerary Ideas', desc, alt, spec, False, 1)

dish_items = [dict(t=f'{thai} · {roman}', n=en) for _k, thai, roman, en in bs.DISHES]
dish_desc = ('5 Thai dishes to try and how to order them: ' + '; '.join(f'{r} ({t})' for _k, t, r, _e in bs.DISHES) +
             '. Save this pin for your first meal in Thailand. ' + PITCH)
for half, tpl in ((0, 'travel'), (1, 'travel-collage')):
    add_image(f'guide-food-{"ab"[half]}', tpl, B_FOOD, '5 Thai Dishes to Try and How to Order Them' + ('' if half == 0 else ' (Thai Food Guide)'),
              dish_desc, 'Food pin listing five Thai dishes with their Thai names: ' + ', '.join(r for _k, _t, r, _e in bs.DISHES) + '.',
              dict(kicker='Save this before you eat', title='5 Thai dishes and how to order them', items=dish_items,
                   photo=bs.photo('food_tomyum'), grid=[bs.photo(k) for k, *_ in bs.DISHES[:4]]), False, half)

for i, k in enumerate(PLACE_PINS):
    city, t, n = STOPS[k]
    add_image(f'place-{k.replace("_", "-")}', 'place', B_TRAVEL, f'{t}, {city}: Thailand Travel Tip',
              f'{t} in {city}, Thailand. {n} Save this pin for your Thailand trip. '
              f'Want to speak a little Thai while you’re there? {PITCH}',
              f'Photo of {t} in {city}, Thailand, with the tip: {n}',
              dict(kicker=city, title=t, note=n, photo=bs.photo(k)), False, i % 2)

assert sum(p['kind'] == 'image' for p in pins) == 70, sum(p['kind'] == 'image' for p in pins)

# ---- video pins ----------------------------------------------------------------
videos = []
for th, say, key, board in SINGLE:
    p = P[th]
    slug = re.sub(r'[^a-z]+', '-', say.lower().replace('’', '')).strip('-')
    videos.append(dict(id=f'vid-say-{slug}', kind='video', render=('phrase', th, say, key), board=board,
                       title=clip(f'How to Say “{say}” in Thai (Pronunciation Video)', 100),
                       description=clip(f'How to say “{say}” in Thai: {th} ({p["rom"]}), meaning {p["en"]}. '
                                        f'{NOTE_FOR_PINS.get(th) or p["note"] or POLITE} {PITCH}', 500),
                       alt=f'Short video: “{say}” in Thai, {th}, pronounced {p["rom"]}.', holiday=th in HOLIDAY))
for k in PLACE_VIDS:
    city, t, n = STOPS[k]
    videos.append(dict(id=f'vid-place-{k.replace("_", "-")}', kind='video', render=('place', k), board=B_TRAVEL,
                       title=clip(f'{t}, {city}: Thailand Travel Tip', 100),
                       description=clip(f'{t} in {city}, Thailand. {n} Save this for your trip. '
                                        f'Want to speak a little Thai while you’re there? {PITCH}', 500),
                       alt=f'Short video of {t} in {city}, Thailand.', holiday=False))
for rid, f, t, d, board in REELS:
    videos.append(dict(id=rid, kind='video', file=f, board=board, title=clip(t, 100),
                       description=clip(f'{d} Save this for your trip. {PITCH}', 500), alt=t, holiday=False))
for v in videos:
    v['link'] = link(v['id'])
    v.setdefault('file', f'pinterest/video/{v["id"]}.mp4')
assert len(videos) == 30, len(videos)


# ---- schedule: 7 images + 3 videos a day for 10 days -------------------------
def interleave(groups):
    out, groups = [], [list(g) for g in groups if g]
    while any(groups):
        for g in groups:
            if g: out.append(g.pop(0))
    return out


def by(pred, seq):
    return [p for p in seq if pred(p)]


images = by(lambda p: p['kind'] == 'image', pins)
order = []
for half in (0, 1):  # design A on days 1-5, design B on days 6-10: no image twice in a week
    hp = by(lambda p, h=half: p['half'] == h, images)
    hol = by(lambda p: p['holiday'], hp)  # seasonal first
    rest = by(lambda p: not p['holiday'], hp)
    order += hol + interleave([by(lambda p, pre=pre: p['id'].startswith(pre), rest)
                               for pre in ('say-', 'place-', 'list-', 'guide-')])
assert len(order) == 70
vp = by(lambda v: v['id'].startswith('vid-say-'), videos)
vl = by(lambda v: v['id'].startswith('vid-place-'), videos)
vr = by(lambda v: v['id'].startswith('reel-'), videos)
vorder = []
for d in range(10):
    day = [vp.pop(0)] + ([vr.pop(0)] if d in (2, 5, 8) else [vp.pop(0)] if vp else []) + ([vl.pop(0)] if vl else [vp.pop(0)])
    vorder += day
assert len(vorder) == 30 and not vp and not vl and not vr, (len(vorder), len(vp), len(vl), len(vr))
sched = []
for d in range(10):
    day = START + timedelta(days=d)
    for i, p in enumerate(order[d * 7:(d + 1) * 7]):
        sched.append(dict(p, day=d + 1, date=day.isoformat(), time=IMG_TIMES[i]))
    for i, v in enumerate(vorder[d * 3:(d + 1) * 3]):
        sched.append(dict(v, day=d + 1, date=day.isoformat(), time=VID_TIMES[i]))
sched.sort(key=lambda s: (s['day'], s['time']))

# ---- copy check before anything renders -------------------------------------
BANNED = re.compile(r'per week|per month|/week|/month|subscri|unlimited|cancel anytime|tutor|teacher|\bAI\b|'
                    r'fluen|#1|guarantee|native speaker', re.I)
# "best" is only a claim when it is about LEXIS, and the one place LEXIS is
# described is PITCH; the travel notes say things like "Best seen from across
# the river", which is advice about a temple, not a superlative about us.
assert not re.search(r'\bbest\b', PITCH, re.I)
for s in sched:
    for f in ('title', 'description', 'alt'):
        m = BANNED.search(s[f])
        assert not m, f'{s["id"]} {f}: banned term "{m.group(0)}"'

# ---- write CAPTIONS.md + pins.json -------------------------------------------
os.makedirs(IMG, exist_ok=True); os.makedirs(VID, exist_ok=True)
fields = ('id', 'kind', 'day', 'date', 'time', 'board', 'file', 'title', 'description', 'alt', 'link')
json.dump([{k: s[k] for k in fields} for s in sched], open(os.path.join(HERE, 'pins.json'), 'w', encoding='utf8'),
          ensure_ascii=False, indent=1)
md = [f'# LEXIS Pinterest batch: 100 pins over 10 days\n',
      f'Generated by `build_pins.py`; edit the copy there, not here. 7 image pins and 3 video pins a day, '
      f'day 1 = {START:%a %-d %b %Y}. Times are Bangkok time. Nothing here is scheduled until the LEXIS Pinterest '
      f'business account is connected in Metricool.\n',
      '**Boards to create first:** ' + ', '.join(f'“{b}”' for b in (B_PHRASES, B_TRAVEL, B_FOOD)) + '.\n',
      '**Seasonal pins:** the Christmas and New Year pins lead days 1 and 6. If the account is linked after 31 Dec, '
      'hold them and post them in mid-November 2027, when Pinterest users start planning the holidays.\n',
      '**Rules:** every link is tracked (`utm_source=pinterest`, `utm_content` = the pin id), so the marketing report '
      'shows which pin brought each visit. Photos are Unsplash (credits in `reels/social/CREDITS.md`); nothing is '
      'AI-generated, so no AI label. Videos are silent: add audio in Pinterest only if it offers a licensed track.\n']
for d in range(1, 11):
    rows = [s for s in sched if s['day'] == d]
    md.append(f'\n## Day {d}: {date.fromisoformat(rows[0]["date"]):%a %-d %b}\n')
    for s in rows:
        md.append(f'### {s["time"]} · {s["kind"]} · `{s["id"]}`\n')
        md.append(f'- **File:** `{s["file"]}`\n- **Board:** {s["board"]}\n- **Title:** {s["title"]}\n'
                  f'- **Description:** {s["description"]}\n- **Alt text:** {s["alt"]}\n- **Link:** {s["link"]}\n')
open(os.path.join(HERE, 'CAPTIONS.md'), 'w', encoding='utf8').write('\n'.join(md))
print('wrote CAPTIONS.md and pins.json')

# ---- render ------------------------------------------------------------------
spec_path = os.path.join(tempfile.mkdtemp(prefix='lexis-pins-'), 'specs.json')
json.dump(specs, open(spec_path, 'w', encoding='utf8'), ensure_ascii=False)
subprocess.run(['node', os.path.join(HERE, 'render_pins.mjs'), spec_path], cwd=ROOT, check=True)

if 'images' in sys.argv[1:]:
    sys.exit(0)
bs.overlays()
bs.HERE = VID  # bs.concat writes next to its own HERE; point it at this batch
end = bs.end_card('pin-end', bs.CTA_THAI)
for v in videos:
    r = v.get('render')
    if not r:
        continue
    if r[0] == 'phrase':
        _, th, say, key = r
        p = P[th]
        dur = 6.4
        ev = [bs.BRAND, ('Kicker', 0, dur, 'How to say it in Thai'),
              ('Big', 0.15, 2.3, f'{{\\fad(250,150)}}“{say}”'),
              ('Thai', 2.3, dur, f'{{\\fad(180,0)}}{{\\rThai}}{bs.thai_fit(th, 840, 104)}\\N{{\\rRoman}}{p["rom"]}'
                                 f'\\N{{\\rNote}}{p["en"]}')]
        seg = bs.render_still(bs.photo(key), dur, ev, v['id'], overlay='dim')
    else:
        _, k = r
        city, t, n = STOPS[k]
        dur = 5.6
        ev = [bs.BRAND, ('Kicker', 0, dur, f'{city} · save this for your trip'),
              ('Title', 0.1, dur, f'{{\\fad(180,0)}}{{\\rTitle}}{t}\\N{{\\rNote}}{n}')]
        seg = bs.render_still(bs.photo(k), dur, ev, v['id'])
    bs.concat([seg, end], v['id'])
print('done')

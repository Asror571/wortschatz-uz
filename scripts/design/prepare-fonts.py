"""Generate licensed web/native subsets from the checked-in Google Fonts Noto Sans source.
Run: .venv/bin/python scripts/design/prepare-fonts.py (fonttools[woff]).
"""
from pathlib import Path
from hashlib import sha256
import json, shutil
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.varLib.instancer import instantiateVariableFont
root = Path(__file__).resolve().parents[2]
source = root / "scripts/design/font-source/NotoSans.ttf"
required = "äöüßÄÖÜẞOʻO‘GʻG‘ЎўҚқҒғҲҳˈɪʃʁːəŋʊɛɔ"
unicodes = set()
for start, end in [(0x20,0x2FF),(0x300,0x36F),(0x400,0x52F),(0x1C80,0x1C8F),(0x2000,0x206F),(0x2190,0x21FF),(0x25A0,0x25FF)]:
    unicodes.update(range(start,end+1))
unicodes.update(map(ord, required))
font = TTFont(source)
font.recalcTimestamp = False
font = instantiateVariableFont(font, {"wdth": 100}, inplace=False)
missing = [c for c in required if ord(c) not in font.getBestCmap()]
if missing: raise ValueError(f"Missing required glyphs: {missing}")
options = Options(); options.recalc_timestamp = False
subsetter = Subsetter(options=options); subsetter.populate(unicodes=unicodes); subsetter.subset(font)
assert all(ord(c) in font.getBestCmap() for c in required)
font.flavor = "woff2"; font.save(root / "app/fonts/NotoSans-UI.woff2")
for weight, name in [(400,"Regular"),(500,"Medium"),(600,"SemiBold"),(700,"Bold")]:
    instance = instantiateVariableFont(font, {"wght": weight}, inplace=False)
    instance.flavor = None
    instance.recalcTimestamp = False
    instance.save(root / f"mobile/assets/fonts/NotoSans-{name}.ttf")
for target in [root/"app/fonts/NotoSans-OFL.txt",root/"mobile/assets/fonts/OFL.txt"]:
    shutil.copy2(source.parent/"OFL.txt",target)
report = {"family":"Noto Sans","source":"https://github.com/google/fonts/tree/main/ofl/notosans","license":"SIL Open Font License 1.1","source_sha256":sha256(source.read_bytes()).hexdigest(),"required_glyphs":required,"missing_glyphs":missing,"fonttools":"fonttools[woff]"}
(root/"docs/design-font-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print("Font subsets ready; all German / Uzbek Latin / Uzbek Cyrillic glyphs present")

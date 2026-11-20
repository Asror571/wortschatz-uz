"""Optional build tool: pip install fonttools brotli; preserves source OFL font."""
from pathlib import Path
from fontTools import subset
root = Path(__file__).resolve().parents[2]
options = subset.Options()
options.flavor = 'woff2'
font = subset.load_font(str(root / 'app/fonts/MonaSans.woff2'), options)
subsetter = subset.Subsetter(options=options)
# Latin/German/Uzbek, combining marks and UI punctuation. Cyrillic falls back to Arial.
subsetter.populate(unicodes=set(range(0x0000,0x0250))|set(range(0x0300,0x0370))|set(range(0x1e00,0x1f00))|set(range(0x2000,0x2070))|{0x20ac})
subsetter.subset(font)
# Modified font must not use the upstream Reserved Font Name "Mona".
for record in font['name'].names:
    if record.nameID in (1,3,4,6,16,25):
        record.string = 'WortSans'.encode(record.getEncoding())
subset.save_font(font,str(root/'app/fonts/WortSans.woff2'),options)

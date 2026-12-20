"""Build renamed Latin subsets of Liberation 2 (SIL OFL, see LICENSE.txt)."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import base64, json, io

root = Path(__file__).parent
fonts = {}
for face in ["Serif-Regular", "Serif-Italic", "Serif-Bold", "Sans-Regular", "Sans-Bold"]:
    font = TTFont("/usr/share/fonts/truetype/liberation/Liberation"+face+".ttf")
    sub = subset.Subsetter()
    sub.populate(unicodes=[*range(32,127), *range(160,256), 0x2019])
    sub.subset(font)
    for record in font["name"].names:
        if record.nameID in (1,3,4,6,16):
            record.string = record.toUnicode().replace("Liberation","AftSubset").encode(record.getEncoding())
    stream = io.BytesIO()
    font.save(stream)
    fonts[face] = base64.b64encode(stream.getvalue()).decode()
(root / "latin.json").write_text(json.dumps(fonts,indent=2)+"\n")

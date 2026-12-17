"""Convert the public profile avatar into 40x40 luminance levels."""
import io, json, pathlib, urllib.request
from PIL import Image, ImageOps
root=pathlib.Path(__file__).resolve().parent
cfg=json.loads((root/'config.json').read_text())
local=root/'avatar.jpg'
if local.exists():
    image=Image.open(local)
else:
    req=urllib.request.Request(cfg['avatarUrl'],headers={'User-Agent':'profile-cards'})
    with urllib.request.urlopen(req,timeout=20) as r:
        image=Image.open(io.BytesIO(r.read(8_000_000)))
image=ImageOps.fit(image.convert('RGB'),(40,40),method=Image.Resampling.LANCZOS).convert('L')
levels=[max(0,min(6,round((255-p)*6/255))) for p in image.getdata()]
(root/'data').mkdir(exist_ok=True)
(root/'data'/'avatar.json').write_text(json.dumps(levels))

"""Google Play feature graphic (1024x500) from the app icon and name. Usage:
   python3 store/screenshots/feature-graphic.py assets/icon.png store-screenshots/play-feature-graphic.png"""
import sys
from PIL import Image, ImageDraw, ImageFont

icon_path, out = sys.argv[1], sys.argv[2]
W, H = 1024, 500
icon = Image.open(icon_path).convert('RGB')
# Background: the icon's corner colours, blended across the banner (no bars stretched in).
corners = [icon.getpixel(xy) for xy in [(8, 8), (1015, 8), (8, 1015), (1015, 1015)]]
small = Image.new('RGB', (2, 2))
small.putdata(corners)
img = small.resize((W, H), Image.BILINEAR)
# The icon's sound-wave mark, redrawn at half size in the icon's own bar colour.
bar = icon.getpixel((487, 512))
d0 = ImageDraw.Draw(img)
for x0, y0, x1, y1 in [(205, 426, 277, 599), (328, 353, 400, 672), (451, 273, 523, 751), (574, 353, 646, 672), (697, 426, 768, 599)]:
    k, ox, oy = 0.5, -20, H // 2 - 256
    d0.rectangle((ox + x0 * k, oy + y0 * k, ox + x1 * k, oy + y1 * k), fill=bar)

def font(size, bold=True):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
              '/System/Library/Fonts/Supplemental/Arial Bold.ttf' if bold else '/System/Library/Fonts/Supplemental/Arial.ttf']:
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            pass
    return ImageFont.load_default(size=size)

d = ImageDraw.Draw(img)
d.text((400, 170), 'Jennifer', font=font(84), fill=(247, 232, 238))
d.text((404, 280), 'Your own assistant, by voice', font=font(34, bold=False), fill=(214, 140, 166))
img.save(out)
print(out, img.size)

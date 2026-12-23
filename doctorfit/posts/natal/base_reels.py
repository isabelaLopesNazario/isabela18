# Monta a base 9:16 do Reels sem reamostrar as pessoas: a foto enviada (sem a moldura fina) fica embaixo,
# em tamanho original; em cima, a própria foto ampliada, desfocada e escurecida, com emenda suave.
from PIL import Image, ImageFilter, ImageEnhance
import numpy as np
f = Image.open('foto.png').convert('RGB')
f = f.crop((24, 24, f.width - 24, f.height - 24))          # tira a moldura limão fina da imagem
W = f.width; H = round(W * 16 / 9); y0 = H - f.height
esc = H / f.height
bg = f.resize((round(W * esc), H), Image.LANCZOS)
bg = bg.crop(((bg.width - W) // 2, 0, (bg.width - W) // 2 + W, H)).filter(ImageFilter.GaussianBlur(45))
bg = ImageEnhance.Brightness(bg).enhance(0.5)
m = np.full((f.height, W), 255, np.uint8)
fade = 260
m[:fade] = (np.linspace(0, 1, fade) ** 1.4 * 255).astype(np.uint8)[:, None]
bg.paste(f, (0, y0), Image.fromarray(m))
bg.save('base_reels.png')
print(W, H, 'foto começa em y', y0)

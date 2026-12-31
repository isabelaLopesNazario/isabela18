# Capas de destaque "Eventos" (1080x1920). O Instagram mostra o círculo do meio: cada foto foi enquadrada
# para o rosto e o assunto ficarem dentro dele. Nada por cima dos rostos.
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
W, H = 1080, 1920
def capa(src, cx, cy, lado, saida):
    im = Image.open(src).convert('RGB')
    s = 1080 / lado                                     # o quadrado 'lado' em volta de (cx,cy) vira o círculo de 1080
    im2 = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    fundo = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
    fundo = ImageEnhance.Brightness(fundo).enhance(0.45)
    fundo.paste(im2, (round(W / 2 - cx * s), round(H / 2 - cy * s)))
    fundo.save(saida, quality=95)
    return fundo
cs = [capa('quadro_natal.png', 330, 560, 760, 'destaque_eventos_natal.jpg'),
      capa('../../edicao_mtb/assets/podio.jpg', 560, 700, 780, 'destaque_eventos_podio.jpg'),
      capa('../../edicao_mtb/assets/prof1.jpg', 900, 1180, 1500, 'destaque_eventos_premiacao.jpg')]
# prévia: como fica a bolinha no perfil
P = Image.new('RGB', (3 * 380, 460), (12, 12, 12)); d = ImageDraw.Draw(P)
for i, c in enumerate(cs):
    q = c.crop((0, (H - W) // 2, W, (H + W) // 2)).resize((300, 300), Image.LANCZOS)
    m = Image.new('L', (300, 300), 0); ImageDraw.Draw(m).ellipse((0, 0, 299, 299), fill=255)
    d.ellipse((i * 380 + 34, 74, i * 380 + 346, 386), outline=(204, 242, 0), width=4)
    P.paste(q, (i * 380 + 40, 80), m)
    d.text((i * 380 + 160, 410), 'Eventos', fill=(248, 248, 248))
P.save('previa_bolinhas.png')

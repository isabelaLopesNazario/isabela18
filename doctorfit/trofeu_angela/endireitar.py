"""Endireita a foto da Angela (celular estava inclinado ~8°): gira, dá um zoom leve para esconder as quinas e espelha
(ela fica olhando para os textos). Gera foto_angela_espelho.png, usada no trofeu.html."""
import cv2, numpy as np
im = cv2.imread("foto_angela.png"); H, W = im.shape[:2]
ANG, ZOOM = -8, 1.12          # zoom leve; as quinas que sobram ficam na sombra da arte
M = cv2.getRotationMatrix2D((W / 2, H * 0.52), ANG, ZOOM)
r = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT, borderValue=(12, 12, 12))   # cantos escuros (somem na sombra), sem reflexo
cv2.imwrite("foto_angela_espelho.png", cv2.flip(r, 1))

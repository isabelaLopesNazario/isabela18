"""Recorta a Angela (com o pedaço da barra que ela segura) da foto: contorno marcado à mão + GrabCut do OpenCV para
ajustar a borda. Gera angela_recorte.png (fundo transparente)."""
import cv2, numpy as np
im = cv2.imread("foto_angela.png"); H, W = im.shape[:2]
PARTES = [  # cada parte é um polígono simples (sem cruzar linhas), a união forma ela inteira
 [(165,400),(200,352),(250,336),(300,345),(325,378),(338,440),(346,490),(336,522),(320,540),(260,548),(200,532),(170,480)],   # cabeça
 [(180,545),(330,540),(412,582),(455,600),(470,612),(480,700),(240,745),(160,742),(168,700),(177,640),(182,580)],                                  # peito e braço esquerdo
 [(440,600),(600,590),(620,578),(680,578),(700,595),(810,583),(813,606),(800,616),(700,626),(682,642),(655,645),(600,660),
  (520,685),(470,690)],                                                                                                          # braço direito + barra
 [(120,668),(390,650),(390,690),(120,742)],                                                                                      # barra à esquerda
 [(240,700),(485,700),(492,760),(505,840),(515,930),(540,975),(552,1050),(555,1100),(470,1150),(340,1150),(305,1100),
  (292,1050),(278,1000),(262,940),(255,860),(242,800)],                                                                          # tronco e short
 [(340,1140),(470,1140),(470,1270),(465,1350),(485,1450),(497,1530),(512,1550),(522,1565),(550,1620),(580,1672),(420,1672),
  (416,1580),(422,1545),(402,1450),(376,1350),(374,1250),(358,1170)],                                                 # perna da frente
 [(470,1100),(555,1100),(562,1200),(576,1300),(595,1360),(610,1395),(640,1420),(680,1460),(702,1490),(700,1520),(640,1510),
  (560,1480),(530,1460),(522,1430),(537,1400),(557,1390),(550,1380),(510,1300),(485,1200)],                                      # perna de trás
]
m = np.zeros((H, W), np.uint8)
for p in PARTES: cv2.fillPoly(m, [np.array(p, np.int32)], 255)
k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
gc = np.full((H, W), cv2.GC_BGD, np.uint8)
gc[cv2.dilate(m, k(15)) > 0] = cv2.GC_PR_BGD
gc[m > 0] = cv2.GC_PR_FGD
gc[cv2.erode(m, k(11)) > 0] = cv2.GC_FGD
bg = np.zeros((1, 65)); fg = np.zeros((1, 65))
cv2.grabCut(im, gc, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
a = np.where((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(a)          # fica só o pedaço maior (ela)
a = np.where(lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]), 255, 0).astype(np.uint8)
a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, k(9))
a[cv2.dilate(m, k(7)) == 0] = 0                               # nunca passa muito do contorno marcado (tapete/máquina)
a = cv2.GaussianBlur(a, (5, 5), 0)                              # borda suave
out = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA); out[:, :, 3] = a
cv2.imwrite("angela_recorte.png", out)
chk = np.full_like(im, (0, 242, 204)); al = a[..., None] / 255.0
cv2.imwrite("/tmp/claude-0/-home-user-isabela18/d4509ba7-7c48-5dc0-8a53-94ac6470ee0d/scratchpad/recorte_chk.jpg", (im * al + chk * (1 - al)).astype(np.uint8))

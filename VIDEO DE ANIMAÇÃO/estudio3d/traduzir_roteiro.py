"""Cria a versão de um vídeo em outra língua a partir do roteiro aprovado.
Uso: python3 estudio3d/traduzir_roteiro.py <traducao.json>
O JSON traz: origem, destino, idioma, nome_saida, falas [..], marcas {"PT": "EN"}, traducoes {"PLACA": "SIGN"}.
As âncoras "em": "palavra" são levadas para a palavra na mesma posição relativa da fala traduzida
(ou para a indicada em "ancoras": {"cena N": {"palavra pt": "palavra nova"}})."""
import json, re, sys, copy, os
T = json.load(open(sys.argv[1]))
base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "curiosidades")
R = json.load(open(os.path.join(base, T["origem"], "roteiro.json")))
N = copy.deepcopy(R)
limpa = lambda w: re.sub(r"[^\wÀ-ÿ'-]", "", w.replace("*", ""))
def toks(f): return [limpa(w) for w in f.split() if limpa(w)]
assert len(T["falas"]) == len(R["cenas"]), (len(T["falas"]), len(R["cenas"]))
for ci, (c, nova) in enumerate(zip(N["cenas"], T["falas"])):
    pt, nv = toks(c["fala"]), toks(nova)
    fix = T.get("ancoras", {}).get(f"cena {ci + 1}", {})
    def mapa(ref):
        if not isinstance(ref, str) or ref in ("inicio", "fim"): return ref
        if ref in fix: return fix[ref]
        alvo = limpa(ref.split()[0]).lower()
        idx = next((i for i, w in enumerate(pt) if w.lower() == alvo or (len(alvo) > 3 and w.lower().startswith(alvo))), None)
        if idx is None or not nv: return ref
        return nv[min(len(nv) - 1, round(idx / max(1, len(pt) - 1) * (len(nv) - 1)))]
    def anda(o):
        if isinstance(o, dict):
            for k, v in list(o.items()):
                if k == "em": o[k] = mapa(v)
                elif k == "texto" and isinstance(v, str): o[k] = T.get("marcas", {}).get(v, v)
                else: anda(v)
        elif isinstance(o, list):
            for v in o: anda(v)
    for chave in ("atores", "objetos", "marcas", "camera"):
        if chave in c: anda(c[chave])
    c["fala"] = nova
for k in ("titulo",):
    if k in T: N[k] = T[k]
N["nome_saida"] = T["nome_saida"]; N["idioma"] = T["idioma"]; N["traducoes"] = T.get("traducoes", {})
N.setdefault("narracao", {}).pop("palavras_ok", None)
falta = [m.get("texto") for c in N["cenas"] for m in c.get("marcas", []) if m.get("texto") and m["texto"] in T.get("marcas_pt_check", [])]
d = os.path.join(base, T["destino"]); os.makedirs(d, exist_ok=True)
json.dump(N, open(os.path.join(d, "roteiro.json"), "w"), ensure_ascii=False, indent=1)
print("ok:", T["destino"])

# Pesquisa de ferramentas no GitHub (pesquisador-github, 24/12/2026)

Ranking:
1. remotion-dev/skills (oficial, cerca de 10 mil estrelas). A novidade útil é `remotion-captions`. Risco baixo. Instalado.
2. CloudAI-X/threejs-skills (MIT, cerca de 5,6 mil estrelas). Vêm lighting, materials, postprocessing, animation, performance, shaders e textures. Só texto. Instalado.
3. heygen-com/hyperframes: `motion-doctrine` serve como guia de timing. Risco baixo a médio (`npx hyperframes init` se atualiza sozinho). Não instalado.
4. anthropics/skills: `skill-creator` já está disponível na sessão.
5. ahujasid/blender-mcp: risco alto (roda Python sem controle, socket sem senha, `curl | sh`, telemetria) e não funciona sem tela. Recusado.
6. pmndrs/postprocessing (Zlib): biblioteca de efeitos (SMAA, tonemapping, LUT, bloom, DOF, SSAO). Não instalada.
7. N8python/n8ao (CC0): oclusão de ambiente estável. Não instalado.
8. Skills de legenda com Whisper, da comunidade: pouco revisadas. Ficam só como referência.

Técnicas de qualidade sem deixar pálido:
- Um único tonemapping (AgX ou ACES, exposição cerca de 1.0) e nada de gamma em dobro.
- Environment em intensidade baixa (0.3 a 0.6).
- Sombra suave de 2048 a 4096.
- N8AO ou GTAO para dar volume.
- SMAA, ou supersampling 2x reduzido com lanczos.
- MeshPhysicalMaterial com clearcoat de 0.3 a 0.6 para o visual de plástico.
- Saturação +0.1 a 0.15 e vinheta leve.

Observação: a usuária já reprovou o visual pálido do `"luz": "estudio"`, que usava ACES com environment.

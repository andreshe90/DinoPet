# DinoPet

Tamagotchi jurásico para la familia (ver README.md). Textos del juego en español, pensados para niños.

## Idioma: SIEMPRE español
Responde al usuario siempre en español: mensajes, resúmenes, preguntas, commits y
comentarios. Nunca en otro idioma, aunque lo que leas (código, herramientas, agentes)
esté en inglés.

## Regla obligatoria: el Dino Revisor
Antes de CADA commit o push que toque archivos del juego, usa el agente
`dino-revisor` (`.claude/agents/dino-revisor.md`) para revisar los cambios.
- Si responde "⛔ Corregir antes de publicar", corrige y vuelve a revisar.
- Publica solo con "✅ Listo para publicar".
- Cuéntale al usuario el veredicto del Dino Revisor.

## El estudio DinoPet (agentes)
Además del Dino Revisor, hay un equipo en `.claude/agents/`:
- `dino-disenador`: diseña y equilibra las mecánicas nuevas ANTES de programarlas.
- `dino-artista`: cuida el estilo visual y los sonidos (todo hecho con código, sin archivos ni IA de pago).
- `dino-probador`: juega el juego en el navegador y busca caídas en pantallas de celular.
- `dino-revisor`: revisión final obligatoria antes de cada commit/push.

Orden para una novedad: Diseñador → (programar) → Artista → Probador → Revisor → publicar.

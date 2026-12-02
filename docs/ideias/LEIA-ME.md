# Referências de interface

Capturas de outras plataformas, usadas como referência de layout durante o
desenho das telas do TradeZen. Vieram da Área de Trabalho em 02/12/2026.

A de painel com "Principais índices" é a que deu origem à lista de ativos da
home (`frontend/src/components/ListaPopulares.jsx`), que substituiu o card
do IBOV.

São leves (916 KB no total) e ficam versionadas de propósito: referência de
design se perde quando mora só na máquina de uma pessoa.

## `hero-paisagem-candidato-1280x720.jpg`

Estava solta na raiz do projeto. É **paisagem, 1280×720** — e isso importa:
a foto do hero da home hoje (`frontend/src/assets/hero-bg.jpg`) é
**720×1280, retrato, tamanho de celular**, e é por isso que ela pixela no
desktop: o `cover` precisa ampliá-la 2,7× para cobrir uma tela de 1920.

Esta aqui é horizontal, então recortaria certo em vez de esticar. Ainda
ampliaria 1,5× num monitor de 1920 — melhor, não perfeito.

**Não foi trocada.** É decisão de design, não correção.

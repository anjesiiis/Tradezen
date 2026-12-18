import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { classeDoPadrao, iconeDoPadrao } from "../lib/iconesPadroes.js";
import { GRUPOS_DE_PADRAO, grupoDoPadrao } from "./gruposDePadrao.js";
const ADMIN_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');

html,body,#root{height:100%;width:100%;margin:0;max-width:none!important;border-inline:none!important;text-align:left}

.admin-shell{
  --bg:#06080F; --s1:#0D1117; --s2:#161B22; --border:#21262D;
  --up:#00D68F; --down:#FF4560; --accent:#3D7EFF; --gold:#F5A623;
  --text:#E6EDF3; --text2:#5A7299; --text3:#8B949E;
  --font-h:'Bebas Neue',sans-serif; --font-b:'DM Sans',sans-serif; --font-m:'JetBrains Mono',monospace;
  --r:10px;
  min-height:100vh; width:100%; background:var(--bg); color:var(--text);
  font-family:var(--font-b); display:flex; flex-direction:column;
  box-sizing:border-box;
}
.admin-shell *,.admin-shell *::before,.admin-shell *::after{box-sizing:border-box}
/* Telas de fracasso: o azul de destaque vira vermelho, e só isso — o
   resto do layout é igual ao das telas de sucesso de propósito, pra a
   marcação ser o mesmo gesto. */
.admin-shell.tema-fracasso{--accent:var(--down)}

/* altura automática: a navegação de padrões tem duas linhas */
.admin-header{min-height:56px;display:flex;align-items:center;justify-content:space-between;padding:6px 24px;border-bottom:1px solid var(--border);background:var(--s1);flex-shrink:0}
.admin-logo{font-family:var(--font-h);font-size:20px;letter-spacing:2px;color:#fff}
.notranslate{translate:no}
.admin-logo span{color:var(--accent)}
.admin-header-title{color:var(--text2);font-size:13px;margin-left:12px;white-space:nowrap}
.admin-link-btn{background:none;border:none;color:var(--text2);font-size:13px;cursor:pointer;font-family:var(--font-b)}
.admin-link-btn:hover{color:var(--text)}

.admin-center{flex:1;display:flex;align-items:center;justify-content:center;padding:24px}
.admin-main{flex:1;padding:24px;padding-left:264px;max-width:1764px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:20px}

.admin-card{background:var(--s1);border:1px solid var(--border);border-radius:var(--r);padding:13px 14px;text-align:left}
.admin-card h1{font-size:17px;font-weight:600;margin:0 0 4px;color:var(--text)}
.admin-card h2{font-size:15px;font-weight:600;margin:0;color:var(--text)}
.admin-card p.hint{color:var(--text2);font-size:13px;margin:0 0 20px}

.admin-field{display:flex;flex-direction:column;gap:6px}
.admin-field label{font-size:11px;color:var(--text2)}
.admin-input,.admin-select{background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;color:var(--text);font-size:13px;font-family:var(--font-b);outline:none}
.admin-input:focus,.admin-select:focus{border-color:var(--accent)}
.admin-input::placeholder{color:var(--text3)}

.admin-btn{background:var(--accent);color:#fff;border:none;border-radius:8px;padding:10px 16px;font-size:13px;font-weight:600;font-family:var(--font-b);cursor:pointer;transition:opacity .15s}
.admin-btn:hover{opacity:.9}
.admin-btn:disabled{opacity:.45;cursor:not-allowed}
.admin-btn-ghost{background:var(--s2);color:var(--text2);border:1px solid var(--border);border-radius:8px;padding:9px 14px;font-size:13px;font-family:var(--font-b);cursor:pointer}
.admin-btn-ghost:hover{color:var(--text)}

.admin-msg{font-size:13px;padding:10px 14px;border-radius:8px;border:1px solid}
/* Aviso neutro (sessão expirada): não é erro — o painel fez o que devia. */
.admin-msg-aviso{background:rgba(245,166,35,.08);border-color:rgba(245,166,35,.28);color:var(--gold)}
/* Toast — avisos de validação da marcação (ex: pontos fora de ordem). Fica
   flutuando no canto pra não empurrar o gráfico pra baixo enquanto o
   usuário corrige os pontos. */
.admin-toast{position:fixed;right:20px;bottom:20px;z-index:400;max-width:min(420px,calc(100vw - 40px));display:flex;flex-direction:column;gap:8px}
.admin-toast-item{display:flex;align-items:flex-start;gap:10px;background:#1a1216;border:1px solid rgba(239,83,80,.45);border-left:3px solid #ef5350;color:var(--text);font-size:13px;line-height:1.45;padding:12px 14px;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.admin-toast-item.ok{background:#101c18;border-color:rgba(38,166,154,.45);border-left-color:#26a69a}
.admin-toast-item.aviso{background:#1c1810;border-color:rgba(245,166,35,.45);border-left-color:#F5A623}
.admin-toast-x{background:none;border:none;color:var(--text3);cursor:pointer;font-size:14px;line-height:1;padding:0;margin-left:auto}
.admin-msg-ok{background:rgba(0,214,143,.08);border-color:rgba(0,214,143,.25);color:var(--up)}
.admin-msg-err{background:rgba(255,69,96,.08);border-color:rgba(255,69,96,.25);color:var(--down)}

.admin-chip{font-size:12px;padding:5px 10px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text3);cursor:pointer;font-family:var(--font-b)}
.admin-chip.active{border-color:#2962ff;color:#fff;background:#2962ff}
.admin-chip.filled{color:var(--text);background:var(--s2)}
.admin-chip .val{color:var(--text3);margin-left:4px}
/* Botão de ação da barra do gráfico (ex: 📝 Texto). Classe própria: a
   .admin-chip é só dos pontos do padrão. */
.admin-chip-acao{font-size:12px;padding:5px 10px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text3);cursor:pointer;font-family:var(--font-b)}
.admin-chip-acao:hover{color:var(--text)}
.admin-chip-acao.active{border-color:#2962ff;background:#2962ff;color:#fff}
/* 💡 dos templates já salvos: só o emoji, clicável — sem marcador do
   gráfico embaixo (a bolinha amarela saía junto e poluía o candle). */
.lampadas{position:absolute;inset:8px;pointer-events:none;z-index:6}
/* Área preenchida do padrão: por cima do canvas, sem roubar o clique */
/* Ajuda do padrão, acima do gráfico — a ordem de marcação do canal não
   é óbvia só pelos nomes dos pontos. */
.marcacao-instrucao{margin:0;padding:8px 14px;font-size:12px;color:var(--text);background:rgba(61,126,255,.10);border-bottom:1px solid var(--border)}

/* overflow hidden: o preenchimento não pode pintar fora do gráfico */
.area-padrao{position:absolute;left:8px;top:8px;bottom:8px;pointer-events:none;z-index:5;overflow:hidden}
.lampada{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;background:none;border:none;padding:2px;cursor:pointer;font-size:15px;line-height:1;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6));transition:transform .12s}
.lampada:hover{transform:translate(-50%,-100%) scale(1.25)}
/* Anotações de texto por cima do gráfico (só durante a sessão) */
.anotacoes{position:absolute;inset:8px;pointer-events:none;z-index:5}
.anotacoes-modo{pointer-events:auto;cursor:text}
.anotacao{position:absolute;transform:translate(-4px,-50%);pointer-events:auto;background:rgba(13,17,23,.92);border:1px solid var(--border);border-radius:8px;display:flex;align-items:stretch;box-shadow:0 6px 18px rgba(0,0,0,.4)}
.anotacao-texto{flex:1;padding:7px 9px;font-size:12px;line-height:1.4;color:var(--text);overflow:auto;cursor:grab;white-space:pre-wrap;word-break:break-word}
.anotacao-texto:active{cursor:grabbing}
.anotacao-vazia{color:var(--text3);font-style:italic}
.anotacao-campo{flex:1;background:transparent;border:none;outline:none;resize:none;padding:7px 9px;font-size:12px;line-height:1.4;color:var(--text);font-family:var(--font-b)}
.anotacao-x{position:absolute;top:-8px;right:-8px;width:18px;height:18px;border-radius:50%;border:1px solid var(--border);background:var(--s2);color:var(--text3);font-size:10px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.anotacao-x:hover{color:#ef5350;border-color:rgba(239,83,80,.5)}
.anotacao-canto{position:absolute;right:-2px;bottom:-2px;width:12px;height:12px;cursor:nwse-resize;border-right:2px solid var(--text3);border-bottom:2px solid var(--text3);border-bottom-right-radius:6px;opacity:.7}
.admin-textarea{min-height:76px;resize:vertical;font-family:var(--font-b);line-height:1.5;width:100%}
/* Lista de marcações salvas — cards em vez de tabela: cabe a anotação
   inteira, que é o que interessa relembrar depois. */
.admin-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.admin-card-item{position:relative;background:var(--s2);border:1px solid var(--border);border-radius:10px;padding:34px 14px 12px;display:flex;flex-direction:column;gap:8px}

/* ── Status de revisao (BarraStatusRevisao + selos na lista) ── */
/* Grid e nao flex: o titulo pode ser longo (#215 — EZTC3.SA · 1d) e com
   flex ele empurrava os chips pra fora da tela em vez de encurtar. */
.sr-barra{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:14px}
.sr-info{min-width:0}
.sr-titulo{font-size:15px;font-weight:600;margin:0;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sr-sub{margin:2px 0 0;font-size:11px;color:var(--text2);font-style:italic}
.sr-grupo{display:flex;gap:7px;flex-shrink:0}
.sr-chip{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;background:var(--s2);border:1px solid var(--border);border-radius:8px;color:var(--text2);font:500 12px var(--font-b);cursor:pointer;transition:background .15s,border-color .15s,color .15s;white-space:nowrap}
.sr-chip:hover{background:color-mix(in srgb,var(--text) 8%,var(--s2));color:var(--text)}
.sr-chip-marca{font-size:12px;line-height:1}
/* O aceso muda de COR e tambem de peso: cor sozinha nao chega pra quem
   nao distingue verde de laranja. */
.sr-chip.aceso{font-weight:600}
.sr-chip.visto.aceso{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent)}
.sr-chip.em_andamento.aceso{border-color:var(--gold);color:var(--gold);background:color-mix(in srgb,var(--gold) 14%,transparent)}
.sr-chip.revisto.aceso{border-color:var(--up);color:var(--up);background:color-mix(in srgb,var(--up) 14%,transparent)}
.sr-chip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sr-indisponivel{display:flex;flex-direction:column;align-items:flex-start;gap:5px;font-size:11px;color:var(--gold);max-width:260px;line-height:1.35}
.sr-tentar{background:color-mix(in srgb,var(--gold) 16%,transparent);border:1px solid color-mix(in srgb,var(--gold) 42%,transparent);color:var(--gold);border-radius:6px;padding:4px 10px;font:600 11px var(--font-b);cursor:pointer}
.sr-tentar:hover{background:color-mix(in srgb,var(--gold) 26%,transparent)}
/* Fora da fila dos status de proposito: fechar nao e um status, e ao lado
   de "Revisto" ele virava o botao mais facil de acertar por engano. */
.sr-fechar{width:32px;height:32px;min-width:32px;min-height:32px;border-radius:50%;background:var(--s2);border:0;color:var(--text2);cursor:pointer;font-size:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.sr-fechar:hover{background:color-mix(in srgb,var(--down) 22%,transparent);color:var(--down)}

.sr-filtros{display:flex;gap:7px;flex-wrap:wrap}

/* A FILEIRA UNICA do topo da lista: placar, status e qualidade lado a
   lado, rolando na horizontal quando nao cabem. Dentro dela os grupos
   NAO quebram linha (nowrap) — quebrar aqui devolveria a altura que a
   fusao foi feita pra tirar. */
.lt-barra{display:flex;align-items:center;gap:9px;overflow-x:auto;overflow-y:hidden;padding-bottom:2px;scrollbar-width:thin}
.lt-barra .sr-filtros,.lt-barra .res-contas{flex-wrap:nowrap;flex:0 0 auto}
.lt-barra .sr-filtro,.lt-barra .res-conta{white-space:nowrap}
.lt-div{flex:0 0 auto;width:1px;align-self:stretch;background:var(--border);margin:2px 1px}
.lt-barra::-webkit-scrollbar{height:5px}
.lt-barra::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px}
.sr-filtro{background:var(--s2);border:1px solid var(--border);border-radius:999px;padding:6px 12px;color:var(--text2);font:500 12px var(--font-b);cursor:pointer;white-space:nowrap}
.sr-filtro:hover{color:var(--text)}
.sr-filtro.aceso{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);font-weight:600}
.sr-filtro-n{font-variant-numeric:tabular-nums;opacity:.65;margin-left:3px}

/* Selo no card. Embaixo do numero, a esquerda: o canto direito e do
   "voce parou aqui", e os dois juntos se sobrepunham. */
.sr-badge{position:absolute;top:10px;left:74px;padding:3px 8px;border-radius:10px;border:1px solid;font-size:10px;font-weight:700;letter-spacing:.3px;white-space:nowrap}
.sr-aberto{color:var(--text2);border-color:var(--border);background:var(--s1)}
.sr-visto{color:var(--accent);border-color:color-mix(in srgb,var(--accent) 55%,transparent);background:color-mix(in srgb,var(--accent) 14%,transparent)}
.sr-andamento{color:var(--gold);border-color:color-mix(in srgb,var(--gold) 55%,transparent);background:color-mix(in srgb,var(--gold) 14%,transparent)}
.sr-revisto{color:var(--up);border-color:color-mix(in srgb,var(--up) 55%,transparent);background:color-mix(in srgb,var(--up) 14%,transparent)}
/* Faixa na borda esquerda: da pra varrer a coluna de cards e ver o
   progresso sem ler selo nenhum. */
.sr-borda-visto{border-left:3px solid var(--accent)}
.sr-borda-em_andamento{border-left:3px solid var(--gold)}
.sr-borda-revisto{border-left:3px solid var(--up)}

/* Qualidade da forma (0-4). Fica LOGO ABAIXO da barra de status, dentro
   do mesmo cabecalho do visualizador: sao os dois julgamentos que se faz
   sobre a mesma marcacao, e separa-los em cantos opostos da tela faria
   descer e subir pra dar uma nota so.

   A cor de cada chip entra por --sq-cor, posta no style do botao a
   partir de qualidade.js. Uma classe por nivel seria cinco regras quase
   iguais aqui, e a escala mora num lugar so. */
.sq-bloco{grid-column:1/-1;display:flex;flex-direction:column;gap:7px;padding-top:11px;margin-top:11px;border-top:1px solid var(--border)}
.sq-cabeca{display:flex;align-items:baseline;gap:9px;flex-wrap:wrap}
.sq-label{font:600 11px var(--font-b);letter-spacing:.5px;text-transform:uppercase;color:var(--text2)}
/* O criterio do nivel aceso, visivel: quem avalia 212 marcacoes seguidas
   precisa dele na frente, nao a cada passada de mouse. */
.sq-dica{font:400 11px var(--font-b);color:var(--text3);line-height:1.3}
/* Nove passos (meia estrela), e nao cinco: auto-fit em vez de
   repeat(9,...) porque nove colunas em 375px dariam 32px de chip.
   Assim quebra em duas fileiras no telefone e cabe numa só no
   desktop, sem o número de níveis estar escrito no CSS. */
.sq-grupo{display:grid;grid-template-columns:repeat(auto-fit,minmax(62px,1fr));gap:7px}
.sq-chip{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:9px 6px;background:var(--s2);border:1px solid var(--border);border-radius:9px;color:var(--text2);font-family:var(--font-b);cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.sq-chip:hover{background:color-mix(in srgb,var(--text) 8%,var(--s2));color:var(--text)}
.sq-chip:active{transform:scale(.97)}
.sq-chip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sq-chip.aceso{color:var(--sq-cor);border-color:var(--sq-cor);background:color-mix(in srgb,var(--sq-cor) 14%,transparent)}
.sq-rotulo{font-size:11px;font-weight:600;letter-spacing:.3px}
.sq-chip.aceso .sq-rotulo{font-weight:700}
/* As estrelas dizem o nivel sem depender de cor: 5 de 5 cheias e Otimo,
   1 de 5 e Falha. E o que salva quem nao distingue os tons.
   tabular-nums e letter-spacing negativo: as cinco estrelas ocupam a
   mesma largura em todos os niveis, senao os botoes dancam de tamanho. */
.sq-estrelas{display:inline-flex;font-size:13px;line-height:1;letter-spacing:-.5px}
.sq-estrelas .cheia{color:currentColor}
.sq-estrelas .vazia{color:currentColor;opacity:.25}
/* MEIA ESTRELA: o ☆ vazio no lugar normal, e o ★ cheio por cima cortado
   ao meio. Mesmo glifo das outras, logo mesma largura e mesma altura — e
   sem depender de um caractere de meia estrela que falta em muita fonte
   de sistema. O width de .5em com overflow hidden faz o corte; o vazio
   fica com a mesma opacidade das vazias pra a metade da direita ler como
   "falta isto". */
.sq-estrelas .meia{position:relative;display:inline-block}
.sq-estrelas .meia .meia-vazia{color:currentColor;opacity:.25}
.sq-estrelas .meia .meia-cheia{position:absolute;left:0;top:0;width:.5em;overflow:hidden;color:currentColor}
.lt-recem{margin:0;font:400 11px var(--font-b);color:var(--text3);line-height:1.4}
.sq-indisponivel{grid-column:1/-1;margin-top:11px;padding-top:11px;border-top:1px solid var(--border);font:400 11px var(--font-b);color:var(--gold);line-height:1.35}

/* Selo de qualidade no card da lista, no canto oposto ao de status pra
   os dois caberem no mesmo card sem disputa. */
.sq-selo{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;border:1px solid;border-radius:999px;font:600 10px var(--font-b);letter-spacing:.3px;color:var(--sq-cor);border-color:color-mix(in srgb,var(--sq-cor) 55%,transparent);background:color-mix(in srgb,var(--sq-cor) 14%,transparent)}
/* Sem avaliacao tem selo tambem, e apagado: a lista fica varrivel de
   cima a baixo sem contar cards, e o que falta se ve de longe. */
.sq-selo.sq-pendente{color:var(--text3);border-color:var(--border);background:var(--s2)}

/* DESFECHO DA MARCACAO (resultado): sucesso verde, falha vermelho.
   As cores sao --up e --down, as mesmas do candle de alta e de baixa, e
   nao um par novo: quem usa a tela ja leu essas duas cores com esse
   significado. Indefinido fica cinza porque e a falta de resposta, nao
   uma terceira resposta. */
.res-selo-linha{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.res-selo{display:inline-block;padding:2px 7px;border:1px solid;border-radius:999px;font:600 10px var(--font-b);letter-spacing:.3px}
.res-selo.sucesso{color:var(--up);border-color:color-mix(in srgb,var(--up) 55%,transparent);background:color-mix(in srgb,var(--up) 14%,transparent)}
.res-selo.falha{color:var(--down);border-color:color-mix(in srgb,var(--down) 55%,transparent);background:color-mix(in srgb,var(--down) 14%,transparent)}
.res-selo.indefinido{color:var(--text3);border-color:var(--border);background:var(--s2)}
.res-original{color:var(--text2);font-size:11px}

/* O placar. Tabular-nums pra os numeros nao dancarem quando mudam. */
.res-contas{display:flex;gap:8px;flex-wrap:wrap}
.res-conta{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border:1px solid var(--border);border-radius:999px;font:500 11px var(--font-b);color:var(--text2);background:var(--s2)}
.res-conta strong{font-variant-numeric:tabular-nums;font-weight:700}
.res-conta.sucesso{color:var(--up);border-color:color-mix(in srgb,var(--up) 45%,transparent)}
.res-conta.falha{color:var(--down);border-color:color-mix(in srgb,var(--down) 45%,transparent)}

/* Celular: o titulo fica numa linha, os chips rolam na seguinte. Grid de
   tres colunas num celular cortava os chips pela metade. */
@media (max-width:767px){
  /* Cinco colunas em 375px dariam ~62px por chip, e "Media"/"Otimo" sao
     curtos o suficiente. So o alvo de toque cresce. */
  .sq-chip{min-height:48px}
  .sq-grupo{gap:5px}
  .sq-rotulo{font-size:10px}
  .sq-estrelas{font-size:11px}
  .sr-barra{grid-template-columns:minmax(0,1fr) auto}
  .sr-grupo{grid-column:1/-1;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
  .sr-grupo::-webkit-scrollbar{display:none}
  .sr-chip{min-height:40px}
  .sr-indisponivel{grid-column:1/-1;max-width:none}
  .sr-filtro{min-height:40px}
  /* o selo volta pra baixo do numero: lado a lado nao cabe em 375px */
  .sr-badge{top:auto;bottom:10px;left:14px}
  .admin-card-item{padding-bottom:36px}
}

/* ── Numeracao e marcador de "onde parei" (ver ListaTemplates) ── */
/* tabular-nums: a largura nao dança entre #9 e #10, entao a coluna de
   numeros fica alinhada card a card */
.lt-numero{position:absolute;top:10px;left:14px;display:inline-flex;align-items:baseline;gap:1px;background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--accent);padding:3px 8px;border-radius:6px;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.3px}
.lt-numero-total{font-size:9px;font-weight:500;opacity:.55}
.lt-selo{position:absolute;top:9px;right:14px;background:var(--gold);color:#1a1205;padding:3px 9px;border-radius:12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;white-space:nowrap;animation:ltPulsa 1.6s ease-in-out 3}
.lt-marcado{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold),0 0 18px color-mix(in srgb,var(--gold) 22%,transparent)}

/* Pulsa TRES vezes e para. Chamar atencao na chegada e util; piscar pra
   sempre num card que a pessoa ja achou e so incomodo. */
@keyframes ltPulsa{0%,100%{opacity:1}50%{opacity:.72}}
@media (prefers-reduced-motion:reduce){.lt-selo{animation:none}}

.lt-retomar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:5px 10px;background:color-mix(in srgb,var(--gold) 10%,transparent);border:1px solid color-mix(in srgb,var(--gold) 32%,transparent);border-radius:10px}
.lt-retomar-btn{background:var(--gold);color:#1a1205;border:0;padding:5px 12px;border-radius:8px;font:600 13px var(--font-b);cursor:pointer}
.lt-retomar-btn:hover{filter:brightness(1.08)}
.lt-retomar-limpar{background:none;border:0;color:var(--text2);font:inherit;font-size:11px;text-decoration:underline;cursor:pointer;padding:4px}
.lt-retomar-limpar:hover{color:var(--text)}

/* No celular o selo e o numero disputam a mesma linha: o selo vira so o
   alfinete, que ainda diz "e aqui" sem empurrar o numero pra fora. */
@media (max-width:520px){
  .lt-selo{font-size:0;padding:5px 7px}
  .lt-selo::before{content:"📍";font-size:11px}
  .lt-retomar-btn,.lt-retomar-limpar{min-height:44px}
}
.admin-card-item header{display:flex;align-items:center;gap:8px}
.admin-card-item header strong{font-size:14px;color:var(--text)}
.admin-tag{font-size:10px;letter-spacing:.4px;text-transform:uppercase;color:var(--text2);border:1px solid var(--border);border-radius:999px;padding:2px 8px;margin-left:auto}
.admin-card-item dl{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin:0}
.admin-card-item dt{font-size:10px;text-transform:uppercase;letter-spacing:.4px;color:var(--text3);margin:0}
.admin-card-item dd{font-size:13px;color:var(--text);margin:0}
.admin-card-nota{font-size:12px;color:var(--text2);line-height:1.5;margin:0;border-left:2px solid var(--border);padding-left:8px}
/* Marcação que já trocou de lado — âmbar, que não é nem sucesso nem
   erro: é "mexeram aqui à mão". */
.admin-card-nota.revisada{color:#F5B14C;border-left-color:#F5B14C}
/* ── Mover marcação entre padrão e fracasso ──────────────────── */
.mv-fundo{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;
  display:flex;align-items:center;justify-content:center;padding:16px}
.mv-caixa{width:min(520px,100%);max-height:90vh;overflow-y:auto;background:var(--card);
  border:1px solid var(--border);border-radius:14px;padding:20px;
  display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.mv-caixa h3{margin:0;font-size:16px;color:var(--text)}
.mv-frase{margin:0;font-size:13px;color:var(--text2);line-height:1.5}
/* O engano fácil é mover pra cá uma bandeira que só não funcionou. O
   aviso tem destaque porque é esse erro que envenena o treino. */
.mv-aviso{margin:0;font-size:12px;line-height:1.55;color:#F5B14C;
  background:rgba(245,177,76,.1);border:1px solid rgba(245,177,76,.3);
  border-radius:8px;padding:10px 12px}
.mv-rotulo{font-size:11px;color:var(--text2);text-transform:uppercase;letter-spacing:.4px}
.mv-motivos{display:flex;flex-wrap:wrap;gap:6px}
.mv-motivo{padding:6px 11px;background:var(--s2);border:1px solid var(--border);
  border-radius:999px;color:var(--text2);cursor:pointer;font-size:11px;font-family:inherit}
.mv-motivo.ativo{border-color:var(--accent);color:var(--accent)}
.mv-texto{width:100%;background:var(--s2);border:1px solid var(--border);border-radius:8px;
  color:var(--text);font-family:inherit;font-size:12px;padding:8px 10px;resize:vertical}
.mv-erro{margin:0;font-size:12px;color:var(--down)}
.mv-botoes{display:flex;gap:8px;justify-content:flex-end;margin-top:4px}
@media(max-width:600px){
  .mv-caixa{padding:16px}
  .mv-motivo{min-height:32px}
  .mv-botoes .action{min-height:40px;flex:1}
}
.admin-card-item footer{display:flex;gap:10px;margin-top:2px}
.admin-chip-x{margin-left:6px;color:var(--text3);cursor:pointer;font-size:11px;line-height:1;padding:0 2px;border-radius:4px}
.admin-chip-x:hover{color:#ef5350;background:rgba(239,83,80,.14)}

.admin-table{width:100%;border-collapse:collapse;font-size:13px}
.admin-table th{text-align:left;color:var(--text2);font-size:11px;font-weight:500;padding:8px 12px;border-top:1px solid var(--border);border-bottom:1px solid var(--border)}
.admin-table td{padding:8px 12px;border-bottom:1px solid var(--border);color:var(--text)}
.admin-table td.muted{color:var(--text2)}
.action{background:none;border:0;padding:0;font:inherit;color:var(--accent);cursor:pointer;font-size:12px;margin-right:12px;text-decoration:none;user-select:none}
.action.danger{color:var(--down)}
.action:hover{text-decoration:underline}
.action:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:4px}

.admin-row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}
.admin-grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}

/* ── Menu lateral de padrões ───────────────────────────────────
   Fixo à esquerda, abaixo do cabeçalho. Fica fora do fluxo de
   propósito: assim o cabeçalho das telas não precisou mudar, e só o
   conteúdo principal ganha o recuo. */
.admin-nav-lateral{position:fixed;left:0;top:57px;bottom:0;width:240px;background:var(--s1);border-right:1px solid var(--border);padding:12px 10px;overflow-y:auto;scrollbar-width:thin;z-index:40;display:flex;flex-direction:column;gap:10px}
.admin-nav-atual{display:none}

/* BARRA RECOLHIDA: 56px, só ícones. O conteúdo recua junto pelo atributo
   no <html> — a barra e o .admin-main são irmãos, então um não enxerga a
   classe do outro. */
.admin-nav-hamburguer{align-self:flex-start;background:var(--s2);border:1px solid var(--border);color:var(--text2);width:30px;height:28px;border-radius:7px;cursor:pointer;font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.admin-nav-hamburguer:hover{color:var(--text);border-color:var(--text3)}
.admin-nav-lateral.recolhida{width:56px;padding:12px 8px;align-items:center}
.admin-nav-icones{display:flex;flex-direction:column;gap:5px;align-items:center}
.admin-nav-so-icone{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:8px;text-decoration:none}
.admin-nav-so-icone:hover{background:var(--s2)}
.admin-nav-so-icone.active{background:color-mix(in srgb,var(--accent) 18%,transparent);outline:1px solid color-mix(in srgb,var(--accent) 45%,transparent)}
.admin-nav-lateral.recolhida .admin-nav-extra a{justify-content:center}
.admin-nav-lateral.recolhida .admin-nav-rotulo{display:none}
:root[data-admin-nav="recolhida"] .admin-main{padding-left:80px}

/* MODAL DO TIPO DA ZONA (suporte/resistencia), ultimo passo da marcacao
   de S/R. As cores dos botoes vem de corDoNivel, a mesma fonte do
   desenho — o verde e o vermelho daqui sao os que a zona vai ter. */
.niv-modal-fundo{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:500;display:flex;align-items:center;justify-content:center;padding:16px}
.niv-modal{background:var(--s1);border:1px solid var(--border);border-radius:12px;padding:18px;width:100%;max-width:380px;display:flex;flex-direction:column;gap:14px;text-align:center}
.niv-modal h3{margin:0;font:600 14px var(--font-b);color:var(--text)}
.niv-modal-tipos{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.niv-modal-tipos button{display:flex;align-items:center;justify-content:center;gap:7px;background:color-mix(in srgb,var(--niv-cor) 14%,transparent);border:1px solid color-mix(in srgb,var(--niv-cor) 55%,transparent);color:var(--text);border-radius:10px;padding:12px 10px;font:600 13px var(--font-b);cursor:pointer}
.niv-modal-tipos button:hover:not(:disabled){background:color-mix(in srgb,var(--niv-cor) 24%,transparent)}
.niv-modal-tipos button:disabled{opacity:.5;cursor:not-allowed}
.niv-bola{width:10px;height:10px;border-radius:50%;background:var(--niv-cor);flex:0 0 auto}
.niv-modal-cancelar{background:none;border:0;color:var(--text2);font:inherit;font-size:12px;cursor:pointer;text-decoration:underline}
.niv-modal-cancelar:disabled{text-decoration:none;cursor:default}

/* O passo a passo da marcacao, logo abaixo do grafico. */
.niv-passo{margin:0;font-size:12px;color:var(--text2);line-height:1.5}
/* As duas saidas da zona fechada, lado a lado: salvar ou apagar. */
.niv-saidas{display:flex;align-items:center;gap:14px;flex-wrap:wrap}

/* MODELOS DE ML — tela minima por pedido: numeros legiveis, sem firula.
   O cuidado esta no que informa decisao: a comparacao com o modelo
   anterior (sobe verde, desce vermelho) e o motivo do botao desabilitado. */
.mdl-titulo{margin:0;font:600 18px var(--font-b);color:var(--text)}
.mdl-sub{margin:0;font-size:12px;color:var(--text2);line-height:1.5;max-width:62ch}
.mdl-bloco{display:flex;flex-direction:column;gap:10px}
.mdl-bloco h2{margin:0;font:600 14px var(--font-b);color:var(--text)}
.mdl-bloco h3{margin:0;font:600 12px var(--font-b);color:var(--text2)}
.mdl-erro{margin:0;font-size:12px;color:var(--down)}
.mdl-calmo{margin:0;font-size:12px;color:var(--text2)}
.mdl-acervo{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--text2);align-items:center}
.mdl-acervo strong{color:var(--text);font-variant-numeric:tabular-nums;margin-left:3px}
.mdl-aviso{color:var(--gold)}
.mdl-pulados{font-size:11px;color:var(--text2)}
.mdl-pulados summary{cursor:pointer}
.mdl-pulados ul{margin:6px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:3px}
.mdl-treinar{align-self:flex-start;background:var(--accent);color:#fff;border:0;border-radius:8px;padding:9px 16px;font:600 13px var(--font-b);cursor:pointer}
.mdl-treinar:disabled{background:var(--s2);color:var(--text3);cursor:not-allowed}
.mdl-ativar{align-self:flex-start;background:var(--up);color:#06241c;border:0;border-radius:8px;padding:7px 13px;font:600 12px var(--font-b);cursor:pointer}
.mdl-recem{border:1px solid color-mix(in srgb,var(--up) 40%,transparent);background:color-mix(in srgb,var(--up) 8%,transparent);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;font-size:12px}
.mdl-ultimo{display:flex;flex-direction:column;gap:6px}
.mdl-metricas{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 14px}
.mdl-metricas div{display:flex;justify-content:space-between;gap:8px;font-size:12px}
.mdl-metricas dt{color:var(--text2);margin:0}
.mdl-metricas dd{margin:0;color:var(--text);font-variant-numeric:tabular-nums}
.mdl-delta{font-variant-numeric:tabular-nums;color:var(--text2)}
.mdl-delta strong{color:var(--text)}
.mdl-delta.sobe{color:var(--up)}
.mdl-delta.desce{color:var(--down)}
.mdl-quando,.mdl-status{margin:0;font-size:11px;color:var(--text2)}
.mdl-historico{width:100%;border-collapse:collapse;font-size:11px}
.mdl-historico caption{text-align:left;color:var(--text3);font-size:10px;text-transform:uppercase;letter-spacing:.4px;padding-bottom:4px}
.mdl-historico th{text-align:left;color:var(--text3);font-weight:500;padding:4px 6px;border-bottom:1px solid var(--border)}
.mdl-historico td{padding:4px 6px;border-bottom:1px solid var(--border);color:var(--text);font-variant-numeric:tabular-nums}
.mdl-historico tr.ativo td{background:color-mix(in srgb,var(--up) 8%,transparent)}
.mdl-historico button{background:var(--s2);border:1px solid var(--border);color:var(--text2);border-radius:6px;padding:2px 8px;font:inherit;font-size:10px;cursor:pointer}
.mdl-tag{color:var(--up);font-size:10px;font-weight:600}

/* ABAS da tela de modelos */
.mdl-abas{display:flex;gap:4px;border-bottom:1px solid var(--border)}
.mdl-aba{background:none;border:0;border-bottom:2px solid transparent;color:var(--text2);font:600 13px var(--font-b);padding:7px 14px;cursor:pointer}
.mdl-aba.aceso{color:var(--text);border-bottom-color:var(--accent)}

/* LABORATORIO DE VALIDACAO (aba Testar) */
.mt-bloco{display:flex;flex-direction:column;gap:11px}
.mt-controles{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
.mt-controles label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--text2)}
.mt-controles select{background:var(--s2);border:1px solid var(--border);color:var(--text);border-radius:7px;padding:6px 8px;font:inherit;font-size:12px}
.mt-forcar{background:var(--s2);border:1px solid var(--border);color:var(--text2);border-radius:8px;padding:8px 13px;font:600 12px var(--font-b);cursor:pointer}
.mt-pergunta{margin:0;font-size:12px;color:var(--text2)}
.mt-pergunta strong{color:var(--text)}
.mt-calmo{margin:0;font-size:11px;color:var(--text2)}

.mt-matrizes{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px}
.mt-matriz{border:1px solid var(--border);border-radius:10px;padding:10px 12px;background:var(--s2)}
.mt-matriz h4{margin:0 0 3px;font:600 12px var(--font-b);color:var(--text)}
.mt-aviso{margin:0 0 7px;font-size:10px;color:var(--gold)}
.mt-matriz table{border-collapse:collapse;font-size:11px}
.mt-matriz th{color:var(--text3);font-weight:500;padding:3px 7px;text-align:left}
.mt-matriz td{padding:3px 9px;font-variant-numeric:tabular-nums;font-weight:600;text-align:center}
.mt-matriz td.vp,.mt-matriz td.vn{color:var(--up)}
.mt-matriz td.fp{color:var(--gold)}
.mt-matriz td.fn{color:var(--down)}
.mt-lado{color:var(--text2)!important;font-weight:400!important;white-space:nowrap}
.mt-total{margin:6px 0 0;font-size:11px;color:var(--text2);font-variant-numeric:tabular-nums}

.mt-falhas{font-size:11px;color:var(--text2)}
.mt-falhas summary{cursor:pointer;color:var(--gold)}
.mt-falhas ul{margin:6px 0 0;padding-left:18px}
.mt-filtros{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.mt-sonovos{display:flex;gap:5px;align-items:center;font-size:11px;color:var(--text2);cursor:pointer}
.mt-contagem{margin:0;font-size:11px;color:var(--text3)}

.mt-grade{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
@media (max-width:1100px){.mt-grade{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:700px){.mt-grade{grid-template-columns:minmax(0,1fr)}}
.mt-card{border:1px solid var(--border);border-left-width:3px;border-radius:10px;padding:9px 10px;background:var(--s2);display:flex;flex-direction:column;gap:7px;font-size:11px}
.mt-card header{font:600 11px var(--font-m);color:var(--text)}
.mt-card.vp{border-left-color:var(--up)}
.mt-card.vn{border-left-color:var(--accent)}
.mt-card.fp{border-left-color:var(--gold)}
.mt-card.fn{border-left-color:var(--down)}
.mt-veredicto{margin:0;color:var(--text2);line-height:1.6}
.mt-ver{align-self:flex-start;background:none;border:1px solid var(--border);color:var(--text2);border-radius:7px;padding:4px 10px;font:inherit;font-size:11px;cursor:pointer}

.mt-mini{width:100%;height:auto;display:block}
.mt-mini-vazio{font-size:10px;color:var(--text3);padding:10px 0}
.mt-mini-linha{fill:none;stroke-width:1.6;stroke-linejoin:round}
.mt-mini-ponto{stroke:var(--s1);stroke-width:1}
.mt-mini.vp .mt-mini-linha,.mt-mini.vp .mt-mini-ponto{stroke:var(--up);fill:var(--up)}
.mt-mini.vn .mt-mini-linha,.mt-mini.vn .mt-mini-ponto{stroke:var(--accent);fill:var(--accent)}
.mt-mini.fp .mt-mini-linha,.mt-mini.fp .mt-mini-ponto{stroke:var(--gold);fill:var(--gold)}
.mt-mini.fn .mt-mini-linha,.mt-mini.fn .mt-mini-ponto{stroke:var(--down);fill:var(--down)}
.mt-mini.vp .mt-mini-linha,.mt-mini.vn .mt-mini-linha,.mt-mini.fp .mt-mini-linha,.mt-mini.fn .mt-mini-linha{fill:none}
.mt-mini.grande{max-height:160px}

.mt-features{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:2px 12px;font-size:10px}
.mt-features div{display:flex;justify-content:space-between;gap:8px}
.mt-features dt{color:var(--text3);margin:0}
.mt-features dd{margin:0;color:var(--text);font-variant-numeric:tabular-nums}

.mt-modal-fundo{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:500;display:flex;align-items:center;justify-content:center;padding:16px}
.mt-modal{background:var(--s1);border:1px solid var(--border);border-left-width:3px;border-radius:12px;padding:14px;max-width:620px;width:100%;max-height:88vh;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
.mt-modal.vp{border-left-color:var(--up)}
.mt-modal.vn{border-left-color:var(--accent)}
.mt-modal.fp{border-left-color:var(--gold)}
.mt-modal.fn{border-left-color:var(--down)}
.mt-modal header{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:var(--text)}
.mt-modal header button{background:none;border:0;color:var(--text3);font-size:15px;cursor:pointer}
.mt-modal h4{margin:4px 0 0;font:600 11px var(--font-b);color:var(--text2)}
.mt-modal-dados{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:3px 14px;font-size:11px}
.mt-modal-dados div{display:flex;justify-content:space-between;gap:8px}
.mt-modal-dados dt{color:var(--text2);margin:0}
.mt-modal-dados dd{margin:0;color:var(--text);text-align:right}
.mt-modal-nota{margin:0;font-size:10px;color:var(--text3);line-height:1.5}

/* CEREBRO DE DETECCOES — o painel de panorama. Quatro lobos recortados
   pela silhueta, cada um numa das quatro variaveis de cor do tema. */
.cerebro{background:var(--s1);border:1px solid var(--border);border-radius:var(--r);padding:13px 14px;display:flex;flex-direction:column;gap:11px;align-self:start;position:sticky;top:70px}
.cerebro-cabeca h3{margin:0;font:600 13px var(--font-b);color:var(--text)}
.cerebro-cabeca p{margin:2px 0 0;font-size:11px;color:var(--text2);line-height:1.4}
.cerebro-erro{margin:0;font-size:11px;color:var(--down)}
.cerebro-carregando{margin:0;font-size:11px;color:var(--text2)}
.cerebro-desenho{display:flex;flex-direction:column;gap:9px}
.cerebro-desenho svg{width:100%;max-width:210px;margin:0 auto;display:block;overflow:visible}

.cerebro-lobo{opacity:.55;transition:opacity .22s ease;transform-origin:center;animation:cerebro-pulsa 3s ease-in-out infinite}
.cerebro-lobo.aceso{opacity:.95}
@keyframes cerebro-pulsa{0%,100%{transform:scale(1)}50%{transform:scale(1.02)}}

.cerebro-fissura{fill:none;stroke:var(--bg);stroke-width:2.5;opacity:.7}
.cerebro-sulco{fill:none;stroke:var(--bg);stroke-width:1.6;opacity:.45}
.cerebro-contorno{fill:none;stroke:rgba(255,255,255,.22);stroke-width:1.4}
.cerebro-sinapses path{fill:none;stroke:rgba(255,255,255,.3);stroke-width:1;stroke-dasharray:3 7;animation:cerebro-sinapse 2.6s linear infinite}
@keyframes cerebro-sinapse{to{stroke-dashoffset:-20}}

.cerebro-botoes{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.cerebro-botao{display:flex;align-items:center;gap:6px;background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:5px 7px;color:var(--text2);font:500 11px var(--font-b);cursor:pointer;text-align:left}
.cerebro-botao.aceso{color:var(--text);border-color:color-mix(in srgb,var(--lobo-cor) 55%,transparent);background:color-mix(in srgb,var(--lobo-cor) 12%,transparent)}
.cerebro-botao strong{margin-left:auto;font-variant-numeric:tabular-nums;color:var(--lobo-cor)}
.cerebro-bolinha{width:8px;height:8px;border-radius:50%;background:var(--lobo-cor);flex:0 0 auto}

.cerebro-ficha{border-top:1px solid var(--border);padding-top:9px;display:flex;flex-direction:column;gap:7px}
.cerebro-ficha-nome{font:600 12px var(--font-b);color:var(--text)}
.cerebro-ficha dl{margin:0;display:flex;flex-direction:column;gap:3px}
.cerebro-ficha dl div{display:flex;justify-content:space-between;gap:10px;font-size:11px}
.cerebro-ficha dt{color:var(--text2);margin:0}
.cerebro-ficha dd{margin:0;color:var(--text);font-variant-numeric:tabular-nums}
.cerebro-barra{height:6px;background:var(--s2);border-radius:999px;overflow:hidden}
.cerebro-barra-cheia{display:block;height:100%;border-radius:999px;transition:width .3s ease}
.cerebro-meta{margin:0;font-size:10px;color:var(--text3);font-variant-numeric:tabular-nums}
.cerebro-ir{font-size:11px;color:var(--accent);text-decoration:none;font-weight:600}
.cerebro-ir:hover{text-decoration:underline}

/* O par lista + cerebro. Abaixo de 1200px o cerebro vai pra baixo da
   lista: em coluna estreita ele roubaria a largura dos cards, e os cards
   sao o trabalho. */
.lt-com-cerebro{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:14px;align-items:start}
@media (max-width:1200px){
  .lt-com-cerebro{grid-template-columns:minmax(0,1fr)}
  .cerebro{position:static}
}
@media (prefers-reduced-motion:reduce){
  .cerebro-lobo,.cerebro-sinapses path{animation:none}
  .cerebro-barra-cheia{transition:none}
}
.admin-nav-grupos{display:flex;flex-direction:column;gap:6px}
.admin-nav-grupo{display:flex;flex-direction:column;gap:2px}
.admin-nav-grupo-titulo{display:flex;align-items:center;gap:7px;width:100%;background:none;border:0;padding:7px 8px;border-radius:7px;font:inherit;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--text2);cursor:pointer;text-align:left}
.admin-nav-grupo-titulo:hover{background:var(--s2);color:var(--text)}
.admin-nav-grupo-titulo.aberto{color:var(--text)}
.admin-nav-grupo-titulo.perigo{color:var(--down)}
/* Revisão do que deu errado: duas abas, porque falhar e não ser o
   padrão são aprendizados diferentes. */
.revisao-abas{display:flex;gap:6px}
.revisao-aba{display:flex;align-items:center;gap:7px;background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:8px 14px;font:inherit;font-size:12px;font-weight:600;color:var(--text2);cursor:pointer}
.revisao-aba:hover{color:var(--text)}
.revisao-aba.ativa{border-color:var(--accent);color:var(--text)}
.revisao-conta{background:var(--accent);color:#fff;border-radius:999px;padding:1px 7px;font-size:10px;font-family:var(--font-m)}
.revisao-lista{display:flex;flex-direction:column;gap:4px;max-height:60vh;overflow-y:auto;scrollbar-width:thin}
.revisao-item{display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid var(--border);border-radius:8px;text-decoration:none;color:var(--text2);font-size:12px}
.revisao-item:hover{background:var(--s2);color:var(--text);border-color:var(--accent)}
.revisao-icone{font-size:15px;flex-shrink:0;width:22px;text-align:center}
.revisao-texto{display:flex;flex-direction:column;min-width:0;flex-shrink:0;width:200px}
.revisao-texto strong{color:var(--text);font-size:12.5px;font-family:var(--font-m)}
.revisao-texto span{font-size:10.5px;color:var(--text3)}
.revisao-motivo{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-style:italic;color:var(--text3)}
.revisao-tag{flex-shrink:0;font-size:9px;text-transform:uppercase;letter-spacing:.3px;padding:2px 7px;border-radius:999px;border:1px solid var(--down);color:var(--down)}
/* Usuários e planos. Mesma linguagem das listas acima: uma linha por
   registro, a ação na ponta direita. */
.admin-nav-extra{margin-top:8px;padding-top:8px;border-top:1px solid var(--border)}
.admin-nav-extra a{display:flex;align-items:center;gap:8px;font-size:12.5px;padding:7px 9px;border-radius:7px;color:var(--text2);text-decoration:none}
.admin-nav-extra a:hover{background:var(--s2);color:var(--text)}
.admin-nav-extra a.active{background:var(--s2);color:var(--text);box-shadow:inset 2px 0 0 var(--accent)}
.usuarios-topo{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.usuarios-contagem{font-size:11px;color:var(--text3);font-family:var(--font-m)}
.usuarios-erro{margin:0;font-size:12px;color:var(--down)}
.usuarios-lista{display:flex;flex-direction:column;gap:4px;max-height:60vh;overflow-y:auto;scrollbar-width:thin}
.usuarios-linha{display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid var(--border);border-radius:8px;font-size:12px}
.usuarios-quem{display:flex;flex-direction:column;min-width:0;flex:1}
.usuarios-quem strong{color:var(--text);font-size:12.5px;font-family:var(--font-m);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.usuarios-quem span{font-size:10.5px;color:var(--text3)}
.usuarios-plano{flex-shrink:0;font-size:9px;text-transform:uppercase;letter-spacing:.3px;padding:2px 8px;border-radius:999px;border:1px solid var(--border);color:var(--text3)}
.usuarios-plano.premium{border-color:var(--up);color:var(--up)}
.admin-btn-pequeno{flex-shrink:0;background:var(--accent);color:#fff;border:1px solid var(--accent);border-radius:7px;padding:6px 12px;font:inherit;font-size:11px;font-weight:600;cursor:pointer}
.admin-btn-pequeno.secundario{background:transparent;color:var(--text2);border-color:var(--border)}
.admin-btn-pequeno:disabled{opacity:.5;cursor:default}
@media (max-width:767px){.usuarios-linha{flex-wrap:wrap}.usuarios-quem{flex-basis:100%}}
.admin-nav-grupo-titulo.perigo:hover{color:var(--down)}
.admin-nav-seta{margin-left:auto;font-size:10px;color:var(--text3)}
.admin-nav-itens{display:flex;flex-direction:column;gap:1px;padding-left:4px}
.admin-nav-itens a{display:flex;align-items:center;gap:8px;font-size:12.5px;padding:7px 9px;border-radius:7px;color:var(--text2);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.admin-nav-itens a:hover{background:var(--s2);color:var(--text)}
.admin-nav-itens a.active{background:var(--s2);color:var(--text);box-shadow:inset 2px 0 0 var(--accent)}
.admin-nav-icone{font-size:13px;line-height:1;flex-shrink:0}

.admin-picker{position:relative}
.admin-picker-btn{width:100%;text-align:left;background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;color:var(--text);font-size:13px;font-family:var(--font-b);cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px}
.admin-picker-btn:hover{border-color:var(--accent)}
.admin-picker-btn .ph{color:var(--text3)}
.admin-picker-dd{position:absolute;top:calc(100% + 6px);left:0;min-width:280px;max-height:360px;overflow-y:auto;background:var(--s1);border:1px solid var(--border);border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,.5);z-index:300}
.admin-picker-group{padding:8px 12px 4px;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;position:sticky;top:0;background:var(--s1)}
.admin-picker-item{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;cursor:pointer;border-bottom:1px solid var(--border)}
.admin-picker-item:last-child{border-bottom:none}
.admin-picker-item:hover{background:var(--s2)}

/* Até 900px a barra fixa não cabe junto com o gráfico e o filtro da
   direita: o menu sai da lateral e vira um dropdown no topo. */
@media (max-width:900px){
  .admin-nav-lateral{position:static;width:100%;border-right:0;border-bottom:1px solid var(--border);padding:8px 12px;gap:0;order:3}
  .admin-nav-atual{display:flex;align-items:center;gap:8px;width:100%;background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;font:inherit;color:var(--text);cursor:pointer;text-align:left}
  .admin-nav-atual::after{content:"▾";margin-left:auto;color:var(--text3)}
  .admin-nav-atual-rotulo{font-size:10px;text-transform:uppercase;letter-spacing:.4px;color:var(--text3)}
  .admin-nav-lateral:not(.aberto) .admin-nav-grupos{display:none}
  /* Abaixo de 900px a barra ja colapsa no botao "Padroes" acima: o
     hamburguer seria um segundo controle de abrir/fechar na mesma tela,
     dizendo outra coisa. E a barra recolhida nao se aplica — aqui ela e
     horizontal, nao lateral. */
  .admin-nav-hamburguer{display:none}
  .admin-nav-lateral.recolhida{width:100%;padding:8px 12px;align-items:stretch}
  .admin-nav-lateral.recolhida .admin-nav-icones{flex-direction:row;flex-wrap:wrap;margin-top:8px}
  :root[data-admin-nav="recolhida"] .admin-main{padding-left:24px}
  .admin-nav-grupos{margin-top:8px;max-height:60vh;overflow-y:auto}
  .admin-main{padding-left:24px}
}

/* Mobile <768px — tabelas viram scroll horizontal contido (não a página
   inteira), grid de 2 colunas empilha, botões ganham alvo de toque 44px. */
@media (max-width:767px){
  .admin-header{padding:0 12px;flex-wrap:wrap;height:auto;min-height:56px}
  .admin-main{padding:14px}
  .admin-grid2{grid-template-columns:1fr}
  .admin-table{display:block;overflow-x:auto;white-space:nowrap;-webkit-overflow-scrolling:touch}
  .admin-picker-dd{max-width:calc(100vw - 24px)}
  .admin-btn,.admin-btn-ghost,.admin-picker-btn,.admin-input,.admin-select{min-height:44px}
}

/* Marcador de detecção automática: menor e apagado, pra não se confundir
   com o que foi marcado à mão */
.lampada.automatica{font-size:11px;opacity:.5;cursor:default}
.lampada.automatica:hover{opacity:.8}
.modo-badge{position:absolute;top:10px;left:12px;z-index:12;font-size:11px;font-weight:600;padding:3px 9px;border-radius:999px;border:1px solid var(--border);background:var(--s1);pointer-events:none}
.modo-badge.vendo{color:var(--accent);border-color:var(--accent)}
.modo-badge.editando{color:var(--gold);border-color:var(--gold)}
.editar-este{align-self:flex-start}
.deteccao-aviso{margin:0;font-size:11px;color:var(--text2)}
.emoji-marcacao{position:absolute;transform:translate(-50%,-50%);font-size:16px;pointer-events:none;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}

/* ── FILTRO DE PADRÕES (sidebar do gráfico de marcação) ── */
.marcacao-area{display:flex;gap:12px;align-items:stretch;min-width:0}
.marcacao-grafico{flex:1;min-width:0;position:relative}
.filtro-padroes{flex:0 0 200px;background:var(--s1);border:1px solid var(--border);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;align-self:stretch;min-height:0}
.filtro-padroes-titulo{background:none;border:0;padding:0 2px;font:inherit;font-size:13px;font-weight:700;color:var(--text);text-align:left;display:flex;align-items:center;gap:7px;cursor:default}
.filtro-padroes-contador{background:var(--accent);color:#fff;font-size:10px;font-weight:700;border-radius:999px;padding:1px 7px}
.filtro-padroes-lista{display:flex;flex-direction:column;gap:1px;overflow-y:auto;scrollbar-width:thin;min-height:0}
.filtro-padrao{display:flex;align-items:center;gap:7px;padding:4px;border-radius:6px;cursor:pointer;font-size:12px;color:var(--text2)}
.filtro-padrao:hover{background:var(--s2);color:var(--text)}
.filtro-padrao input{accent-color:var(--accent);cursor:pointer;margin:0;flex-shrink:0}
.filtro-padrao-icone{font-size:13px;line-height:1;flex-shrink:0}
.filtro-padrao-nome{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.filtro-quantos{font-size:10px;font-family:var(--font-m);color:var(--text3);background:var(--s2);border-radius:999px;padding:1px 6px;flex-shrink:0}
.filtro-padrao.em-breve{cursor:not-allowed;opacity:.55}
.filtro-padrao.em-breve:hover{background:none;color:var(--text2)}
.filtro-padrao.em-breve input{cursor:not-allowed}
.filtro-tag{font-size:10px;color:var(--text3);flex-shrink:0}
.filtro-secao{font-size:10px;text-transform:uppercase;letter-spacing:.4px;color:var(--text3);margin-top:4px}
.filtro-salvos{display:flex;flex-direction:column;gap:3px;overflow-y:auto;scrollbar-width:thin;max-height:190px}
.filtro-salvo{display:flex;align-items:center;gap:7px;padding:5px 4px;border-radius:6px;text-decoration:none;color:var(--text2);font-size:11px;transition:background .2s}
.filtro-salvo:hover{background:var(--s2);color:var(--text)}
/* fora do período carregado: continua clicável, mas não está no gráfico */
.filtro-salvo.fora{opacity:.45}
.filtro-salvo.fora .filtro-salvo-texto span::after{content:" · fora do período"}
/* fundo iluminado por 2s no que acabou de ser salvo */
.filtro-salvo.novo{animation:salvoAgora 2s ease-out}
@keyframes salvoAgora{from{background:rgba(61,126,255,.35)}to{background:transparent}}
.filtro-salvo-icone{font-size:13px;flex-shrink:0}
.filtro-salvo-texto{display:flex;flex-direction:column;min-width:0;flex:1}
.filtro-salvo-texto strong{font-size:11px;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.filtro-salvo-texto span{font-size:10px;color:var(--text3);font-family:var(--font-m)}
.filtro-salvo-resultado{font-size:9px;text-transform:uppercase;letter-spacing:.3px;flex-shrink:0;padding:1px 6px;border-radius:999px;border:1px solid var(--border)}
.filtro-salvo-resultado.sucesso{color:var(--up);border-color:var(--up)}
.filtro-salvo-resultado.falha{color:var(--down);border-color:var(--down)}
.filtro-salvo-resultado.indefinido{color:var(--text3)}

/* ── Cor e forma dos ícones de padrão ──────────────────────────────
   Emoji não aceita color: é glifo da fonte. A direção do padrão vira um
   brilho em volta — verde alta, vermelho baixa, amarelo "rompe pros dois
   lados". A cunha usa o mesmo 🚩 da flâmula, e ganha a borda pontilhada
   pra dar pra separar as duas de relance. O OCO Invertido é o mesmo ⛰️
   espelhado na vertical. */
.cor-alta{filter:drop-shadow(0 0 4px rgba(38,166,154,.95)) drop-shadow(0 1px 2px rgba(0,0,0,.7))}
.cor-baixa{filter:drop-shadow(0 0 4px rgba(239,83,80,.95)) drop-shadow(0 1px 2px rgba(0,0,0,.7))}
.cor-neutro{filter:drop-shadow(0 0 4px rgba(240,185,11,.9)) drop-shadow(0 1px 2px rgba(0,0,0,.7))}
/* Cor por DESFECHO, so na tela de marcacao: verde deu certo, vermelho
   falhou. Brilho mais forte que o da direcao (6px contra 4px) porque e a
   informacao que se procura ao revisar o acervo. Emoji nao aceita fill
   por CSS, e glifo da fonte — por isso a cor e o brilho em volta. */
.res-sucesso{filter:drop-shadow(0 0 6px rgba(38,166,154,1)) drop-shadow(0 1px 2px rgba(0,0,0,.7))}
.res-falha{filter:drop-shadow(0 0 6px rgba(239,83,80,1)) drop-shadow(0 1px 2px rgba(0,0,0,.7))}
.lampada.cunha,.filtro-padrao-icone.cunha,.filtro-salvo-icone.cunha,.emoji-marcacao.cunha{border-bottom:1.5px dotted currentColor;border-radius:0}
.filtro-padrao-icone.invertido,.filtro-salvo-icone.invertido{display:inline-block;transform:scaleY(-1)}
.lampada.invertido{transform:translate(-50%,-100%) scaleY(-1)}
.lampada.invertido:hover{transform:translate(-50%,-100%) scaleY(-1) scale(1.25)}
.emoji-marcacao.invertido{transform:translate(-50%,-50%) scaleY(-1)}
.admin-picker-faixa{font-size:9px;font-family:var(--font-m);color:var(--text3);margin-left:6px;letter-spacing:0}
.admin-picker-num{font-size:9px;font-family:var(--font-m);color:var(--text3);min-width:30px;flex-shrink:0}
.filtro-padroes-limpar{background:none;border:0;color:var(--accent);font:inherit;font-size:11px;cursor:pointer;padding:2px;text-align:left}
.filtro-padroes-limpar:hover{text-decoration:underline}

@media (max-width:900px){
  /* No celular o sidebar vira uma faixa acima do gráfico, recolhida: a
     lista inteira em pé comeria a tela. */
  .marcacao-area{flex-direction:column-reverse}
  .filtro-padroes{flex:1 1 auto;max-height:none}
  .filtro-padroes-titulo{cursor:pointer}
  .filtro-padroes-titulo::after{content:"▾";margin-left:auto;font-size:11px}
  .filtro-padroes:not(.aberto) .filtro-padroes-lista,
  .filtro-padroes:not(.aberto) .filtro-salvos,
  .filtro-padroes:not(.aberto) .filtro-secao,
  .filtro-padroes:not(.aberto) .filtro-padroes-limpar{display:none}
  .filtro-padroes.aberto .filtro-salvos{max-height:160px}
  .filtro-padroes.aberto .filtro-padroes-lista{max-height:260px}
}

/* Mesma razão da regra do appCss: campo com menos de 16px faz o Safari
   do iPhone ampliar a tela inteira ao ser tocado. Estas telas injetam o
   proprio CSS, entao a regra precisa existir aqui tambem. */
@media (max-width:768px){
  input,select,textarea{font-size:16px !important}
}
`;

export default function AdminShell({ children, tema }) {
  // `tema="fracasso"`: as telas de contraexemplo ficam vermelhas, pra
  // não restar dúvida de que o que se marca ali NÃO é o padrão.
  return (
    <div className={`admin-shell${tema === "fracasso" ? " tema-fracasso" : ""}`}>
      <style>{ADMIN_CSS}</style>
      {children}
    </div>
  );
}

// Navegação entre as páginas de padrões — cada padrão tem sua própria
// página/tabela/endpoint; isso só troca de tela, não mistura os dados.
//
// Virou menu lateral porque 19 padrões não cabem em aba: numa linha
// transbordavam, em duas ainda espremiam o cabeçalho. Agrupados por
// família, com só o grupo do padrão atual aberto, a lista inteira cabe
// de pé sem rolagem na maioria das telas.
//
// `aoTrocar(chave)`: a tela pode assumir o clique e trocar o padrão no
// lugar (devolvendo true), em vez de navegar e recarregar tudo. É o que
// mantém o gráfico no mesmo zoom quando se percebe que a bandeira de alta
// era, na verdade, de baixa.
// A barra lateral lembra se foi recolhida, entre telas e entre sessões:
// quem recolheu pra ganhar espaço não quer recolher de novo a cada troca
// de padrão. localStorage pode estourar (janela privada, dados
// bloqueados), e aí o padrão é "aberta" — barra sumida sem explicação
// seria pior que barra ocupando espaço.
const CHAVE_RECOLHIDA = "tradezen:admin-nav-recolhida";

function lerRecolhida() {
  try { return localStorage.getItem(CHAVE_RECOLHIDA) === "1"; } catch { return false; }
}

function gravarRecolhida(valor) {
  try { localStorage.setItem(CHAVE_RECOLHIDA, valor ? "1" : "0"); } catch { /* segue sem lembrar */ }
}

export function AdminPatternNav({ active, aoTrocar }) {
  const grupoAtual = grupoDoPadrao(active);
  const itemAtual = grupoAtual?.itens.find((i) => i.key === active);
  // Abre só o grupo do padrão atual: os outros ficam a um clique, e a
  // lista não nasce com 19 linhas abertas.
  const [abertos, setAbertos] = useState(() => new Set(grupoAtual ? [grupoAtual.id] : []));
  const [abertoNoCelular, setAbertoNoCelular] = useState(false);
  const [recolhida, setRecolhida] = useState(lerRecolhida);

  // A barra e o conteúdo são irmãos no DOM, então o padding do conteúdo
  // não consegue reagir à classe da barra. O atributo no <html> é o
  // caminho honesto: um lugar só, lido pelo CSS dos dois.
  useEffect(() => {
    const raiz = document.documentElement;
    if (recolhida) raiz.setAttribute("data-admin-nav", "recolhida");
    else raiz.removeAttribute("data-admin-nav");
    return () => raiz.removeAttribute("data-admin-nav");
  }, [recolhida]);

  function alternarRecolhida() {
    setRecolhida((v) => { gravarRecolhida(!v); return !v; });
  }

  // Recolhida, a lista vira UMA fileira de ícones, sem grupos: o título
  // do grupo é texto, e texto é justamente o que não cabe. A categoria
  // continua legível pela cor do ícone e pelo tooltip, que diz o grupo
  // junto do nome ("Continuação · Bandeira de Alta").
  const todosOsItens = GRUPOS_DE_PADRAO.filter((g) => !g.oculto).flatMap(
    (g) => g.itens.filter((l) => !l.oculto).map((l) => ({ ...l, grupo: g.nome })),
  );

  function alternarGrupo(id) {
    setAbertos((atuais) => {
      const novo = new Set(atuais);
      if (novo.has(id)) novo.delete(id); else novo.add(id);
      return novo;
    });
  }

  return (
    <nav className={`admin-nav-lateral${abertoNoCelular ? " aberto" : ""}${recolhida ? " recolhida" : ""}`}>
      {/* Hambúrguer: só no desktop. No celular a barra já colapsa sozinha
          no botão "Padrões" abaixo, e dois controles de abrir/fechar na
          mesma tela se contradizem. */}
      <button
        type="button"
        className="admin-nav-hamburguer"
        onClick={alternarRecolhida}
        aria-expanded={!recolhida}
        aria-label={recolhida ? "Expandir menu de padrões" : "Recolher menu de padrões"}
        title={recolhida ? "Expandir menu" : "Recolher menu"}
      >
        <span aria-hidden="true">{recolhida ? "»" : "☰"}</span>
      </button>

      {/* No celular a barra vira um botão no topo que abre a lista */}
      <button
        type="button"
        className="admin-nav-atual"
        onClick={() => setAbertoNoCelular((v) => !v)}
        aria-expanded={abertoNoCelular}
      >
        <span className="admin-nav-atual-rotulo">Padrões</span>
        <strong>{itemAtual?.label || "Escolher padrão"}</strong>
      </button>

      {recolhida ? (
        <div className="admin-nav-icones">
          {todosOsItens.map((l) => (
            <Link
              key={l.key}
              to={l.href}
              className={`admin-nav-so-icone${active === l.key ? " active" : ""}`}
              title={`${l.grupo} · ${l.label}`}
              aria-label={`${l.grupo} · ${l.label}`}
              onClick={(e) => { if (aoTrocar?.(l.key, l.href)) e.preventDefault(); }}
            >
              <span className={`admin-nav-icone ${classeDoPadrao(l.id)}`} aria-hidden="true">
                {iconeDoPadrao(l.id)}
              </span>
            </Link>
          ))}
        </div>
      ) : (
      <div className="admin-nav-grupos">
        {GRUPOS_DE_PADRAO.filter((g) => !g.oculto).map((grupo) => {
          const aberto = abertos.has(grupo.id);
          return (
            <div key={grupo.id} className="admin-nav-grupo">
              <button
                type="button"
                className={`admin-nav-grupo-titulo${aberto ? " aberto" : ""}${grupo.perigo ? " perigo" : ""}`}
                onClick={() => alternarGrupo(grupo.id)}
                aria-expanded={aberto}
              >
                <span aria-hidden="true">{grupo.emoji}</span>
                {grupo.nome}
                <span className="admin-nav-seta" aria-hidden="true">{aberto ? "▾" : "▸"}</span>
              </button>
              {aberto && (
                <div className="admin-nav-itens">
                  {grupo.itens.filter((l) => !l.oculto).map((l) => (
                    /* Link, e não <a>: trocar de padrão não recarrega o app
                       inteiro (o que refazia todas as chamadas e, com token
                       vencido, caía no pedido de email). */
                    <Link
                      key={l.key}
                      to={l.href}
                      className={active === l.key ? "active" : ""}
                      onClick={(e) => {
                        setAbertoNoCelular(false);
                        if (aoTrocar?.(l.key, l.href)) e.preventDefault();
                      }}
                    >
                      <span className={`admin-nav-icone ${classeDoPadrao(l.id)}`} aria-hidden="true">
                        {iconeDoPadrao(l.id)}
                      </span>
                      {l.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      )}

      {/* Fora dos grupos: não são padrões pra marcar. Ficam aqui porque
          esta barra é o único lugar presente em todas as telas do admin.
          Modelos de ML vem antes de Usuários por ser do mesmo ofício de
          quem marca — usuários é administração de conta. */}
      <div className="admin-nav-extra">
        <Link
          to="/admin/modelos"
          className={active === "modelos" ? "active" : ""}
          title="Modelos de ML"
        >
          <span aria-hidden="true">🧠</span>
          <span className="admin-nav-rotulo">Modelos de ML</span>
        </Link>
        <Link
          to="/admin/usuarios"
          className={active === "usuarios" ? "active" : ""}
          title="Usuários e planos"
        >
          <span aria-hidden="true">👤</span>
          {/* O rótulo num span pra poder sumir quando a barra está
              recolhida — texto solto não se esconde por CSS. */}
          <span className="admin-nav-rotulo">Usuários e planos</span>
        </Link>
      </div>
    </nav>
  );
}

// Avisos flutuantes (usados pelas validações da marcação de bandeira).
// `avisos`: array de { id, texto, tipo } — tipo "erro" (padrão) ou "ok".
export function AdminToast({ avisos = [], onFechar }) {
  if (!avisos.length) return null;
  return (
    <div className="admin-toast" role="alert" aria-live="assertive">
      {avisos.map((a) => (
        <div key={a.id} className={`admin-toast-item${a.tipo === "ok" ? " ok" : ""}`}>
          <span>{a.texto}</span>
          <button className="admin-toast-x" title="Fechar" onClick={() => onFechar?.(a.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}

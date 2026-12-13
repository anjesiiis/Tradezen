// Estilos globais do app (injetados pelo Dashboard via <style>). Chama
// "CSS" como antes; exportado com nome explícito porque `CSS` também é
// um global do navegador (window.CSS).
export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#06080F;
  --s1:#0D1117;
  --s2:#161B22;
  --card:#0D1117;
  --border:#21262D;
  --up:#00D68F;
  --down:#FF4560;
  --accent:#3D7EFF;
  --gold:#F5A623;
  --text:#E6EDF3;
  --text2:#5A7299;
  --text3:#8B949E;
  --pro:#3D7EFF;
  --font-h:'Bebas Neue',sans-serif;
  --font-b:'DM Sans',sans-serif;
  --font-m:'JetBrains Mono',monospace;
  --r:10px;
}
/* Tema claro — mesma paleta de marca, ajustada pra contraste em fundo branco
   (o dark theme foi calibrado pra quase-preto; alguns tons de acento ficam
   "lavados" em branco se não escurecerem um pouco). */
:root[data-theme="light"]{
  --bg:#F3F5F9;
  --s1:#FFFFFF;
  --s2:#EBEEF3;
  --card:#FFFFFF;
  --border:#DCE2EB;
  --up:#0CA678;
  --down:#E1354D;
  --accent:#2F6FEF;
  --gold:#B8720A;
  --text:#0F1720;
  --text2:#5B6B84;
  --text3:#7C8798;
  --pro:#2F6FEF;
}
html,body,#root{height:100%;width:100%;background:var(--bg);color:var(--text);font-family:var(--font-b);overflow:hidden;max-width:none!important}
/* ── ZOOM INDEVIDO NO CELULAR ─────────────────────────────────────
   "pan-x pan-y" deixa rolar e TIRA os dois gestos de zoom do navegador:
   a pinça de dois dedos e o toque duplo. É isto, e não o meta viewport,
   que resolve no iPhone — o Safari ignora user-scalable desde o iOS 10.
   O gráfico fica de fora (.chart-container abaixo): a pinça lá é a da
   Lightweight Charts, e ampliava a página em vez dos candles.
   "text-size-adjust" impede o iOS de reescalar texto sozinho ao girar
   a tela, que é de onde vinha o "layout deslocado" depois da rotação. */
html,body{touch-action:pan-x pan-y;-webkit-text-size-adjust:100%;text-size-adjust:100%}
/* O gráfico cuida dos próprios gestos — nenhum deles pode vazar pro
   navegador. Vale sempre, com ou sem ferramenta armada. */
.chart-container,.chart-container canvas,.achart canvas{touch-action:none}
/* No celular, campo com fonte menor que 16px faz o Safari AMPLIAR a tela
   ao focar — é o zoom que aparecia ao tocar na busca. 16px é o mínimo
   que não dispara isso; a aparência menor se resolve no padding, não na
   fonte. */
/* Seletor de timeframe. Estava em style inline, com 11px — e inline vence
   media query, então era o único campo que ainda fazia o iPhone ampliar a
   tela ao ser tocado. No celular vai pra 16px e perde padding, pra ocupar
   o mesmo espaço de antes. */
.pane-tf{background:var(--s2);color:var(--text);border:1px solid var(--border);
  border-radius:6px;padding:5px 8px;font-size:11px;font-weight:700;
  font-family:var(--font-m);cursor:pointer;outline:none}
/* O !important aqui é proposital e necessário: quase todo campo do app
   tem regra própria por classe (.search input, .admin-input, .cfg-input),
   e classe vence seletor de elemento mesmo dentro de media query. Sem
   ele a regra abaixo não pegava em campo nenhum — foi o que a medição
   mostrou. É o único lugar do CSS onde isto se justifica: o preço de não
   usar é o Safari ampliar a tela toda a cada toque num campo. */
@media (max-width:768px){
  input,select,textarea{font-size:16px !important}
  .pane-tf{padding:2px 4px}
}
#root{display:flex;flex-direction:column}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px}

/* NAV */
/* Tela de erro (ErrorBoundary). Vive no CSS do app porque o erro pode
   acontecer em qualquer rota — inclusive antes de a rota carregar o seu
   próprio estilo. */
.erro-tela{min-height:100vh;box-sizing:border-box;padding:28px 20px;background:var(--bg);color:var(--text);display:flex;flex-direction:column;align-items:flex-start;gap:12px}
.erro-logo{font-weight:800;letter-spacing:-.5px;font-size:20px}
.erro-logo span{color:var(--accent)}
.erro-tela h2{font-size:17px;margin:6px 0 0;font-weight:600}
.erro-tela p{font-size:13px;line-height:1.5;margin:0;color:var(--text2);max-width:520px}
.erro-detalhe{font-family:var(--font-m);font-size:11px;white-space:pre-wrap;word-break:break-word;background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:10px;margin:0;width:100%;max-width:520px;max-height:40vh;overflow:auto}
.erro-acoes{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
.erro-pedaco{box-sizing:border-box;width:100%;padding:16px;background:var(--s2);border:1px solid var(--border);border-radius:12px;display:flex;flex-direction:column;align-items:flex-start;gap:10px;color:var(--text)}
.erro-pedaco strong{font-size:14px;font-weight:600;line-height:1.4}
.erro-btn{font:inherit;font-size:14px;font-weight:600;background:var(--accent);color:#fff;border:1px solid var(--accent);border-radius:28px;padding:11px 26px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.erro-btn.secundario{background:transparent;color:var(--text2);border-color:var(--border)}
.nav{height:52px;display:flex;align-items:center;gap:20px;padding:0 28px;border-bottom:1px solid var(--border);background:var(--s1);flex-shrink:0;z-index:200;position:relative}
.logo{font-family:var(--font-h);font-size:22px;letter-spacing:3px;color:var(--text);cursor:pointer;user-select:none}
.notranslate{translate:no}
.logo span{color:var(--accent)}
/* SEARCH BAR */
.search{flex:1;max-width:440px;position:relative;display:flex;align-items:center;gap:8px;background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:8px 14px;transition:border-color .2s}
.search:focus-within{border-color:var(--accent)}
.search-ic{color:var(--text2);font-size:15px}
.search input{background:none;border:none;outline:none;color:var(--text);font-family:var(--font-m);font-size:12px;flex:1;min-width:0}
.search input::placeholder{color:var(--text2)}
.search-dd{position:absolute;top:calc(100% + 6px);left:0;right:0;background:var(--s1);border:1px solid var(--border);border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,.5);z-index:300;overflow:hidden;max-height:380px;overflow-y:auto}
.search-item{display:flex;align-items:center;justify-content:space-between;padding:9px 14px;cursor:pointer;border-bottom:1px solid var(--border);transition:background .12s}
.search-item:last-child{border-bottom:none}
.search-item.hi,.search-item:hover{background:var(--s2)}
.search-group-head{padding:8px 14px 4px;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;position:sticky;top:0;background:var(--s1);color:var(--text2)}
/* ── Busca rica: filtros, logo, selo da categoria ── */
.search-limpar{background:none;border:none;color:var(--text2);font-size:17px;line-height:1;cursor:pointer;padding:0 2px;flex-shrink:0}
.search-limpar:hover{color:var(--text)}
.search-filtros{display:flex;gap:6px;padding:10px 12px;overflow-x:auto;border-bottom:1px solid var(--border);scrollbar-width:none;position:sticky;top:0;background:var(--s1);z-index:1}
.search-filtros::-webkit-scrollbar{display:none}
.search-chip{padding:5px 13px;border-radius:999px;background:transparent;color:var(--text2);border:1px solid var(--border);font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.search-chip:hover{color:var(--text);background:var(--s2)}
.search-chip.ativo{background:var(--text);color:var(--s1);border-color:var(--text)}
.search-logo{display:flex;align-items:center;justify-content:center;flex-shrink:0}
/* o #root do app centraliza o texto; aqui a leitura é em coluna, à esquerda */
.search-texto{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;text-align:left}
.search-dd{text-align:left}
.search-ticker{font-size:14px;font-weight:700;color:var(--text);font-family:var(--font-m)}
.search-nome{font-size:11.5px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.search-meta{display:flex;align-items:center;gap:8px;flex-shrink:0}
.search-selo{font-size:9px;font-weight:700;padding:3px 7px;border-radius:4px;letter-spacing:.04em;text-transform:uppercase}
.selo-acoes_br{background:rgba(0,214,143,.15);color:#00D68F}
.selo-acoes_eua{background:rgba(61,126,255,.15);color:#3D7EFF}
.selo-cripto{background:rgba(247,147,26,.15);color:#F7931A}
.selo-forex{background:rgba(61,126,255,.15);color:#3D7EFF}
.selo-commodities{background:rgba(245,166,35,.15);color:#F5A623}
.selo-indices{background:rgba(139,148,158,.15);color:#8B949E}
.search-mercado{font-size:10px;color:var(--text3);font-weight:700;font-family:var(--font-m)}
.search-vazio{padding:22px 16px;text-align:center;font-size:12.5px;color:var(--text2)}
/* Aviso de que a lista foi cortada. Cinza e pequeno: e informacao de
   rodape, nao erro — o resultado certo pode estar logo acima. */
.search-sobrando{padding:9px 14px;font-size:11px;line-height:1.5;color:var(--texto-secundario);border-top:1px solid var(--borda);background:rgba(255,255,255,.02)}
.search-sobrando strong{color:var(--texto-primario)}
.search-item{gap:11px}
@media (max-width:640px){
  .search-dd{max-height:70vh}
  .search-nome{max-width:40vw}
  .search-mercado{display:none}
}
.sbox{flex:1;max-width:440px;position:relative}
/* ── TROCA DE ATIVO DO GRAFICO (o 🔍 do cabecalho do painel) ──
   Usa o MESMO SearchBar da home, com categorias e mais volateis. Antes
   aqui vivia uma busca propria, plana, sem categoria: duas buscas
   diferentes pro mesmo trabalho, e a pior delas no lugar onde mais se
   troca de ativo.
   A caixa nao tem fundo nem borda de proposito: o .search e o .search-dd
   do proprio SearchBar ja trazem os seus, e empilhar os dois deixava uma
   moldura dentro da outra.
   No celular NAO viramos folha de baixo: o .search-dd abre PARA BAIXO,
   ancorado no campo, e colar a caixa no rodape jogaria a lista inteira
   fora da tela. Topo, com a lista em 70vh (ver o media query do
   .search-dd acima), e o certo pra este componente. */
.troca-ativo-fundo{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.5);display:flex;align-items:flex-start;justify-content:center;padding:100px 12px 12px}
.troca-ativo-caixa{position:relative;width:min(440px,100%)}
/* ── LISTA DE ATIVOS DA HOME (entrou no lugar do card do IBOV) ── */
/* A BARRA ESCURA VAZIA DEPOIS DA ULTIMA LINHA — o que era e por que sumiu.
   Nao havia elemento fantasma, footer vazio nem skeleton esquecido: o
   componente nao renderiza nada depois do tbody. Eram DUAS coisas somadas.

   1) O .home-principal usa align-items:stretch, entao este card e esticado
      ate a altura do card do globo, ao lado. Com oito linhas na aba
      Popular, o que a tabela nao ocupa fica sobrando dentro do card.

   2) E esse sobrando era PINTADO: .home-principal>.card desenha uma
      textura de pontinhos (radial-gradient de 24px) criada pros cards que
      "ficam mais vazios" — o do globo e o do grafico antigo. Numa tabela
      densa ela nao ajuda, e no espaco vago virava justamente a faixa
      escura com cara de footer.

   Tirar a textura resolve o que se via: o vago passa a ter exatamente a
   cor das linhas, e a tabela termina onde a ultima linha termina.
   A altura do card continua casando com a do globo, que era o pedido. */
.home-principal>.card.lpop{background-image:none}
.lpop{padding:0;display:flex;flex-direction:column;overflow:hidden}
.lpop-abas{display:flex;gap:2px;padding:12px 14px 0;overflow-x:auto;scrollbar-width:none;flex-shrink:0}
.lpop-abas::-webkit-scrollbar{display:none}
.lpop-aba{background:none;border:none;border-bottom:2px solid transparent;color:var(--text2);font:inherit;font-size:12.5px;font-weight:600;padding:8px 12px 10px;cursor:pointer;white-space:nowrap;transition:color .15s,border-color .15s}
.lpop-aba:hover{color:var(--text)}
.lpop-aba.ativa{color:var(--accent);border-bottom-color:var(--accent)}
.lpop-rolagem{flex:1;overflow-y:auto;min-height:0;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.15) transparent}
/* Barra de rolagem no tema escuro. A do sistema aparecia clara por cima
   do card e cortava a borda direita da tabela. */
.lpop-rolagem::-webkit-scrollbar{width:8px}
.lpop-rolagem::-webkit-scrollbar-track{background:transparent}
.lpop-rolagem::-webkit-scrollbar-thumb{background:rgba(255,255,255,.15);border-radius:4px}
.lpop-rolagem::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.26)}
:root[data-theme="light"] .lpop-rolagem{scrollbar-color:rgba(0,0,0,.18) transparent}
:root[data-theme="light"] .lpop-rolagem::-webkit-scrollbar-thumb{background:rgba(0,0,0,.18)}
/* Cabeçalho clicável. O <th> continua sendo th (semântica da tabela) e o
   botão por dentro é o que recebe o clique e o foco do teclado. */
.lpop-th-ord{padding:0}
.lpop-th-botao{width:100%;background:none;border:none;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;text-align:inherit;padding:10px 12px;cursor:pointer;display:flex;align-items:center;gap:4px}
.lpop-num.lpop-th-ord .lpop-th-botao{justify-content:flex-end}
.lpop-th-botao:hover{color:var(--text)}
.lpop-th-ord.ativa .lpop-th-botao{color:var(--accent)}
.lpop-seta{font-size:8px;line-height:1}
.lpop-tabela{width:100%;border-collapse:collapse;text-align:left}
.lpop-tabela th{position:sticky;top:0;z-index:1;background:var(--card);font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--text3);padding:10px 12px;border-bottom:1px solid var(--border);white-space:nowrap}
.lpop-tabela td{padding:9px 12px;border-bottom:1px solid var(--border);font-size:13px;color:var(--text)}
.lpop-tabela tr:last-child td{border-bottom:none}
.lpop-num{text-align:right;font-family:var(--font-m);font-variant-numeric:tabular-nums}
.lpop-linha{cursor:pointer;transition:background .12s}
.lpop-linha:hover{background:var(--s2)}
.lpop-nome{display:flex;align-items:center;gap:9px;min-width:0}
.lpop-simbolo{font-weight:700;font-family:var(--font-m);font-size:12.5px}
.lpop-subjacente{color:var(--text2);font-size:12px;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lpop-ultimo{font-weight:700}
.lpop-vol{color:var(--text2);font-size:11.5px}
.lpop-vazio{text-align:center;color:var(--text2);font-size:12.5px;padding:28px 12px}
/* No celular sobram Nome, Ultimo e Var. % — as outras quatro colunas
   sairiam espremidas e ilegiveis numa tela de 375px. */
@media (max-width:767px){
  .lpop-esconde{display:none}
  .lpop-tabela td,.lpop-tabela th{padding:10px 10px}
}
/* De onde vem o preco, e se ele atrasa. Pequeno e cinza: e rodape de
   informacao, nao alerta — mas tem que estar visivel ao lado do numero,
   que e onde a duvida nasce ao comparar com outra plataforma. */
.afonte{font-size:9.5px;font-weight:700;letter-spacing:.03em;color:var(--text3);white-space:nowrap;padding:2px 6px;border-radius:4px;background:rgba(255,255,255,.04);cursor:help}
.afonte.aovivo{color:var(--verde,#26a69a);background:rgba(38,166,154,.12)}
@media (max-width:640px){
  /* No celular o cabecalho e estreito e o preco e a variacao vem primeiro:
     a procedencia fica no title, acessivel no toque longo. */
  .afonte{display:none}
}
@media (max-width:640px){
  .troca-ativo-fundo{padding:64px 10px 10px}
}
.sw{display:flex;align-items:center;gap:8px;background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:7px 14px;transition:border-color .2s}
.sw:focus-within{border-color:var(--accent)}
.sw input{background:none;border:none;outline:none;color:var(--text);font-family:var(--font-m);font-size:12px;flex:1;min-width:0}
.sw input::placeholder{color:var(--text2)}
.sc{background:none;border:none;color:var(--text2);cursor:pointer;font-size:13px;padding:0 2px}
.sdrop{position:absolute;top:calc(100% + 8px);left:0;right:0;background:var(--s1);border:1px solid var(--border);border-radius:10px;box-shadow:0 16px 48px rgba(0,0,0,.8);z-index:500;max-height:380px;overflow-y:auto}
.sst{font-size:9px;font-weight:700;letter-spacing:2px;color:var(--text2);text-transform:uppercase;padding:10px 14px 6px;background:var(--s2);border-bottom:1px solid var(--border);position:sticky;top:0}
.si{display:flex;align-items:center;gap:12px;padding:10px 14px;cursor:pointer;transition:background .15s;border-bottom:1px solid var(--border)}
.si:hover,.si.hl{background:rgba(61,126,255,.08)}
.sic{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}
.sinf{flex:1;min-width:0}
.sitk{font-family:var(--font-m);font-size:12px;color:var(--text);font-weight:600}
.sinm{font-size:10px;color:var(--text2);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sempty{padding:24px;text-align:center;font-size:12px;color:var(--text2)}
.nav-r{display:flex;align-items:center;gap:10px;margin-left:auto;flex-shrink:0}
/* O nome pode ser truncado; o botão, não. Numa janela estreita quem cede
   espaço é o texto (ellipsis), nunca o acesso à conta. */
.btn-conta{display:flex;align-items:center;gap:6px;max-width:140px}
/* ── Menu da conta ── */
.conta-menu{min-width:232px;padding:6px}
.conta-menu-topo{display:flex;align-items:center;gap:10px;padding:8px 8px 10px;border-bottom:1px solid var(--border);margin-bottom:4px}
.conta-menu-avatar{width:36px;height:36px;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0}
.conta-menu-quem{display:flex;flex-direction:column;min-width:0;text-align:left}
.conta-menu-quem strong{font-size:13px;color:var(--text)}
.conta-menu-quem span{font-size:11px;color:var(--text3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.conta-menu-icone{width:18px;text-align:center;flex-shrink:0}
.conta-menu-risco{height:1px;background:var(--border);margin:4px 0}

/* ── Página de configurações ── */
.cfg{min-height:100vh;background:var(--bg);color:var(--text);text-align:left}
/* O index.css tem h1,h2{color:var(--text-h)}, e regra de ELEMENTO vence
   herança: sem isto os títulos desta tela saem na cor do tema do app e,
   no claro, ficam quase pretos sobre o fundo escuro. */
.cfg h1,.cfg h2{color:var(--text)}
.cfg-topo{display:flex;align-items:center;gap:12px;padding:20px 24px;border-bottom:1px solid var(--border)}
.cfg-topo h1{font-size:24px;font-weight:700;margin:0;letter-spacing:-.02em}
.cfg-voltar{background:var(--card);border:1px solid var(--border);color:var(--text2);border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:15px}
.cfg-corpo{display:flex;gap:32px;max-width:1100px;margin:0 auto;padding:32px 24px}
.cfg-abas{display:flex;flex-direction:column;gap:2px;width:240px;flex-shrink:0}
.cfg-aba{display:flex;align-items:center;gap:9px;padding:10px 12px;border-radius:8px;background:none;border:none;color:var(--text2);font:inherit;font-size:13px;cursor:pointer;text-align:left}
.cfg-aba:hover{background:var(--s2);color:var(--text)}
.cfg-aba.ativa{background:var(--s2);color:var(--text);box-shadow:inset 2px 0 0 var(--accent)}
.cfg-conteudo{flex:1;min-width:0}
.cfg-form{display:flex;flex-direction:column;gap:18px}
.cfg-bloco{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:28px;display:flex;flex-direction:column;gap:18px}
.cfg-bloco h2{font-size:16px;font-weight:600;margin:0}
.cfg-avatar-linha{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.cfg-avatar{border-radius:50%;background:var(--s2);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}
.cfg-avatar img{width:100%;height:100%;object-fit:cover}
.cfg-avatar-iniciais{font-weight:700;color:var(--accent)}
.cfg-avatar-acoes{display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.cfg-emojis{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:6px}
.cfg-emoji{font-size:22px;background:var(--s2);border:1px solid var(--border);border-radius:10px;padding:8px 0;cursor:pointer;transition:border-color .15s,background .15s}
.cfg-emoji:hover{border-color:var(--accent)}
.cfg-emoji.ativo{border-color:var(--accent);background:rgba(61,126,255,.12)}
.cfg-campo{display:flex;flex-direction:column;gap:6px;max-width:460px}
.cfg-campo>span{font-size:12px;font-weight:600;color:var(--text2)}
.cfg-campo>span i{font-style:normal;font-weight:400;color:var(--text3)}
.cfg-campo small{font-size:11.5px;color:var(--text3)}
.cfg-campo-linha{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.cfg-contador{font-size:11.5px;color:var(--text3);flex-shrink:0;font-family:var(--font-m)}
.cfg-input{background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:11px 13px;color:var(--text);font:inherit;font-size:14px;outline:none;width:100%;max-width:420px}
.cfg-input:focus{border-color:var(--accent)}
.cfg-input:disabled{color:var(--text3);cursor:not-allowed}
.cfg-btn{background:var(--accent);color:#fff;border:none;border-radius:8px;padding:11px 24px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
/* Consentimento e exclusao de conta (LGPD). A zona de perigo e vermelha e
   fica separada por uma borda: e a unica acao da tela sem volta. */
.cfg-check{display:flex;align-items:flex-start;gap:10px;font:400 14px/1.45 var(--font-b);color:var(--text);cursor:pointer}
.cfg-check input{margin:2px 0 0;width:17px;height:17px;flex-shrink:0;accent-color:var(--accent)}
.cfg-perigo{margin-top:30px;padding-top:20px;border-top:1px solid rgba(255,69,96,.3)}
.cfg-perigo h3{color:var(--down);font:600 15px var(--font-b);margin:0 0 6px}
.cfg-btn-perigo{background:transparent;color:var(--down);border:1px solid rgba(255,69,96,.45);border-radius:8px;padding:11px 24px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;min-height:44px}
.cfg-btn-perigo:disabled{opacity:.45;cursor:not-allowed}
.cfg-btn-cancelar{background:transparent;color:var(--text3);border:1px solid var(--border);border-radius:8px;padding:11px 20px;font:inherit;font-size:14px;cursor:pointer;min-height:44px}
.cfg-perigo-caixa{margin-top:12px;padding:14px;background:rgba(255,69,96,.06);border:1px solid rgba(255,69,96,.3);border-radius:var(--r);display:flex;flex-direction:column;gap:10px}
.cfg-perigo-caixa p{margin:0;font:400 13px/1.5 var(--font-b);color:var(--text)}
.cfg-perigo-acoes{display:flex;gap:10px;flex-wrap:wrap}
.cfg-btn:disabled{opacity:.45;cursor:not-allowed}
.cfg-btn-secundario{background:transparent;color:var(--text);border:1px solid var(--border);border-radius:8px;padding:9px 16px;font:inherit;font-size:13px;cursor:pointer}
.cfg-btn-secundario:hover{border-color:var(--accent)}
.cfg-btn-texto{background:none;border:none;color:var(--text2);font:inherit;font-size:12px;cursor:pointer;padding:0;text-decoration:underline}
/* A linha de cima separa preencher de confirmar: sem ela o botão fica
   solto no meio dos campos, como se fosse mais um deles. */
.cfg-rodape{display:flex;align-items:center;justify-content:flex-end;gap:12px;flex-wrap:wrap;padding-top:20px;border-top:1px solid var(--border)}
.cfg-ok{font-size:13px;color:var(--up);font-weight:600}
.cfg-dica{font-size:12px;color:var(--text3);margin:0}
.cfg-erro{color:var(--down)}
.cfg-erro-caixa{font-size:13px;color:var(--down);background:rgba(255,69,96,.08);border:1px solid rgba(255,69,96,.25);border-radius:8px;padding:11px 14px;margin:0}
.cfg-aviso{font-size:13px;color:var(--text2)}
.cfg-lista{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--text2)}
@media (max-width:767px){
  /* as abas viram fileira que rola de lado — mesma lista, nada escondido */
  .cfg-corpo{flex-direction:column;gap:16px;padding:16px}
  .cfg-abas{flex-direction:row;width:auto;overflow-x:auto;gap:6px;scrollbar-width:none}
  .cfg-abas::-webkit-scrollbar{display:none}
  .cfg-aba{white-space:nowrap;border:1px solid var(--border)}
  .cfg-aba.ativa{box-shadow:none;border-color:var(--accent)}
}
.btn-conta-nome{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.conta-wrap{flex-shrink:0}
.btn-in{background:none;border:1px solid var(--border);color:var(--text3);font-size:12px;padding:6px 16px;border-radius:7px;cursor:pointer;transition:all .2s;font-family:var(--font-b)}
.btn-in:hover{border-color:var(--accent);color:var(--text)}
.btn-pr{background:#3D7EFF;border:none;color:#fff;font-weight:700;font-size:12px;padding:6px 18px;border-radius:7px;cursor:pointer;font-family:var(--font-b)}

/* HOME */
.home{height:calc(100vh - 52px);overflow-y:auto;padding:24px 40px 48px;display:flex;flex-direction:column;gap:24px;width:100%;max-width:none}
@media (min-width:1600px){.home{padding:24px 60px 48px}}
@media (min-width:2000px){.home{padding:24px 80px 48px}}
.sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.st{font-size:13px;font-weight:600;color:var(--text)}
.sl{font-size:11px;color:var(--accent);cursor:pointer}
.sl:hover{text-decoration:underline}
.card{background:var(--card);border:1px solid var(--border);border-radius:var(--r);overflow:hidden}

/* ESTUDO DE MERCADO */
.mc{padding:20px 24px 0;position:relative;z-index:2}
.mc-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:0;gap:16px}
.mc-label{font-size:10px;font-weight:600;letter-spacing:1px;color:var(--text2);text-transform:uppercase;margin-bottom:6px;display:block}
.mc-price{font-size:32px;font-weight:700;color:var(--text);font-family:var(--font-m);letter-spacing:-1px;line-height:1}
.mc-cur{font-size:13px;color:var(--text2);margin-left:8px;font-weight:400}
.mc-chg{font-size:12px;padding:3px 10px;border-radius:6px;margin-top:8px;display:inline-block;font-weight:600}
.mc-tabs{display:flex;gap:6px;flex-shrink:0}
.mc-tab{background:none;border:1px solid var(--border);color:var(--text2);font-size:11px;font-family:var(--font-m);padding:4px 12px;border-radius:6px;cursor:pointer;transition:all .2s}
.mc-tab.active{background:var(--accent);border-color:var(--accent);color:#fff}
.mc-chart{height:380px;position:relative;width:100%}
@media (min-width:1600px){.mc-chart{height:460px}}

/* ASSET GRID — 6 colunas preenchendo toda a largura disponível */
.agrid{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;width:100%}

/* TOOLBAR ANALYSIS — novos elementos */
.abtn{background:var(--s2);border:1px solid var(--border);color:var(--text);font-size:11px;font-family:var(--font-m);padding:6px 12px;border-radius:6px;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:4px;position:relative;white-space:nowrap}
.abtn:hover{background:var(--s1);border-color:var(--accent)}
.badge{background:var(--accent);color:#fff;font-size:9px;padding:1px 5px;border-radius:8px;margin-left:4px;font-weight:700}
.dropdown{position:absolute;top:calc(100% + 6px);left:0;background:var(--s1);border:1px solid var(--border);border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,.5);z-index:50;overflow:hidden}
.dd-item{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;cursor:pointer;font-size:11px;color:var(--text);border-bottom:1px solid var(--border);gap:8px;transition:background .15s}
.dd-item:hover{background:var(--s2)}
.dd-item:last-child{border-bottom:none}

.ac{background:var(--s2);border:1px solid var(--border);border-radius:var(--r);padding:14px;cursor:pointer;transition:all .2s;overflow:hidden}
.ac:hover{border-color:rgba(61,126,255,.4);transform:translateY(-1px);box-shadow:0 4px 20px rgba(0,0,0,.3)}
.ac-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.ac-ic{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}
.ac-chg{font-size:10px;padding:2px 7px;border-radius:5px;font-weight:700}
.ac-fav{background:none;border:none;color:var(--text3);font-size:15px;line-height:1;cursor:pointer;padding:0;transition:color .15s,transform .15s}
.ac-fav:hover{transform:scale(1.15);color:var(--gold)}
.ac-fav.on{color:var(--gold)}
.ac-tk{font-family:var(--font-h);font-size:17px;letter-spacing:1px;color:var(--text);line-height:1;margin-bottom:3px}
.ac-nm{font-size:9px;color:var(--text2);margin-bottom:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ac-pr{font-family:var(--font-m);font-size:12px;color:var(--text);font-weight:600}
.ac-mini{height:44px;position:relative;margin-top:8px}
.bup{background:rgba(0,214,143,.12);color:var(--up)}
.bdn{background:rgba(255,69,96,.12);color:var(--down)}
.up{color:var(--up)}.dn{color:var(--down)}

/* TICKER */
.tbar{position:fixed;bottom:0;left:0;right:0;height:26px;background:var(--s1);border-top:1px solid var(--border);display:flex;align-items:center;overflow:hidden;z-index:100}
.tscroll{display:flex;align-items:center;animation:scl 60s linear infinite;white-space:nowrap}
@keyframes scl{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.ti{display:flex;align-items:center;gap:6px;padding:0 18px;border-right:1px solid var(--border);height:26px;font-size:10px;font-family:var(--font-m)}
.tn{color:var(--text3)}

/* ANALYSIS */
/* min-width aqui era 960px e virava um chão: numa janela de 900px a mesa
   continuava com 960 e o que não cabia ia pra fora da tela, atrás do
   overflow:hidden do .analysis-row — o usuário via área vazia no lugar do
   gráfico. Agora a mesa acompanha a janela, e quem rola quando fica
   apertado é a toolbar (.atb), não o gráfico. */
.analysis{display:flex;flex-direction:column;height:calc(100vh - 52px);min-width:0;position:relative}
/* Multitelas: até 2 telas → linha única, cada .analysis vira metade da
   largura (min-width bem menor, senão 2×960px nunca cabe numa tela comum).
   3-4 telas → classe "grid4", grade 2×2 (4×480px numa linha só não cabe em
   tela nenhuma). */
.analysis-row{display:flex;height:calc(100vh - 52px);overflow:hidden}
/* Mesma história com 2 mesas: 480px cada dava 960 fixos, e abaixo disso a
   segunda saía da tela inteira. flex:1 já divide o espaço em partes
   iguais — o chão só servia pra estourar. */
.analysis-row .analysis{flex:1;min-width:0;height:100%}
.analysis-row .analysis:not(:last-child){border-right:1px solid var(--border)}
/* GRADE ADAPTATIVA. O numero de colunas vem do JS (--mesas-col, de
   colunasDaGrade): 4 mesas em 2x2, 6 em 3x2, 9 em 3x3, 12 em 4x3.
   Antes isso era a classe grid4, fixa em 2 colunas e 2 LINHAS declaradas — com 5
   mesas a terceira linha nao tinha altura e as de baixo eram espremidas
   ate o grafico virar um risco. Era o teto real do layout. */
.analysis-row.grade{display:grid;grid-template-columns:repeat(var(--mesas-col,2),minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}
.analysis-row.grade .analysis{min-width:0;min-height:0}
/* Bordas por grade: o nth-child(even) de antes so servia pra 2 colunas. A
   borda agora e o contorno de cada mesa, sem depender do numero de colunas. */
.analysis-row.grade .analysis{border-right:1px solid var(--border);border-bottom:1px solid var(--border)}

/* Acima de 6 mesas a altura da janela nao da conta: 12 gráficos de 1fr
   numa tela de 900px dariam 280px cada, e com a toolbar sobra quase nada
   de vela. Entao cada mesa ganha um chao de 260px e a grade rola. */
.analysis-row.grade.muitas{grid-auto-rows:minmax(260px,1fr);overflow-y:auto;overflow-x:hidden}
.atb{height:44px;display:flex;align-items:center;gap:10px;padding:0 20px;border-bottom:1px solid var(--border);background:var(--s1);flex-shrink:0;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;position:relative;z-index:20}
/* OS BOTOES DA DIREITA NAO PODEM ROLAR PRA FORA.
   A barra da mesa rola na horizontal (ela tem muita coisa: ticker,
   tempos, indicadores, regua, desfazer). Com 5+ mesas cada uma fica
   estreita, e o grupo da direita — o "+" de somar mesa e o "X" de fechar
   — simplesmente saia da area visivel. O usuario ficava sem conseguir
   adicionar nem fechar nada, sem nenhum sinal de que os botoes existiam.
   Grudados na direita, eles ficam sempre a um clique. */
.atb-acoes{position:sticky;right:0;z-index:2;background:var(--s1);padding-left:6px;box-shadow:-8px 0 8px -6px rgba(0,0,0,.55)}

/* Mesa sem dado: diz o motivo e oferece saida. Centralizado na area do
   grafico, discreto — nao e erro de sistema, e quase sempre excesso de
   pedidos ou periodo sem pregao. */
/* "Nada marcado neste tempo, mas tem em outro" — com atalho pra ir.
   Discreto e no rodape do grafico: e informacao, nao erro. */
.graf-outro-tempo{position:absolute;left:10px;bottom:10px;z-index:6;display:flex;align-items:center;gap:7px;flex-wrap:wrap;max-width:calc(100% - 20px);padding:6px 11px;border:1px solid var(--borda);border-radius:999px;background:rgba(19,23,34,.92);font-size:11px;color:var(--texto-secundario)}
.graf-outro-tempo strong{color:var(--texto-primario)}
.graf-outro-tempo button{background:none;border:1px solid var(--azul-primario);color:var(--azul-claro);border-radius:999px;padding:2px 9px;font:inherit;font-size:11px;font-weight:600;cursor:pointer}
.graf-outro-tempo button:hover{background:rgba(41,98,255,.16)}
.graf-sem-dado{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center}
.graf-sem-dado-icone{font-size:26px;opacity:.5}
.graf-sem-dado p{margin:0;max-width:34ch;font-size:12px;line-height:1.5;color:var(--text2)}
.graf-sem-dado button{background:none;border:1px solid var(--border);color:var(--text2);border-radius:8px;padding:6px 14px;font:inherit;font-size:12px;cursor:pointer}
.graf-sem-dado button:hover{color:var(--text);border-color:var(--text3)}
/* A barra de rolagem some de vista mas a rolagem continua: numa toolbar de
   44px de altura ela comeria metade do espaço dos botões. */
.atb::-webkit-scrollbar{display:none}
.bbtn{background:none;border:none;color:var(--text2);cursor:pointer;font-size:18px;padding:2px 8px 2px 0;line-height:1}
.bbtn:hover{color:var(--text)}
.atick{font-family:var(--font-h);font-size:21px;letter-spacing:2px;color:var(--text);flex-shrink:0;cursor:pointer;user-select:none}
.atick:hover{color:var(--accent)}
.pane-btn{margin-left:8px;background:var(--card);border:1px solid var(--border);color:var(--text2);cursor:pointer;width:28px;height:28px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0;transition:all .15s}
.pane-btn:hover{background:var(--accent);color:#fff;border-color:var(--accent)}
.pane-btn.danger:hover{background:var(--down);border-color:var(--down)}
/* Aceso = ligado: régua armada, desenhos escondidos, desenhos travados.
   Mesma leitura do ícone aceso na barra de ferramentas. */
.pane-btn.ativo{border-color:var(--accent);color:var(--accent)}
.apr{font-family:var(--font-m);font-size:14px;color:var(--text);flex-shrink:0}
.achg{font-size:11px;padding:2px 8px;border-radius:5px;flex-shrink:0;font-weight:700}
.sep{width:1px;height:20px;background:var(--border);margin:0 6px;flex-shrink:0}

.abody{display:flex;flex:1;overflow:hidden}
/* ── Barra de ferramentas do gráfico (coluna da esquerda) ───────
   Coluna do corpo, e não posicionada de forma fixa: com multitelas cada
   gráfico tem a sua, e uma barra fixa cobriria as outras. */
.chart-carregando-mais{position:absolute;top:8px;left:8px;z-index:20;background:var(--s2);border:1px solid var(--border);border-radius:6px;padding:4px 10px;font-size:11px;color:var(--text2);pointer-events:none}
/* Aviso de conteúdo premium: fica no canto, não cobre o gráfico. O free
   continua com candles, indicadores e desenhos — só as lâmpadas dos
   padrões marcados é que não vêm. */
/* O icone escala por clamp, entao nao ha um tamanho novo por breakpoint.
   O botao e 40px FIXO e quadrado: a barra tem 44px de largura no celular,
   logo nao cabe um alvo de 44, e um clamp que nunca varia seria enfeite. */
/* ── Popup do limite de telas (PopupLimiteTelas) ──
   Cores dos tokens do projeto, nao hex solto: o popup tem que virar junto
   no tema claro, e um #0f1424 cravado aqui ficaria escuro num fundo
   branco. */
.plt-fundo{position:fixed;inset:0;background:rgba(0,0,0,.62);backdrop-filter:blur(5px);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;animation:pltEntra .18s ease-out}
/* padding-bottom com a safe area: no iPhone o "Agora nao" caia atras da
   barra de gestos, e o popup e alto o bastante pra encostar lah. */
.plt-caixa{width:min(400px,100%);max-height:calc(100vh - 40px);overflow-y:auto;background:var(--card);border:1px solid var(--border);border-radius:16px;padding:26px 22px calc(18px + env(safe-area-inset-bottom,0px));position:relative;box-shadow:0 20px 60px rgba(0,0,0,.5);animation:pltSobe .22s cubic-bezier(.32,.72,0,1)}
.plt-caixa:focus{outline:none}
.plt-x{position:absolute;top:12px;right:12px;width:32px;height:32px;min-width:32px;min-height:32px;border-radius:50%;background:var(--s2);border:0;color:var(--text2);cursor:pointer;font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center}
.plt-x:hover{color:var(--text)}
.plt-etiqueta{display:inline-block;background:var(--accent);color:#fff;font-size:10px;font-weight:800;padding:4px 10px;border-radius:10px;letter-spacing:1px;margin-bottom:10px}
.plt-titulo{font-size:18px;font-weight:600;color:var(--text);margin:0 0 8px;padding-right:34px;text-wrap:balance}
.plt-frase{color:var(--text2);font-size:13px;line-height:1.5;margin:0 0 16px}
.plt-ganhos{list-style:none;padding:0;margin:0 0 18px}
.plt-ganhos li{color:var(--text);font-size:13px;line-height:1.45;padding:8px 0 8px 22px;border-bottom:1px solid var(--border);position:relative}
.plt-ganhos li:last-child{border-bottom:none}
/* o check e conteudo decorativo: entra pelo ::before pra o leitor de tela
   ler o beneficio e nao "marca de selecao" antes de cada linha */
.plt-ganhos li::before{content:"✓";position:absolute;left:0;color:var(--up);font-weight:700}
.plt-preco{text-align:center;margin:0 0 16px;color:var(--text);font-variant-numeric:tabular-nums}
.plt-preco strong{font-size:28px;font-weight:700}
.plt-preco span{font-size:12px;color:var(--text2);margin-left:2px}
.plt-botoes{display:flex;flex-direction:column;gap:8px}
.plt-principal,.plt-secundario{display:block;text-align:center;text-decoration:none;border-radius:10px;font-size:14px;padding:13px 18px}
.plt-principal{background:var(--accent);color:#fff;font-weight:600}
.plt-secundario{background:transparent;color:var(--text);border:1px solid var(--border);font-size:13px;padding:12px 18px}
.plt-depois{background:transparent;color:var(--text2);border:0;padding:10px;font-size:12px;cursor:pointer;min-height:36px}
.plt-rodape{text-align:center;color:var(--text2);font-size:10px;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--border)}
@keyframes pltEntra{from{opacity:0}to{opacity:1}}
@keyframes pltSobe{from{transform:translateY(18px);opacity:0}to{transform:translateY(0);opacity:1}}
/* Quem pediu menos movimento no sistema nao leva o cartao subindo. */
@media (prefers-reduced-motion:reduce){.plt-fundo,.plt-caixa{animation:none}}

/* Contador de telas, ao lado do "+" */
.ct-aviso-teto{margin:0 0 8px;padding:8px 12px;background:var(--s2);border:1px solid var(--border);border-radius:8px;color:var(--text2);font-size:12px;text-align:center}
.ct-telas{display:inline-flex;align-items:center;gap:2px;font-size:11px;color:var(--text2);font-variant-numeric:tabular-nums;padding:0 4px;white-space:nowrap}
.ct-telas.no-teto{color:var(--accent)}
/* No teto o "+" continua CLICAVEL de proposito: ele abre o convite. Um
   botao desabilitado nao conta por que parou de funcionar. */
.mesa-tab-add.no-teto{opacity:.55}

.chart-toolbar{--tool-btn:40px;--tool-icone:clamp(20px,5.4vw,22px);width:52px;flex-shrink:0;background:var(--s1);border-right:1px solid var(--border);display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px 0;overflow-y:auto;scrollbar-width:none}
.chart-toolbar::-webkit-scrollbar{display:none}
.chart-toolbar-grupo{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%}
.chart-toolbar-grupo:not(:last-child){padding-bottom:12px;border-bottom:1px solid var(--border)}
/* A cor era --text2 (#5A7299 sobre #0D1117): 3,9:1, que passa raspando o
   minimo de 3:1 do WCAG pra elemento grafico e, com traco fino, lia como
   borrao. Com --text sao ~14:1. O aceso continua distinto pelo azul mais
   o fundo mais a barrinha, nao por ser "o mais claro". */
.chart-tool{position:relative;width:var(--tool-btn,40px);height:var(--tool-btn,40px);min-width:var(--tool-btn,40px);min-height:var(--tool-btn,40px);display:flex;align-items:center;justify-content:center;background:none;border:0;border-left:2px solid transparent;border-radius:7px;color:var(--text);font-size:16px;line-height:1;cursor:pointer;padding:0;transition:background .15s,color .15s,transform .1s}
.chart-tool svg{width:var(--tool-icone,13px);height:var(--tool-icone,13px);display:block}
.chart-tool:hover{background:var(--s2)}
/* Feedback de toque: no celular nao existe hover, e sem isto o toque nao
   da sinal nenhum antes do desenho comecar. */
.chart-tool:active{transform:scale(.93);background:var(--s2)}
/* A regra global button{min-height:44px} do celular esticava o botao pra
   36 de largura por 44 de altura. Aqui ele volta a ser quadrado: classe
   vence seletor de elemento. Sem isto o icone fica fora do centro otico
   e o alvo de toque mente sobre onde termina. */
.chart-tool.ativo{background:var(--s2);color:var(--accent);border-left-color:var(--accent);border-radius:0 7px 7px 0}
.chart-tool.destaque{color:var(--accent)}
/* dica à direita do ícone, fora da barra */
.chart-tool-dica{position:absolute;left:calc(100% + 8px);top:50%;transform:translateY(-50%);white-space:nowrap;background:var(--s2);border:1px solid var(--border);border-radius:6px;padding:4px 8px;font-size:11px;color:var(--text);pointer-events:none;z-index:50;box-shadow:0 4px 16px rgba(0,0,0,.4)}

/* o mercado dentro do seletor de ativo, em vez de solto na barra */
.atick-mercado{font-size:9px;font-family:var(--font-m);color:var(--text2);background:var(--s2);border-radius:4px;padding:1px 5px;margin:0 6px;vertical-align:middle;letter-spacing:.3px}
.achart{flex:1;position:relative;background:var(--bg);overflow:hidden}
/* ── Modal de adicionar mesa (botão +) ──────────────────────────── */
.mag-fundo{position:fixed;inset:0;z-index:9997;display:flex;align-items:center;justify-content:center;
  padding:20px;background:rgba(5,6,10,.7);backdrop-filter:blur(6px);animation:pcEntra .2s ease-out}
.mag-card{position:relative;width:100%;max-width:520px;background:var(--card);
  border:1px solid var(--border);border-radius:14px;padding:20px;
  box-shadow:0 20px 60px rgba(0,0,0,.5);animation:pcSobe .28s ease-out}
.mag-topo{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px}
.mag-topo h3{margin:0;font-size:16px;font-weight:600;color:var(--text)}
.mag-fechar{background:none;border:none;color:var(--text3);font-size:14px;cursor:pointer;
  padding:6px;border-radius:6px;line-height:1}
.mag-fechar:hover{background:var(--s2);color:var(--text)}
.mag-opcoes{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mag-opcao{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;
  background:var(--s2);border:1px solid var(--border);border-radius:12px;padding:18px 16px;
  cursor:pointer;font-family:inherit;transition:border-color .15s,transform .15s,background .15s}
.mag-opcao:hover{background:var(--card);border-color:var(--accent);transform:translateY(-2px)}
.mag-icone{font-size:26px;line-height:1;margin-bottom:2px}
.mag-titulo{font-size:14.5px;font-weight:600;color:var(--text)}
.mag-desc{font-size:12.5px;color:var(--text2);line-height:1.45;flex:1}
.mag-desc strong{color:var(--text);font-weight:600}
.mag-cta{margin-top:8px;color:var(--accent);font-size:12.5px;font-weight:600}
/* Dentro do modal a busca ocupa a largura toda e já abre com o campo
   focado — o dropdown dela desce normalmente por cima do card. */
.mag-busca{position:relative}
.mag-busca .search{width:100%}
.mag-voltar{margin-top:12px;background:none;border:none;color:var(--text2);cursor:pointer;
  font-size:12.5px;font-family:inherit;padding:4px 0}
.mag-voltar:hover{color:var(--text)}
@media(max-width:600px){.mag-opcoes{grid-template-columns:1fr}.mag-card{padding:16px}}
/* ── Convite pra criar conta (aparece após 2 min de uso) ────────── */
.pc-fundo{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;
  padding:20px;background:rgba(5,6,10,.75);backdrop-filter:blur(8px);animation:pcEntra .25s ease-out}
.pc-card{position:relative;width:100%;max-width:420px;background:var(--card);
  border:1px solid var(--border);border-radius:16px;padding:34px 30px;
  box-shadow:0 20px 60px rgba(0,0,0,.5);animation:pcSobe .35s ease-out}
.pc-fechar{position:absolute;top:12px;right:12px;background:none;border:none;color:var(--text3);
  font-size:15px;cursor:pointer;padding:7px;border-radius:6px;line-height:1}
.pc-fechar:hover{background:var(--s2);color:var(--text)}
.pc-icone{font-size:40px;text-align:center;margin-bottom:12px}
.pc-titulo{font-size:22px;font-weight:600;text-align:center;margin:0 0 6px;color:var(--text);letter-spacing:-.01em}
.pc-sub{color:var(--text2);text-align:center;margin:0 0 20px;font-size:14px}
.pc-beneficios{list-style:none;padding:0;margin:0 0 18px;display:flex;flex-direction:column;gap:9px}
.pc-beneficios li{display:flex;gap:9px;font-size:13.5px;color:var(--text);line-height:1.4}
.pc-check{color:var(--up);font-weight:700;flex-shrink:0}
.pc-rapido{text-align:center;font-size:12px;color:var(--text3);margin:0 0 18px}
.pc-ctas{display:flex;gap:9px;margin-bottom:14px}
.pc-btn{flex:1;border-radius:28px;padding:11px 16px;font-size:13.5px;font-weight:600;cursor:pointer;
  font-family:inherit;border:1px solid transparent;transition:filter .15s}
.pc-btn-pr{background:var(--accent);color:#fff}
.pc-btn-pr:hover{filter:brightness(1.1)}
.pc-btn-sec{background:transparent;border-color:var(--border);color:var(--text2)}
.pc-btn-sec:hover{color:var(--text)}
.pc-login{text-align:center;font-size:12.5px;color:var(--text2);margin:0}
.pc-link{background:none;border:none;color:var(--accent);cursor:pointer;font-size:inherit;
  font-family:inherit;padding:0;text-decoration:none}
.pc-link:hover{text-decoration:underline}
@keyframes pcEntra{from{opacity:0}to{opacity:1}}
@keyframes pcSobe{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:480px){.pc-card{padding:28px 20px}.pc-titulo{font-size:19px}.pc-ctas{flex-direction:column}}
/* ── Ranking do dia dentro da busca ───────────────────────────────
   A lista padrão da busca é "os que mais se mexeram hoje". Amplitude em
   âmbar (é neutra: diz o tamanho do movimento) e direção em verde ou
   vermelho — uma sem a outra engana. */
.search-ranking-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
/* Aviso de cotação indisponível: fica EM CIMA da lista de destaques, que
   continua utilizável — a pessoa escolhe um ativo enquanto decide se
   tenta de novo. */
.search-aviso{display:flex;align-items:center;justify-content:space-between;gap:10px;
  margin:6px 8px;padding:8px 10px;background:var(--s2);border:1px solid var(--border);
  border-radius:8px;font-size:11px;color:var(--text2)}
.search-retentar{flex:0 0 auto;background:none;border:1px solid var(--border);border-radius:999px;
  color:var(--accent);cursor:pointer;font-size:11px;font-family:inherit;padding:4px 10px}
.search-retentar:hover{border-color:var(--accent)}
@media(max-width:767px){.search-retentar{min-height:32px;padding:0 12px}}
.search-ranking-nota{font-size:9px;color:var(--text3);text-transform:none;letter-spacing:0;font-weight:400}
.search-numeros{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;
  font-family:var(--font-m);font-variant-numeric:tabular-nums;line-height:1.3}
.search-preco{color:var(--text);font-size:11px}
.search-linha-baixo{display:flex;align-items:center;gap:6px}
.search-amplitude{color:#F5B14C;font-size:11px;font-weight:600}
.search-var{font-size:10px}
.search-var.alta{color:var(--up)}
.search-var.baixa{color:var(--down)}
@media(max-width:767px){
  .search-preco,.search-amplitude{font-size:12px}
  .search-var{font-size:11px}
}
/* Alvo de toque mínimo, decidido pelo PONTEIRO e não pela largura: um
   tablet de 768px é "desktop" pela régua de pixels e mesmo assim se usa
   com o dedo — lá os controles saíam com 14px. 32px é o piso da WCAG
   2.5.5 pra área clicável. */
@media (pointer:coarse){
  .pp-recolher{min-width:32px;min-height:32px}
  .pp-cor,.pp-esp,.pp-traco,.pp-bi,.pp-lado,.pp-nivel,.pp-select{min-height:32px}
  .pp-cor,.pp-esp,.pp-bi,.pp-lado{min-width:32px}
  .pp-cor-custom input{width:100%;height:100%}
}
/* ── Selo de "está salvo" ─────────────────────────────────────────
   Não há botão de salvar, então é este selo que diz que o trabalho foi
   guardado. pointer-events:none porque ele cobre um canto do gráfico e
   não pode roubar um clique de desenho. */
.ind-salvo-area{position:fixed;right:16px;bottom:16px;z-index:40;pointer-events:none}
.ind-salvo{display:flex;align-items:center;gap:6px;padding:7px 13px;
  background:rgba(6,8,15,.88);border:1px solid var(--border);border-radius:999px;
  font-size:11px;font-weight:500;color:var(--text2);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  box-shadow:0 6px 20px rgba(0,0,0,.35);animation:indSalvoEntra .18s ease-out}
.ind-salvo-salvo{color:var(--up);border-color:rgba(38,199,123,.35)}
/* NEUTRO, nao vermelho. Vermelho promete perda de trabalho, e aqui nao
   ha perda nenhuma: o que a pessoa fez esta no navegador, e o aviso so
   diz que ainda nao subiu pra conta. Ambar e o tom de "pendente". */
.ind-salvo-erro{color:var(--gold,#F5A623);border-color:rgba(245,166,35,.42)}

/* O AVISO DE ERRO e mais largo que os outros selos de proposito: ele nao
   e um selo, e um recado de tres partes (o que esta garantido, o que
   falhou, o que fazer). Caber numa pilula de uma linha foi o que fez a
   versao anterior dizer so "Nao salvou na conta". */
.ind-salvo-erro{align-items:flex-start;max-width:min(360px,calc(100vw - 32px));text-align:left;flex-wrap:wrap}
.ind-salvo-erro-texto{display:flex;flex-direction:column;gap:2px;min-width:0}
.ind-salvo-erro-texto strong{color:var(--texto-primario);font-weight:600}
.ind-salvo-erro-texto span{color:var(--texto-secundario);font-size:11px;line-height:1.45}
.ind-salvo-tentar{margin-left:auto;background:none;border:1px solid rgba(245,166,35,.45);color:var(--gold,#F5A623);border-radius:7px;padding:4px 10px;font:inherit;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap}
.ind-salvo-tentar:hover{background:rgba(245,166,35,.12)}
.ind-salvo-salvando{color:var(--blue)}
.ind-salvo-salvando .ind-salvo-icone{display:inline-block;animation:indSalvoGira 1s linear infinite}
@keyframes indSalvoEntra{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes indSalvoGira{from{transform:rotate(0)}to{transform:rotate(360deg)}}
/* No celular sobe acima da barra de navegação, que é fixa no rodapé. */
@media(max-width:767px){
  .ind-salvo-area{right:12px;
    bottom:calc(var(--h-nav-inferior) + env(safe-area-inset-bottom,0px) + 10px)}
}
/* Quem pediu menos animação não precisa ver o ⟳ girando. */
@media(prefers-reduced-motion:reduce){
  .ind-salvo{animation:none}
  .ind-salvo-salvando .ind-salvo-icone{animation:none}
}
/* ── Menu de aparência do gráfico (tipo + cores dos candles) ──────
   Mesma caixa do dropdown de indicadores (.ind-drop), por isso só o que
   é dele mesmo mora aqui. */
.map-menu{width:236px;padding:4px 0 10px}
.map-tipos{display:flex;gap:6px;padding:2px 10px 8px}
.map-tipo{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;
  padding:8px 4px;background:var(--s2);border:1px solid var(--border);border-radius:7px;
  color:var(--text2);cursor:pointer;font-size:11px;font-family:inherit}
.map-tipo.ativo{border-color:var(--blue);color:var(--blue)}
.map-presets{display:flex;flex-direction:column;gap:4px;padding:2px 10px}
.map-preset{display:flex;align-items:center;gap:7px;width:100%;padding:6px 8px;
  background:var(--s2);border:1px solid var(--border);border-radius:7px;
  color:var(--text2);cursor:pointer;font-size:11px;font-family:inherit;text-align:left}
.map-preset.ativo{border-color:var(--blue);color:var(--text)}
.map-amostra{width:13px;height:13px;border-radius:3px;flex:0 0 auto}
.map-preset-nome{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.map-custom{display:flex;gap:8px;padding:10px 10px 0;margin-top:8px;border-top:1px solid var(--border)}
.map-cor{flex:1;display:flex;align-items:center;gap:6px;color:var(--text2);font-size:11px;cursor:pointer}
.map-cor input{width:28px;height:24px;padding:0;border:1px solid var(--border);border-radius:5px;
  background:var(--s2);cursor:pointer;flex:0 0 auto}
@media(max-width:767px){
  .map-tipo{min-height:52px}
  .map-preset{min-height:38px}
  .map-cor input{width:38px;height:34px;min-height:34px}
}
/* ── Painel de personalização do desenho ──────────────────────────
   Flutua junto da barra de ferramentas, estreito de propósito: ele
   divide a tela com o gráfico e não pode comer o espaço dos candles. */
.pp{position:absolute;left:8px;top:8px;z-index:22;width:214px;
  background:var(--card);border:1px solid var(--border);border-radius:10px;
  box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:11px;color:var(--text2);overflow:hidden}
.pp-topo{display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:7px 10px;border-bottom:1px solid var(--border);background:var(--s2)}
.pp-topo strong{color:var(--text);font-size:11px;font-weight:600;letter-spacing:.01em}
.pp-recolher{background:none;border:none;color:var(--text2);cursor:pointer;font-size:11px;padding:2px 4px;line-height:1}
/* Abas — só o Fibonacci tem. Barra segmentada, no molde do iOS: fundo
   afundado, pílula clara na aba de vez. */
.pp-abas{display:flex;gap:2px;margin:8px 10px 0;padding:2px;
  background:var(--s2);border-radius:8px}
.pp-aba{flex:1;padding:5px 8px;background:none;border:0;border-radius:6px;
  color:var(--text2);cursor:pointer;font-size:11px;font-family:inherit;font-weight:500}
.pp-aba.ativa{background:var(--card);color:var(--text);box-shadow:0 1px 3px rgba(0,0,0,.25)}
@media(max-width:767px){
  .pp-abas{margin:9px 12px 0}
  .pp-aba{min-height:var(--pp-alvo,32px);font-size:var(--pp-fs,12px)}
}
@media (pointer:coarse){.pp-aba{min-height:32px}}
.pp-corpo{padding:9px 10px;display:flex;flex-direction:column;gap:9px}
.pp-linha{display:flex;align-items:center;gap:8px}
.pp-linha-col{flex-direction:column;align-items:flex-start;gap:5px}
.pp-rotulo{flex:0 0 58px;color:var(--text2)}
/* align-items:center nestes tres nao e enfeite: sem ele os filhos
   ESTICAM pra altura da linha (padrao do flex e stretch), e no celular,
   onde o corpo do painel vira uma linha so, as bolinhas de cor viravam
   ovais compridas. E por isso que o painel parecia deformado. */
.pp-cores{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
.pp-cor{width:16px;height:16px;border-radius:50%;border:1.5px solid transparent;cursor:pointer;padding:0;
  flex:0 0 auto;display:flex;align-items:center;justify-content:center;position:relative}
.pp-cor.ativa{border-color:var(--text);box-shadow:0 0 0 1.5px var(--card) inset}
.pp-cor-custom{background:var(--s2);border:1.5px dashed var(--border);color:var(--text2);font-size:11px}
.pp-cor-custom input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%;padding:0;border:none}
.pp-grupo{display:flex;align-items:center;gap:4px}
.pp-esp{width:26px;height:20px;flex:0 0 auto;background:var(--s2);border:1px solid var(--border);border-radius:5px;
  cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.pp-esp i{display:block;width:14px;background:var(--text2);border-radius:2px}
.pp-esp.ativo{border-color:var(--blue)}
.pp-esp.ativo i{background:var(--blue)}
.pp-traco{height:20px;padding:0 7px;flex:0 0 auto;background:var(--s2);border:1px solid var(--border);border-radius:5px;
  color:var(--text2);cursor:pointer;font-size:10px;letter-spacing:-.04em}
.pp-traco.ativo{border-color:var(--blue);color:var(--blue)}
.pp-select{flex:1;min-width:0;background:var(--s2);border:1px solid var(--border);border-radius:5px;
  color:var(--text);font-size:11px;padding:3px 5px;font-family:inherit}
.pp-select-curto{flex:0 0 62px}
.pp-lado{width:30px;height:20px;flex:0 0 auto;background:var(--s2);border:1px solid var(--border);
  border-radius:5px;color:var(--text2);cursor:pointer;font-size:12px;padding:0;line-height:1}
.pp-lado.ativo{border-color:var(--blue);color:var(--blue)}
.pp-bi{width:22px;height:22px;background:var(--s2);border:1px solid var(--border);border-radius:5px;
  color:var(--text2);cursor:pointer;font-size:11px;padding:0}
.pp-bi.ativo{border-color:var(--blue);color:var(--blue)}
.pp-niveis{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
.pp-nivel{padding:2px 6px;flex:0 0 auto;white-space:nowrap;background:var(--s2);border:1px solid var(--border);border-radius:999px;
  color:var(--text2);cursor:pointer;font-size:10px;font-variant-numeric:tabular-nums}
.pp-nivel.ativo{border-color:var(--blue);color:var(--blue)}
.pp-nivel.fixo{opacity:.55;cursor:default}
/* No celular ele vai pro rodapé: à esquerda cobriria metade dos candles.
   Teto de 46vh pra nunca comer mais que o gráfico, e alvos de toque
   maiores — 16px de bolinha é mira de mouse, não de dedo. */
@media(max-width:767px){
  /* Tamanhos proporcionais à tela, e não fixos: num iPhone SE de 320px
     o mesmo botão de 34px come 11% da largura; num Pro Max de 430, 8%.
     O clamp faz o controle encolher e crescer junto com o aparelho, com
     piso de alvo de toque e teto pra não virar botão de brinquedo grande.
     Os números ficam só aqui: no desktop nada disto vale. */
  .pp{--pp-alvo:clamp(32px,8.6vw,36px);     /* altura dos botões */
      --pp-cor:clamp(32px,8.4vw,34px);      /* bolinha de cor */
      --pp-gap:clamp(7px,2.4vw,10px);
      --pp-pad:clamp(9px,3.2vw,14px);
      --pp-fs:clamp(11px,3vw,13px)}
  /* Para EM CIMA da barra de navegação, com a folga do aparelho. Antes
     era bottom:46px no osso, com a nav em 56px mais a safe area: num
     iPhone com indicador o painel nascia por baixo das abas. */
  .pp{left:8px;right:8px;top:auto;width:auto;
    bottom:calc(var(--h-nav-inferior) + env(safe-area-inset-bottom,0px) + 8px);
    max-height:46vh;overflow-y:auto;border-radius:14px;font-size:var(--pp-fs)}
  /* Tela curta ganha um pouco mais de teto: 46% de 568px são 261px, e
     num aparelho desses o painel some antes de mostrar o que tem. O
     Fibonacci ainda rola — é a ferramenta com mais controles, e esticar
     o painel pra caber tudo comeria o gráfico, que é o que se veio ver. */
  @media(max-height:700px){.pp{max-height:52vh}}
  .pp-corpo{flex-direction:row;flex-wrap:wrap;align-items:flex-start;gap:10px 14px;padding:10px 12px}
  .pp-rotulo{flex:0 0 auto}
  .pp-linha{flex-wrap:wrap}
  /* O min-height:44px que vale pra todo button no celular (regra de alvo
     de toque, mais abaixo) esticava estas bolinhas de 26 pra 44 de
     altura: era ISSO que as deixava ovais, e nenhum ajuste de largura ia
     resolver. Aqui elas viram alvo de toque de verdade, 32 por 32, e
     dizem a própria altura mínima — classe vence seletor de elemento. */
  .pp-cores{gap:var(--pp-gap)}
  .pp-cor{width:var(--pp-cor);height:var(--pp-cor);min-height:var(--pp-cor);border-width:2px}
  .pp-esp{width:calc(var(--pp-alvo) + 6px);height:var(--pp-alvo);min-height:var(--pp-alvo)}
  .pp-traco{height:var(--pp-alvo);min-height:var(--pp-alvo);padding:0 clamp(8px,2.8vw,12px)}
  .pp-bi{width:var(--pp-alvo);height:var(--pp-alvo);min-height:var(--pp-alvo)}
  .pp-lado{width:calc(var(--pp-alvo) + 6px);height:var(--pp-alvo);min-height:var(--pp-alvo);font-size:14px}
  .pp-select{min-height:var(--pp-alvo);font-size:var(--pp-fs)}
  /* Dez níveis não cabem em 375px sem virar quatro fileiras: vira uma
     tira que corre pro lado, com o painel ficando da altura de sempre. */
  .pp-linha-col{width:100%}
  .pp-niveis{flex-wrap:nowrap;overflow-x:auto;width:100%;gap:6px;
    padding-bottom:3px;scrollbar-width:none}
  .pp-niveis::-webkit-scrollbar{display:none}
  .pp-nivel{padding:0 clamp(9px,3vw,13px);font-size:var(--pp-fs);min-height:var(--pp-alvo);
    display:inline-flex;align-items:center}
}
/* Botao de resetar a escala do grafico: so entra na tela depois que a
   pessoa arrasta o preco pra fora do enquadramento automatico. */
.btn-reset-escala{position:absolute;bottom:52px;right:64px;width:30px;height:30px;
  background:var(--card);border:1px solid var(--border);border-radius:6px;
  color:var(--fg-muted);cursor:pointer;font-size:15px;line-height:1;z-index:12;
  display:flex;align-items:center;justify-content:center;opacity:.55;transition:opacity .15s,color .15s}
.btn-reset-escala:hover{opacity:1;color:var(--azul-primario,#2962ff)}
@media(max-width:768px){.btn-reset-escala{bottom:44px;right:52px}}
/* A mão aberta diz que dá pra arrastar o gráfico de qualquer ponto, e a
   fechada confirma que está arrastando. Sem isso nada no gráfico sugere
   que ele se move — era preciso adivinhar. Com ferramenta armada vira
   mira, porque ali o arrastar desenha. */
.chart-container{cursor:grab}
.chart-container:active{cursor:grabbing}
.chart-container.ferramenta-armada,.chart-container.ferramenta-armada:active{cursor:crosshair}

/* RIGHT PANEL */
.rpanel{width:208px;border-left:1px solid var(--border);background:var(--s1);display:flex;flex-direction:column;overflow:hidden;position:relative;padding-top:4px}
.rp-toggle{width:24px;height:24px;border-radius:6px;background:transparent;border:none;color:var(--text3);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:16px;line-height:1;transition:background .15s,color .15s;flex-shrink:0}
.rp-toggle:hover{background:var(--card);color:var(--text)}
.rp-head{display:flex;justify-content:flex-end;padding:8px 10px 0}
/* botão para reabrir quando a barra está fechada */
.rp-reabrir{position:absolute;right:12px;top:12px;z-index:10;width:30px;height:30px;border-radius:8px;background:var(--card);border:1px solid var(--border);color:var(--text2);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1;transition:background .15s,color .15s,border-color .15s}
.rp-reabrir:hover{background:var(--accent);color:#fff;border-color:var(--accent)}
.rpsec{padding:12px;border-bottom:1px solid var(--border)}
.rptitle{font-size:9px;font-weight:700;letter-spacing:1.5px;color:var(--text2);text-transform:uppercase;margin-bottom:10px}
.titem{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;margin-bottom:3px;cursor:pointer;transition:all .15s;border:1px solid transparent}
.titem:hover{background:rgba(61,126,255,.06);border-color:var(--border)}
.titem.active{background:rgba(61,126,255,.1);border-color:var(--accent)}
.tchk{width:15px;height:15px;border-radius:4px;border:1px solid var(--border);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:9px}
.titem.active .tchk{background:var(--accent);border-color:var(--accent);color:#fff}
.tinf{flex:1}
.tnm{font-size:11px;font-weight:500;color:var(--text)}
.tty{font-size:9px;color:var(--text2);margin-top:1px}
.tlock{font-size:9px;padding:2px 6px;border-radius:4px;background:rgba(155,109,255,.12);color:var(--pro);font-weight:700}
.tfree{font-size:9px;padding:2px 6px;border-radius:4px;background:rgba(0,214,143,.1);color:var(--up);font-weight:700}
.pd{flex:1;overflow-y:auto;padding:16px}
.pde{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:10px;color:var(--text2);font-size:11px;text-align:center;line-height:1.6}
/* ── Dropdown Indicadores ── */
.ind-wrap{position:relative}
.ind-btn{display:flex;align-items:center;gap:5px;background:none;border:1px solid var(--border);color:var(--text2);font-family:var(--font-m);font-size:10px;padding:3px 10px;border-radius:5px;cursor:pointer;transition:all .15s;white-space:nowrap}
.ind-btn:hover,.ind-btn.open{background:var(--card);border-color:var(--text3);color:var(--text)}
.ind-btn .arr{font-size:8px;transition:transform .15s}
.ind-btn.open .arr{transform:rotate(180deg)}
.ind-drop{position:absolute;top:calc(100% + 6px);left:0;background:var(--card);border:1px solid var(--border);border-radius:10px;padding:6px;min-width:200px;z-index:9999;box-shadow:0 8px 32px rgba(0,0,0,.7);animation:indIn .15s ease}
@keyframes indIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
.ind-section{font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;padding:6px 8px 4px;font-family:var(--font-m)}
.ind-item{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:6px;cursor:pointer;transition:background .12s;width:100%}
.ind-item:hover{background:var(--s2)}
.ind-chk{width:14px;height:14px;border-radius:3px;border:1px solid var(--border);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:9px;transition:all .12s}
.ind-chk.on{background:var(--accent);border-color:var(--accent);color:#fff}
/* Nome do indicador na lista: era --text2 (#5A7299, azul-acinzentado
   apagado) e ficava dificil de ler. --text e o texto mais claro do
   tema (quase branco no escuro) e vira escuro no tema claro sozinho. */
.ind-label{font-size:11px;color:var(--text);flex:1}
.ind-color{width:8px;height:8px;border-radius:50%;flex-shrink:0}
/* -- Dica da ferramenta armada (topo do grafico) --
   pointer-events:none no INVOLUCRO e o conserto do bug: a barra e
   desenhada em cima dos candles, e sem isso o clique que a pessoa dava
   num candle debaixo dela morria na barra — a ferramenta ficava armada,
   a dica seguia pedindo o ponto e nada acontecia. So o X volta a
   receber ponteiro. O texto fica inerte de proposito: selecionar a dica
   no meio de um desenho nao serve, e com ponteiro ligado nele o
   problema voltava no texto.
   No TOPO porque o centro e onde estao os candles que a pessoa precisa
   ver pra escolher o ponto. */
.barra-dica-wrap{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:15;pointer-events:none;max-width:calc(100% - 16px);animation:barraDica .18s ease-out}
@keyframes barraDica{from{opacity:0;transform:translateX(-50%) translateY(-6px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
.barra-dica{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;border-radius:20px;background:rgba(6,8,15,.85);border:1px solid rgba(41,98,255,.4);box-shadow:0 4px 16px rgba(0,0,0,.4);color:var(--accent);font-family:var(--font-m);font-size:11px;text-align:center}
@supports (backdrop-filter:blur(8px)){.barra-dica{backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}}
/* Quebra em vez de nowrap: numa tela de 375px a dica do canal saia
   pelos dois lados e o comeco dela ficava fora do grafico. */
.barra-dica-texto{pointer-events:none}
.barra-dica-x{pointer-events:auto;background:rgba(255,255,255,.08);border:none;color:inherit;width:20px;height:20px;border-radius:50%;cursor:pointer;font-size:12px;line-height:1;padding:0;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background .15s,color .15s}
.barra-dica-x:hover{background:rgba(239,83,80,.18);color:var(--down)}
/* -- Painel de indicadores (abas + grade de chips) --
   480x360 no desktop. A altura e MAXIMA, nao fixa: com a aba Medias
   aberta o painel fica baixinho em vez de deixar meia tela vazia. */
/* POPOVER ancorado no botao da mesa, SEM fundo escurecido: o painel
   altera o grafico que esta do lado dele, e escurecer a tela esconde
   justamente o que a pessoa quer olhar enquanto liga um indicador.
   Quem decide o lado (abaixo, ou acima quando nao cabe) e o
   usePosicaoPopover; aqui so entram tamanho e aparencia.
   O transform-origin vem inline, do lado que o hook escolheu: a
   animacao cresce do canto encostado no botao. */
.pind{display:flex;flex-direction:column;width:480px;max-width:calc(100vw - 24px);max-height:min(360px,calc(100vh - 24px));background:var(--card);border:1px solid var(--border);border-radius:12px;z-index:9999;box-shadow:0 16px 48px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.04);animation:pindEntra .18s cubic-bezier(.16,1,.3,1);overflow:hidden}
@keyframes pindEntra{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
.pind-titulo{font-size:12px;font-weight:700;color:var(--text);white-space:nowrap}
.pind-topo{display:flex;align-items:center;gap:8px;padding:10px 10px 8px;border-bottom:1px solid var(--border)}
.pind-busca{flex:1;min-width:80px;background:var(--s2);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:12px;padding:7px 10px;outline:none}
.pind-busca:focus{border-color:var(--accent)}
.pind-x{background:none;border:none;color:var(--text2);font-size:13px;cursor:pointer;padding:4px 6px;line-height:1}
.pind-x:hover{color:var(--text)}
.pind-abas{display:flex;gap:6px;padding:8px 10px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--border);flex-shrink:0}
.pind-abas::-webkit-scrollbar{display:none}
.pind-aba{display:flex;align-items:center;gap:5px;background:none;border:1px solid var(--border);color:var(--text2);font-size:11px;padding:5px 11px;border-radius:14px;cursor:pointer;white-space:nowrap;transition:all .12s}
.pind-aba:hover{color:var(--text);border-color:var(--text3)}
.pind-aba.ativa{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:600}
.pind-aba-n{background:rgba(255,255,255,.22);border-radius:7px;font-size:9px;font-weight:700;padding:0 5px;line-height:14px}
.pind-aba:not(.ativa) .pind-aba-n{background:var(--s2);color:var(--text)}
.pind-corpo{flex:1;overflow-y:auto;padding:4px 10px 8px}
.pind-secao{margin-top:8px}
.pind-secao-titulo{font-size:9px;color:var(--text3);text-transform:uppercase;letter-spacing:.8px;font-family:var(--font-m);padding:4px 2px}
.pind-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
.pind-chip{display:flex;align-items:center;background:var(--s2);border:1px solid var(--border);border-radius:8px;overflow:hidden;transition:all .12s}
.pind-chip:hover{border-color:var(--text3)}
.pind-chip.ligado{border-color:var(--accent);background:rgba(41,98,255,.12)}
.pind-chip-btn{flex:1;min-width:0;display:flex;align-items:center;gap:7px;background:none;border:none;color:var(--text);font-size:11px;text-align:left;padding:8px 6px 8px 9px;cursor:pointer}
.pind-bolinha{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.pind-nome{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pind-fav{background:none;border:none;color:var(--text3);font-size:12px;cursor:pointer;padding:8px 8px 8px 2px;line-height:1}
.pind-fav:hover{color:var(--text)}
.pind-fav.on{color:#F5A623}
.pind-vazio{font-size:11px;color:var(--text2);padding:18px 4px;text-align:center}
.pind-rodape{display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:1px solid var(--border);flex-shrink:0}
.pind-conta{font-size:10px;color:var(--text2);font-family:var(--font-m);flex:1}
.pind-limpar{background:none;border:1px solid var(--border);color:var(--text2);font-size:10px;padding:5px 10px;border-radius:7px;cursor:pointer}
.pind-limpar:hover:not(:disabled){color:var(--text);border-color:var(--text3)}
.pind-limpar:disabled{opacity:.4;cursor:default}
.pind-ok{background:var(--accent);border:none;color:#fff;font-size:10px;font-weight:700;padding:6px 14px;border-radius:7px;cursor:pointer}
.saiba-mais-btn{position:fixed;transform:translate(-50%,-100%) translateY(-18px);z-index:150;background:linear-gradient(135deg,#F5A623,#e8940f);color:#000;border:none;border-radius:20px;padding:5px 12px;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;box-shadow:0 4px 16px rgba(245,166,35,.4);animation:smBtnIn .25s cubic-bezier(.34,1.56,.64,1);letter-spacing:.3px}
.saiba-mais-btn:hover{filter:brightness(1.1);transform:translate(-50%,-100%) translateY(-18px) scale(1.04)}
@keyframes smBtnIn{from{opacity:0;transform:translate(-50%,-100%) translateY(-18px) scale(.8)}to{opacity:1;transform:translate(-50%,-100%) translateY(-18px) scale(1)}}
.exp-panel{position:absolute;top:0;right:0;width:340px;height:50%;background:var(--s1);border-left:1px solid rgba(245,166,35,.2);border-bottom:1px solid rgba(245,166,35,.2);border-radius:0 0 0 12px;display:flex;flex-direction:column;overflow-y:auto;z-index:50;animation:expSlide .22s cubic-bezier(.25,.46,.45,.94)}
@keyframes expSlide{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
.exp-header{display:flex;justify-content:space-between;align-items:center;padding:16px 16px 12px;border-bottom:1px solid var(--border)}
.exp-nome{font-size:15px;font-weight:700;color:var(--text)}
.exp-close{background:rgba(255,255,255,.06);border:none;color:var(--text2);cursor:pointer;width:26px;height:26px;border-radius:7px;font-size:14px;display:flex;align-items:center;justify-content:center;transition:background .15s}
.exp-close:hover{background:rgba(255,255,255,.12);color:var(--text)}
.exp-body{padding:16px;display:flex;flex-direction:column;gap:14px}
.exp-badges{display:flex;gap:6px;flex-wrap:wrap}
.exp-badge{font-size:10px;font-weight:700;padding:3px 9px;border-radius:4px;letter-spacing:.5px}
.exp-qual-row{display:flex;justify-content:space-between;font-size:11px;color:var(--text2);margin-bottom:6px}
.exp-bar{height:4px;border-radius:2px;background:var(--border);overflow:hidden}
.exp-bar-fill{height:100%;border-radius:2px;transition:width .6s ease}
.exp-texto{font-size:12px;color:var(--text2);line-height:1.8;padding:14px;background:rgba(255,255,255,.02);border-radius:8px;border-left:2px solid var(--gold)}
.exp-aviso{font-size:9px;font-weight:700;padding:5px 10px;border-radius:4px;background:rgba(245,166,35,.08);color:var(--gold);display:inline-block}
.exp-breakdown{display:flex;flex-direction:column;gap:6px}
.exp-bk-row{display:flex;align-items:center;gap:8px}
.exp-bk-label{font-size:10px;color:var(--text2);width:150px;flex-shrink:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.exp-bk-bar{flex:1;height:3px;border-radius:2px;background:var(--border);overflow:hidden}
.exp-bk-fill{height:100%;border-radius:2px;transition:width .5s ease}
.exp-bk-val{font-size:10px;font-family:var(--font-m);font-weight:700;width:28px;text-align:right;flex-shrink:0}
.pds{font-size:11px;font-weight:600;padding:10px 12px;border-radius:8px;line-height:1.5;border:1px solid}
.sgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.sbox{background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:10px}
.slbl{font-size:9px;color:var(--text2);letter-spacing:1px;text-transform:uppercase;margin-bottom:4px}
.sval{font-family:var(--font-m);font-size:11px;color:var(--text)}
.upg{margin:0 16px 16px;background:linear-gradient(135deg,rgba(61,126,255,.1),rgba(155,109,255,.1));border:1px solid rgba(155,109,255,.2);border-radius:10px;padding:14px}
.ubt{font-size:12px;font-weight:700;color:var(--text);margin-bottom:4px}
.ubd{font-size:10px;color:var(--text3);line-height:1.5;margin-bottom:10px}
.ubb{width:100%;background:linear-gradient(135deg,var(--accent),var(--pro));border:none;color:#fff;font-weight:700;font-size:11px;padding:8px;border-radius:7px;cursor:pointer;letter-spacing:.5px}

/* ───────── SEÇÕES DE PADRÕES (free / premium) ───────── */
.tsec-tag{font-size:8px;font-weight:800;letter-spacing:1px;padding:2px 7px;border-radius:20px;text-transform:uppercase}
.tsec-tag.free{background:rgba(0,214,143,.12);color:var(--up)}
.tsec-tag.prem{background:rgba(61,126,255,.12);color:var(--accent)}
.tsec-tag.completo{background:rgba(155,109,255,.12);color:var(--pro)}
.tsec-head{display:flex;align-items:center;gap:8px;margin:14px 0 10px}
.tsec-head .rptitle{margin:0}
.tcount{font-size:9px;font-family:var(--font-m);font-weight:700;padding:2px 7px;border-radius:20px;background:rgba(245,166,35,.12);color:var(--gold);white-space:nowrap}
.tcount.zero{background:rgba(255,69,96,.12);color:var(--down)}
.plan-box{margin-top:14px;display:flex;flex-direction:column;gap:8px}
.plan-card{border:1px solid var(--border);border-radius:10px;padding:11px 13px;cursor:pointer;transition:border-color .15s,background .15s;background:var(--card)}
.plan-card:hover{border-color:var(--pro);background:var(--s2)}
.plan-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:3px}
.plan-name{font-size:12px;font-weight:700;color:var(--text)}
.plan-price{font-family:var(--font-m);font-size:14px;font-weight:700;color:var(--pro)}
.plan-desc{font-size:10px;color:var(--text3)}

/* ───────── LISTA DE PADRÕES (lâmpadas clicáveis) ───────── */
.pat-list{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.pat-item{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--border);border-radius:10px;padding:10px 12px;cursor:pointer;transition:border-color .15s,background .15s;text-align:left;width:100%;position:relative}
.pat-item:hover{border-color:var(--gold);background:var(--s2)}
.pat-item.sel{border-color:var(--gold);background:rgba(245,166,35,.08)}
.pat-lamp{font-size:18px;flex-shrink:0}
.pat-info{flex:1;min-width:0}
.pat-nome{font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pat-meta{font-size:10px;color:var(--text3);font-family:var(--font-m)}
.pat-conf{font-size:10px;font-weight:700;font-family:var(--font-m);padding:2px 7px;border-radius:20px;flex-shrink:0}
/* efeito GLOW amarelo ao clicar */
@keyframes glowYellow{
  0%{box-shadow:0 0 0 0 rgba(245,166,35,0)}
  30%{box-shadow:0 0 22px 6px rgba(245,166,35,.55)}
  100%{box-shadow:0 0 0 0 rgba(245,166,35,0)}
}
.pat-item.glow{animation:glowYellow .7s ease-out}

/* ───────── SIDEBAR / DASHBOARD ───────── */
.dash{display:flex;align-items:flex-start;width:100%}
.sb{flex-shrink:0;width:230px;background:var(--s1);border-right:1px solid var(--border);min-height:calc(100vh - 52px);padding:16px 12px;transition:width .2s ease;position:sticky;top:52px;align-self:stretch}
.sb.collapsed{width:62px}
.sb-toggle{width:100%;display:flex;align-items:center;justify-content:flex-end;background:none;border:none;color:var(--text3);cursor:pointer;padding:6px 8px;margin-bottom:8px;font-size:18px;border-radius:8px;transition:background .15s,color .15s}
.sb-toggle:hover{background:var(--card);color:var(--text)}
.sb-item{display:flex;align-items:center;gap:13px;width:100%;background:none;border:none;color:var(--text3);cursor:pointer;padding:11px 13px;border-radius:10px;font-size:14px;font-weight:500;font-family:var(--font-b);transition:background .15s,color .15s;margin-bottom:3px;text-align:left;white-space:nowrap;overflow:hidden}
.sb-item:hover{background:var(--card);color:var(--text)}
.sb-item.active{background:linear-gradient(135deg,rgba(61,126,255,.18),rgba(61,126,255,.06));color:var(--accent)}
.sb-item.active svg{stroke:var(--accent)}
.sb-item svg{width:20px;height:20px;flex-shrink:0;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sb.collapsed .sb-item span{opacity:0;width:0}
.sb-label{transition:opacity .15s;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dash-main{flex:1;min-width:0;display:flex;flex-direction:column}
.embreve{min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;color:var(--text3)}
.embreve .eb-ic{font-size:48px;opacity:.5}
.embreve h2{font-family:var(--font-h);font-size:26px;color:var(--text);letter-spacing:1px}
.embreve p{font-size:14px;max-width:340px;line-height:1.5}
.nav-ic{width:36px;height:36px;border-radius:9px;background:var(--card);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--text2);transition:background .15s,color .15s}
.nav-ic:hover{background:var(--s2);color:var(--text)}
.nav-ic svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

/* ───────── FILEIRA DE ÍNDICES (home) ───────── */
.idx-row{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;width:100%}
.idx-btn{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:9px 14px;cursor:pointer;transition:transform .15s,border-color .15s,background .15s;text-align:left;display:flex;flex-direction:column;gap:5px;min-width:0}
.idx-btn:hover{transform:translateY(-2px);border-color:var(--accent);background:var(--s2)}
.idx-top{display:flex;align-items:center;gap:7px;min-width:0}
.idx-name{font-size:12px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.idx-line{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.idx-price{font-family:var(--font-m);font-size:16px;font-weight:600;color:var(--text)}
.idx-chg{font-family:var(--font-m);font-size:11px;font-weight:600;white-space:nowrap}
.idx-chg.up{color:var(--up)}
.idx-chg.down{color:var(--down)}
.idx-skel{height:62px;background:var(--card);border:1px solid var(--border);border-radius:12px;position:relative;overflow:hidden}
.idx-skel::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.03),transparent);animation:idxshimmer 1.4s infinite}
@keyframes idxshimmer{from{transform:translateX(-100%)}to{transform:translateX(100%)}}

/* ───────── CRIPTOMOEDAS (estilo TradingView) ───────── */
.crypto-top-row{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:100%}
.crypto-top-card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:14px 16px;cursor:pointer;transition:transform .15s,border-color .15s,background .15s;display:flex;flex-direction:column;gap:8px;min-width:0}
.crypto-top-card:hover{transform:translateY(-2px);border-color:var(--accent);background:var(--s2)}
.crypto-top-spark{position:relative;height:34px;margin-top:2px}
.crypto-main-grid{display:grid;grid-template-columns:7fr 3fr;gap:16px;align-items:stretch;width:100%}
.crypto-badge-total{font-size:9px;font-weight:700;letter-spacing:.5px;color:var(--accent);background:rgba(47,111,239,.12);padding:2px 8px;border-radius:5px}
@media (max-width:1100px){.crypto-main-grid{grid-template-columns:1fr!important}}
@media (max-width:700px){.crypto-top-row{grid-template-columns:repeat(2,1fr)!important}}

/* ───────── DASHBOARD (mesmo estilo da página de Cripto) ───────── */
.dash-top-row{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;width:100%}
@media (max-width:1100px){.dash-top-row{grid-template-columns:repeat(3,1fr)!important}}
@media (max-width:600px){.dash-top-row{grid-template-columns:repeat(2,1fr)!important}}

/* ───────── PRINCIPAIS ATIVOS (gráfico comparativo) ───────── */
.pa-grid{display:grid;grid-template-columns:7fr 3fr;gap:16px;align-items:stretch;width:100%}
@media (max-width:1100px){.pa-grid{grid-template-columns:1fr!important}}
.pa-toggle-row{display:flex;gap:8px;flex-wrap:wrap}
.pa-toggle{display:flex;align-items:center;gap:6px;background:none;border:1px solid var(--border);color:var(--text2);font-size:11px;font-family:var(--font-m);padding:5px 10px;border-radius:999px;cursor:pointer;transition:all .15s;opacity:.55}
.pa-toggle.on{opacity:1}
.pa-toggle:hover{border-color:var(--accent)}
.pa-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.pa-carousel{display:flex;gap:12px;overflow-x:auto;padding-bottom:6px}
.pa-carousel-card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:14px 16px;min-width:172px;flex-shrink:0;display:flex;flex-direction:column;gap:8px;cursor:pointer;transition:transform .15s,border-color .15s,background .15s}
.pa-carousel-card:hover{transform:translateY(-2px);border-color:var(--accent);background:var(--s2)}

/* ───────── PÁGINA DE ABERTURA ───────── */
/* ── LANDING (abertura) ──
   Mesma tela no celular e no computador: foto de fundo, texto centralizado
   e o botão azul. Cores fixas de propósito, fora do sistema de tema: o fundo
   é uma fotografia escura, então o texto precisa continuar claro mesmo no
   tema claro — senão fica escuro sobre escuro, o mesmo bug que já aconteceu
   no dashboard. Os tamanhos abaixo são os do celular; o bloco
   @media (min-width:768px) logo depois amplia tudo pro computador. */
/* A foto é vertical (720x1280) e o assunto — o celular com os candles —
   fica à direita do quadro. Numa tela larga o cover preenche tudo, mas
   a metade esquerda cai no escuro da própria foto e parece buraco.
   O véu em diagonal resolve: escurece forte onde o texto fica e abre no
   canto de baixo à direita, onde está o desenho. Assim o escuro vira
   composição, não falta de imagem.
   A imagem entra por variável (--hero, posta no componente) pra o CSS
   poder trocar só o véu em cada largura sem reescrever a URL. */
.abm{
  position:fixed;inset:0;z-index:1000;overflow-y:auto;
  min-height:100vh;min-height:100dvh;
  display:flex;flex-direction:column;
  background-color:#0b0e14;
  background-image:linear-gradient(180deg,rgba(11,14,20,.55) 0%,rgba(11,14,20,.35) 45%,rgba(11,14,20,.75) 100%),var(--hero);
  background-size:cover;
  background-position:center 40%;background-repeat:no-repeat;
  font-family:var(--font-b);color:#fff;
}
.abm-head{position:relative;z-index:2;flex-shrink:0;display:flex;align-items:center;justify-content:space-between;padding:16px 20px}
.abm-logo{display:flex;align-items:center;gap:10px;font-size:17px;font-weight:500;letter-spacing:4px;color:#fff;user-select:none}
.abm-logo b{font-weight:inherit}.abm-logo span{color:#4d8bff}
.abm-logo svg{width:28px;height:24px;flex-shrink:0}
.abm-acoes{display:flex;align-items:center;gap:14px}
.abm-entrar{background:none;border:none;color:#fff;font-family:var(--font-b);font-size:15px;font-weight:500;padding:8px 4px;cursor:pointer}
.abm-menu-btn{background:none;border:none;padding:0;margin-right:-10px;cursor:pointer;display:flex;align-items:center;justify-content:center;min-width:44px}
.abm-menu-btn svg{width:24px;height:18px;stroke:#4d8bff;stroke-width:2;stroke-linecap:round;fill:none}
.abm-conteudo{position:relative;z-index:2;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;padding:clamp(32px,10vh,110px) 24px 24px}
/* letter-spacing soma espaço depois da última letra também; o padding
   à esquerda devolve o texto pro centro visual */
.abm-tags{font-family:var(--font-m);font-size:12px;letter-spacing:3px;padding-left:3px;color:#a0a4ad;text-transform:uppercase;margin:0}
/* Dois botões: o azul leva pro produto, o de borda pros planos. Empilham
   no celular, onde lado a lado ficariam estreitos demais pra o dedo. */
.abm-ctas{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}
.abm-cta-2{background:transparent;border:1px solid rgba(255,255,255,.35);color:#fff;font-family:var(--font-b);font-size:15px;font-weight:600;border-radius:28px;padding:14px 32px;cursor:pointer;transition:border-color .15s,background .15s}
.abm-cta-2:hover{border-color:#fff;background:rgba(255,255,255,.08)}
.abm-tags i{font-style:normal;margin:0 8px}
.abm-titulo{font-family:var(--font-b);font-size:48px;font-weight:400;line-height:1.1;color:#fff;margin:24px 0 0;letter-spacing:-.5px}
.abm-titulo span{color:#4d8bff}
.abm-sub{font-size:16px;line-height:1.5;color:#c0c4cc;max-width:320px;margin:24px auto 40px}
.abm-cta{display:inline-flex;align-items:center;gap:12px;background:#2962ff;color:#fff;border:none;padding:16px 40px;border-radius:32px;font-family:var(--font-b);font-size:16px;font-weight:500;cursor:pointer;box-shadow:0 4px 24px rgba(41,98,255,.4);transition:opacity .15s;-webkit-tap-highlight-color:transparent}
.abm-cta:hover,.abm-cta:active{opacity:.9}
.abm-cta svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.abm-entrar:focus-visible,.abm-menu-btn:focus-visible,.abm-cta:focus-visible,.abm-menu button:focus-visible{outline:2px solid #4d8bff;outline-offset:3px}
/* Menu do ícone: só destinos que já existem no site */
.abm-menu{position:absolute;top:62px;right:14px;z-index:3;min-width:210px;display:flex;flex-direction:column;padding:6px;border-radius:14px;background:rgba(15,19,28,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:.5px solid rgba(77,139,255,.25);box-shadow:0 12px 36px rgba(0,0,0,.5)}
.abm-menu button{background:none;border:none;text-align:left;color:#e6e8ec;font-family:var(--font-b);font-size:15px;padding:12px 14px;border-radius:9px;cursor:pointer}
.abm-menu button:active{background:rgba(77,139,255,.12)}

/* ── LANDING: hero em duas colunas, menu e faixa de recursos ──
   Construído EM CIMA do .abm que já existia (foto de fundo, véu, logo,
   hambúrguer). As classes .lp* só acrescentam; nada do .abm foi reescrito,
   pra a abertura do celular continuar sendo a mesma tela de sempre.

   Celular primeiro: tudo empilhado, CTA de largura cheia, recursos em
   uma coluna. As duas colunas e o menu do meio só existem a partir de
   768px, no bloco @media mais abaixo. */
.lp{position:static;min-height:100dvh;overflow-y:visible}
.lp-nav{display:none}
.lp-btn-ghost{background:transparent;border:1px solid rgba(255,255,255,.3);color:#fff;font-family:var(--font-b);font-size:14px;font-weight:600;border-radius:28px;padding:9px 20px;cursor:pointer;transition:border-color .15s,background .15s}
.lp-btn-ghost:hover{border-color:#fff;background:rgba(255,255,255,.08)}
.lp-btn-solido{display:none;background:var(--azul-primario,#2962ff);border:none;color:#fff;font-family:var(--font-b);font-size:14px;font-weight:600;border-radius:28px;padding:10px 20px;cursor:pointer;transition:opacity .15s}
.lp-btn-solido:hover{opacity:.9}

.lp-hero{align-items:stretch;gap:32px}
.lp-hero-texto{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}
.lp-selo{display:inline-flex;align-items:center;gap:7px;align-self:center;margin:0;padding:6px 14px;border-radius:999px;background:rgba(41,98,255,.14);border:1px solid rgba(77,139,255,.3);color:#b9ccff;font-size:12px;font-weight:600;line-height:1.3}
.lp-selo svg{width:13px;height:13px;flex-shrink:0}
.lp-sub{max-width:420px;margin:20px auto 28px}
.lp-sub b{color:#fff;font-weight:600}
.lp-ctas{width:100%}
.lp-ctas .abm-cta{width:100%;justify-content:center}

.lp-pills{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:20px 0 0;padding:0}
.lp-pills li{display:inline-flex;align-items:center;gap:6px;padding:6px 13px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#d6dae2;font-size:12px;font-weight:600;white-space:nowrap}
.lp-pills svg{width:14px;height:14px;flex-shrink:0;color:#7aa2ff}

/* ── Prévia do produto (HTML/CSS, não screenshot — ver Landing.jsx) ── */
.lp-previa{position:relative;width:100%;max-width:440px;margin:8px auto 0;flex-shrink:0}
.lp-previa-janela{border-radius:14px;overflow:hidden;background:var(--fundo-card,#131722);border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px rgba(0,0,0,.55)}
.lp-previa-barra{display:flex;align-items:center;gap:6px;padding:9px 12px;background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.07)}
.lp-previa-barra>span{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.18)}
.lp-previa-barra small{margin-left:auto;font-size:10px;color:var(--texto-secundario,#787b86);letter-spacing:.04em}
.lp-previa-corpo{display:flex;flex-direction:column}
.lp-previa-grafico{width:100%;height:116px;display:block;padding:10px 10px 0}
.lp-previa-lista{display:flex;flex-direction:column;border-top:1px solid rgba(255,255,255,.07)}
.lp-previa-linha{display:flex;align-items:center;gap:9px;padding:8px 12px;border-bottom:1px solid rgba(255,255,255,.05)}
.lp-previa-linha:last-child{border-bottom:none}
.lp-previa-bolinha{width:16px;height:16px;border-radius:50%;background:rgba(255,255,255,.12);flex-shrink:0}
.lp-previa-barra-cinza{height:7px;border-radius:4px;background:rgba(255,255,255,.1)}
.lp-previa-pct{width:34px;height:7px;border-radius:4px;margin-left:auto;flex-shrink:0}
.lp-previa-pct.sobe{background:rgba(38,166,154,.5)}
.lp-previa-pct.cai{background:rgba(239,83,80,.5)}

.lp-previa-aviso{position:absolute;right:-6px;bottom:-18px;display:flex;align-items:center;gap:10px;padding:10px 13px;border-radius:12px;background:rgba(19,23,34,.97);border:1px solid rgba(77,139,255,.3);box-shadow:0 14px 38px rgba(0,0,0,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);max-width:calc(100% - 12px)}
.lp-previa-sino{display:flex;width:28px;height:28px;border-radius:8px;align-items:center;justify-content:center;background:rgba(41,98,255,.18);color:#7aa2ff;flex-shrink:0}
.lp-previa-sino svg{width:15px;height:15px}
.lp-previa-aviso-texto{display:flex;flex-direction:column;gap:1px;min-width:0}
.lp-previa-aviso-texto strong{font-size:12px;font-weight:700;color:#fff}
.lp-previa-aviso-texto small{font-size:11px;color:var(--texto-secundario,#787b86);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lp-previa-faisca{width:44px;height:18px;flex-shrink:0}
@media (max-width:419px){.lp-previa-faisca{display:none}}

/* ── Faixa de recursos ── */
.lp-recursos{position:relative;z-index:2;padding:56px 24px 64px;background:rgba(8,11,17,.82)}
.lp-recursos-titulo{font-family:var(--font-b);font-size:24px;font-weight:500;color:#fff;text-align:center;margin:0 0 32px;letter-spacing:-.3px}
.lp-recursos-grade{display:grid;grid-template-columns:1fr;gap:14px;max-width:1120px;margin:0 auto}
.lp-recurso{background:var(--fundo-card,#131722);border:.5px solid rgba(255,255,255,.08);border-radius:12px;padding:22px 20px}
.lp-recurso h3{font-family:var(--font-b);font-size:15px;font-weight:600;color:#fff;margin:14px 0 7px;line-height:1.3}
.lp-recurso p{font-size:13.5px;line-height:1.55;color:#a8aebb;margin:0}
.lp-recurso-icone{display:flex;width:38px;height:38px;border-radius:10px;align-items:center;justify-content:center;background:rgba(41,98,255,.14);color:#7aa2ff}
.lp-recurso-icone svg{width:20px;height:20px}
.lp-rodape{position:relative;z-index:2}


/* Landing no computador — mesma tela do celular, em tamanho de monitor */
@media (min-width:768px){
  /* Desktop: o véu vira diagonal — pesado em cima à esquerda, onde mora
     o texto, e leve embaixo à direita, onde está o celular da foto. */
  /* ── O FUNDO DO HERO NO DESKTOP ──
     A foto é 720x1280: RETRATO, do tamanho de um celular. Num monitor de
     1920 de largura, cover tem de ampliá-la 2,7 vezes pra cobrir a
     largura — e é SÓ isso a pixelação relatada. Nao era a escolha do
     cover: era imagem de celular esticada em tela larga.

     contain resolveria a nitidez e criaria coisa pior: uma tira
     vertical estreita no meio, com vazio dos dois lados.

     O que se faz nesse caso é parar de tratar a foto como imagem e passar
     a tratá-la como ATMOSFERA: ela continua cobrindo a tela toda (sem
     emenda, sem borda visível) e ganha um desfoque leve. O desfoque não é
     disfarce — é o que torna a ampliação invisível, porque olho nenhum
     procura detalhe numa imagem de profundidade de campo. O celular da
     foto segue reconhecível como forma.

     Três camadas, nesta ordem de pintura:
       ::before (z0) = a foto, desfocada
       ::after  (z1) = o véu diagonal, pesado onde mora o texto
       conteúdo (z2) = o texto e os botões
     O véu em camada separada é o que permite desfocar a foto SEM desfocar
     o gradiente — se os dois ficassem no mesmo background, o filter
     pegaria os dois e o véu viraria uma mancha. */
  .abm{ background-image:none; }
  .abm::before{
    content:"";position:absolute;inset:0;z-index:0;
    background-image:var(--hero);
    background-size:cover;background-position:right center;background-repeat:no-repeat;
    filter:blur(6px) saturate(1.08);
    /* O desfoque come as bordas e deixaria uma franja clara nos cantos.
       Ampliar 8% empurra a franja pra fora da tela. */
    transform:scale(1.08);
  }
  .abm::after{
    content:"";position:absolute;inset:0;z-index:1;pointer-events:none;
    background-image:linear-gradient(135deg,rgba(11,14,20,.92) 0%,rgba(11,14,20,.72) 38%,rgba(11,14,20,.45) 62%,rgba(11,14,20,.25) 100%);
  }
  .abm-ctas{flex-direction:row;justify-content:center;gap:14px;width:auto}
  .abm-cta-2{font-size:16px;padding:16px 36px}
  .abm-head{padding:24px 48px}
  .abm-logo{font-size:22px;letter-spacing:5px;gap:12px}
  .abm-logo svg{width:34px;height:29px}
  .abm-acoes{gap:22px}
  .abm-entrar{font-size:16px}
  .abm-conteudo{justify-content:center;padding:0 40px 80px}
  .abm-tags{font-size:14px;letter-spacing:4px;padding-left:4px}
  .abm-titulo{font-size:clamp(56px,6.5vw,96px);margin-top:28px}
  .abm-sub{font-size:20px;max-width:560px;margin:28px auto 48px}
  .abm-cta{padding:18px 48px;font-size:18px;border-radius:40px;gap:14px}
  .abm-cta svg{width:20px;height:20px}
  .abm-menu{top:78px;right:44px}

  /* ── LANDING NOVA, de 768px pra cima ──
     Tablet (768–1023px): ainda EMPILHADO, como o pedido manda — o hero em
     duas colunas de 384px cada deixaria a prévia pequena demais pra se
     reconhecer o que é. O menu do meio já aparece aqui porque cabe. */
  .lp-nav{display:flex;align-items:center;gap:4px}
  .lp-nav button{background:none;border:none;color:#c9cfdb;font-family:var(--font-b);font-size:14.5px;font-weight:500;padding:9px 13px;border-radius:8px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:color .15s,background .15s}
  .lp-nav button:hover{color:#fff;background:rgba(255,255,255,.07)}
  .lp-nav button svg{width:10px;height:7px;opacity:.75}
  .lp-nav-drop{position:relative}
  .lp-nav-menu{position:absolute;top:calc(100% + 8px);left:0;z-index:4;width:250px;padding:12px 14px;border-radius:12px;background:rgba(15,19,28,.97);border:.5px solid rgba(77,139,255,.25);box-shadow:0 14px 38px rgba(0,0,0,.55);font-size:12.5px;line-height:1.5;color:#a8aebb;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
  .lp-btn-solido{display:inline-flex}
  .lp .abm-menu-btn{display:none}
  .lp .abm-acoes{gap:10px}

  .lp-hero{justify-content:center;padding:36px 40px 56px;gap:44px}
  .lp-selo{font-size:13px;padding:7px 16px}
  .lp .abm-titulo{font-size:clamp(44px,5.4vw,68px);margin-top:26px}
  .lp-sub{font-size:17px;max-width:620px;margin:24px auto 32px}
  .lp-ctas .abm-cta{width:auto}
  .lp-previa{max-width:520px}
  .lp-previa-grafico{height:150px}
  .lp-recursos-grade{grid-template-columns:repeat(2,1fr);gap:16px}
  .lp-recursos{padding:64px 40px 72px}
  .lp-recursos-titulo{font-size:30px;margin-bottom:40px}
}

/* Desktop de verdade (>=1024px): só aqui o hero vira 60/40 — é a largura
   em que a coluna da prévia passa de 400px e o mockup fica legível. */
@media (min-width:1024px){
  .lp-hero{flex-direction:row;align-items:center;gap:56px;max-width:1240px;margin:0 auto;width:100%;padding:0 48px 64px}
  .lp-hero-texto{flex:0 1 60%;align-items:flex-start;text-align:left}
  .lp-selo{align-self:flex-start}
  .lp-sub{margin-left:0;margin-right:0}
  .lp-pills{justify-content:flex-start}
  .lp-previa{flex:0 1 40%;max-width:none;margin:0}
  .lp-recursos-grade{grid-template-columns:repeat(4,1fr)}
}


/* ═══════════════════════════════════════════════════════════════
   RESPONSIVO — breakpoints do site inteiro:
   mobile <768px · tablet 768–1024px · desktop >1024px
   (mesmos valores do hook useIsMobile, em JS, pra decisões que CSS
   sozinho não resolve — ex: o clique de "+ tela" no multitelas)
   ═══════════════════════════════════════════════════════════════ */

/* ── Header: elementos exclusivos de mobile ficam escondidos no
   desktop por padrão; a media query abaixo inverte pra <768px. ── */
.hamburger-btn,.search-toggle-btn,.search-close-btn,.tema-toggle-mobile,.btn-in-mobile{display:none}
.hamburger-btn{background:none;border:1px solid var(--border);color:var(--text2);border-radius:8px;cursor:pointer;align-items:center;justify-content:center;width:44px;height:44px;flex-shrink:0}
.hamburger-btn svg,.search-toggle-btn svg,.tema-toggle-mobile svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.search-toggle-btn,.tema-toggle-mobile{width:44px;height:44px;flex-shrink:0}
.nav-search-wrap{display:contents}
/* Dentro do drawer, o tema já aparece sozinho no canto do header mobile
   (.tema-toggle-mobile) — evita duplicar o botão lá dentro. */
.mobile-drawer-conta .tema-toggle{display:none}

/* ── Menu hambúrguer (drawer + backdrop) — só existe/anima no mobile,
   mas fica sempre no DOM (classes de visibilidade cuidam do resto). ── */
.mobile-drawer-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:900;animation:mdFade .15s ease}
@keyframes mdFade{from{opacity:0}to{opacity:1}}
.mobile-drawer{position:fixed;top:0;left:0;bottom:0;width:82vw;max-width:300px;background:var(--s1);border-right:1px solid var(--border);z-index:901;display:flex;flex-direction:column;padding:14px;overflow-y:auto;animation:mdSlide .2s cubic-bezier(.25,.46,.45,.94)}
@keyframes mdSlide{from{transform:translateX(-100%)}to{transform:translateX(0)}}
.mobile-drawer-head{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 16px}
.mobile-drawer-close{width:40px;height:40px;border-radius:8px;background:var(--card);border:1px solid var(--border);color:var(--text2);cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center}
.mobile-drawer-nav{display:flex;flex-direction:column;gap:2px}
.mobile-drawer-nav .sb-item{min-height:44px}
.mobile-drawer-divider{height:1px;background:var(--border);margin:14px 4px}
.mobile-drawer-conta{display:flex;flex-direction:column;gap:8px;padding:0 4px}
.mobile-drawer-conta .btn-in,.mobile-drawer-conta .btn-pr{width:100%;min-height:44px;text-align:center}

/* ── Toast "multitelas indisponível" — ChartPane, mobile ── */
.mobile-toast{position:fixed;left:50%;bottom:calc(26px + 16px);transform:translateX(-50%);background:var(--s1);border:1px solid var(--border);color:var(--text);font-size:12px;font-weight:600;padding:10px 16px;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.4);z-index:1200;white-space:nowrap;animation:toastIn .2s ease}
@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(6px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}

/* ── Aviso "crie sua conta" — favoritar/salvar desenhos sem login ── */
.cadastro-toast{position:fixed;left:50%;bottom:calc(26px + 16px);transform:translateX(-50%);display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:var(--s1);border:1px solid var(--accent);color:var(--text);font-size:12px;font-weight:600;line-height:1.4;padding:10px 10px 10px 16px;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.5);z-index:1300;max-width:min(420px,calc(100vw - 24px));animation:toastIn .2s ease}
.cadastro-toast span{flex:1 1 200px}
.cadastro-toast>button:first-of-type{flex-shrink:0;background:var(--accent);color:#fff;border:none;border-radius:7px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
.cadastro-toast-x{flex-shrink:0;background:none;border:none;color:var(--text3);cursor:pointer;font-size:13px;width:28px;height:28px;border-radius:6px}
.cadastro-toast-x:hover{background:var(--card);color:var(--text)}

.padrao-dica{background:var(--s1);border:1px solid var(--border);border-radius:6px;padding:4px 9px;font-size:11px;color:var(--text);white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.4)}

/* ── TEXTURAS DE FUNDO ────────────────────────────────────── */
/* Só visual: nada aqui recebe clique (pointer-events:none) nem entra na
   frente do conteúdo (o ::before fica em z-index 0 e o conteúdo real sobe
   com position:relative onde precisa).
   Os seletores são as classes de verdade do projeto, e não [class*=card]:
   esse curinga pegaria .sb-item do menu, .mnav-item da barra de baixo,
   .search-item da busca e os toasts — tudo que é lista, não cartão. */
.card,.crypto-top-card,.mg-card,.admin-card-item,.mais-ativos-card,.plan-card{position:relative;isolation:isolate}
.card::before,.crypto-top-card::before,.mg-card::before,.admin-card-item::before,.mais-ativos-card::before,.plan-card::before{
  content:'';position:absolute;inset:0;border-radius:inherit;opacity:.028;pointer-events:none;z-index:0;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n' x='0' y='0'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
  background-size:192px 192px;
}

/* Dot grid nos painéis grandes (os que têm muito espaço vazio) */
.home-principal>.card,.crypto-main-grid>.card,.globo-bloco,.mg-globo{
  background-image:radial-gradient(circle,rgba(255,255,255,.04) 1px,transparent 1px);
  background-size:24px 24px;background-position:0 0;
}

/* Brilho nos cantos dos containers que ficam mais vazios */
.globo-area,.mg-globo,.mc-chart{
  background-image:
    radial-gradient(ellipse at 15% 85%,rgba(0,100,220,.06) 0%,transparent 55%),
    radial-gradient(ellipse at 85% 15%,rgba(0,180,140,.04) 0%,transparent 50%);
}

/* No tema claro tudo pela metade: no fundo branco a mesma intensidade
   viraria sujeira. (Aqui o tema é por data-theme, não por
   prefers-color-scheme — é assim que o resto do app funciona.) */
:root[data-theme="light"] .card::before,
:root[data-theme="light"] .crypto-top-card::before,
:root[data-theme="light"] .mg-card::before,
:root[data-theme="light"] .admin-card-item::before,
:root[data-theme="light"] .mais-ativos-card::before,
:root[data-theme="light"] .plan-card::before{opacity:.014}
:root[data-theme="light"] .home-principal>.card,
:root[data-theme="light"] .crypto-main-grid>.card,
:root[data-theme="light"] .globo-bloco,
:root[data-theme="light"] .mg-globo{background-image:radial-gradient(circle,rgba(20,40,80,.05) 1px,transparent 1px)}
:root[data-theme="light"] .globo-area,
:root[data-theme="light"] .mg-globo,
:root[data-theme="light"] .mc-chart{
  background-image:
    radial-gradient(ellipse at 15% 85%,rgba(0,100,220,.03) 0%,transparent 55%),
    radial-gradient(ellipse at 85% 15%,rgba(0,180,140,.02) 0%,transparent 50%);
}

/* ── CELULAR: LISTA DE CRIPTO E TOP 20 ────────────────────── */
.cripto-lista,.top20-lista{display:flex;flex-direction:column;gap:1px;background:var(--border);border:1px solid var(--border);border-radius:var(--r);overflow:hidden}
.cripto-linha,.top20-linha{display:flex;align-items:center;gap:10px;background:var(--card);border:0;padding:11px 12px;font:inherit;text-align:left;cursor:pointer;width:100%}
.cripto-linha:active,.top20-linha:active{background:var(--s2)}
.cripto-linha-nome,.top20-nome{display:flex;flex-direction:column;min-width:0;flex:1}
.cripto-linha-nome strong,.top20-nome strong{font-size:13px;color:var(--text);font-weight:700}
.cripto-linha-nome span,.top20-nome span{font-size:11px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cripto-linha-valor,.top20-valor{display:flex;flex-direction:column;align-items:flex-end;flex-shrink:0}
.cripto-linha-valor strong,.top20-valor strong{font-size:13px;font-family:var(--font-m);color:var(--text);font-variant-numeric:tabular-nums}
.cripto-linha-valor span,.top20-valor span{font-size:11px;font-family:var(--font-m);font-variant-numeric:tabular-nums}
.cripto-linha-valor .up,.top20-valor .up{color:var(--up)}
.cripto-linha-valor .down,.top20-valor .down{color:var(--down)}
.cripto-sem-icone{width:26px;height:26px;border-radius:50%;background:var(--border);color:var(--text3);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex-shrink:0}

.top20{display:flex;flex-direction:column;gap:10px;margin-top:16px}
.top20-titulo{font-size:15px;font-weight:700;color:var(--text);margin:0}
.top20-rodape{font-size:11px;color:var(--text3);margin:2px 0 0;text-align:center}

/* Globo no celular: largura toda, 280px de altura, filtros em linha */
.globo-bloco.compacto{padding:12px}
.globo-bloco.compacto .globo-bloco-corpo{flex-direction:column;gap:8px}
.globo-bloco.compacto .globo-area{min-height:280px;height:280px}
.globo-bloco.compacto .globo-filtros{flex:0 0 auto;flex-direction:row;justify-content:center;gap:8px;padding-top:0}
.globo-bloco.compacto .globo-filtro{padding:5px 12px}

/* ── INÍCIO: ESTUDO DE MERCADO + GLOBO ────────────────────── */
/* Proporção, não largura fixa: quando a sidebar abre, os dois blocos
   encolhem juntos e continuam na mesma altura (align-items:stretch). */
/* A ALTURA DA LINHA É DEFINIDA, E É ISSO QUE CONSERTA O GLOBO SUMINDO.
   Sem grid-template-rows, a linha e AUTO — ou seja, do tamanho do
   conteúdo mais alto. A aba "Ações" tem 37 ativos contra 8 da "Popular",
   então SÓ nela a linha esticava pra ~1400px, o card do globo era
   esticado junto (align-items:stretch) e o globo, que se centraliza
   dentro dele, ia parar fora da tela.
   O overflow:hidden do card da lista NÃO evita isso: ele zera a altura
   MINIMA do item, mas a linha AUTO continua sendo medida pelo
   conteúdo máximo. Só uma altura definida na linha corta esse vínculo.
   Com ela, os dois cards têm a mesma altura nas cinco abas, a lista rola
   por dentro (.lpop-rolagem) e a página nunca cresce.
   O piso de 460px vem do globo: .globo-area pede 384px, mais cabeçalho,
   gap e padding. Abaixo disso ele é que começaria a vazar. */
.home-principal{display:grid;grid-template-columns:55fr 45fr;grid-template-rows:clamp(460px,64vh,680px);gap:16px;align-items:stretch;width:100%;min-width:0}
.home-principal>*{min-width:0}
@media (max-width:1100px){
  /* Entre 768 e 1100 os dois cards empilham (abaixo de 768 o bloco inteiro
     é escondido por .dash-so-desktop). A lista mantém a altura definida e
     o scroll interno; o globo passa a ter altura própria, pelo conteúdo —
     empilhado não há vizinho pra acompanhar. */
  .home-principal{grid-template-columns:1fr;grid-auto-rows:auto}
}

.mais-ativos{display:flex;flex-direction:column;gap:10px;margin-top:16px;min-width:0}
.mais-ativos-topo{display:flex;align-items:center;justify-content:space-between;gap:12px}
.mais-ativos-titulo{font-size:13px;font-weight:700;color:var(--text)}
.mais-ativos-setas{display:flex;gap:6px;flex-shrink:0}
.mais-ativos-seta{width:30px;height:30px;border-radius:8px;background:var(--card);border:1px solid var(--border);color:var(--text2);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s,border-color .15s,color .15s}
.mais-ativos-seta:hover{background:var(--s2);border-color:var(--accent);color:var(--accent)}
/* No celular o dedo já arrasta a faixa: as setas só ocupariam espaço. */
@media (max-width:767px){.mais-ativos-setas{display:none}}
/* Rola de lado: a roda do mouse é tratada no componente (listener nativo,
   senão o preventDefault não vale e a página rolaria junto). */
.mais-ativos-faixa{display:flex;flex-direction:row;flex-wrap:nowrap;gap:16px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding-bottom:8px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.15) transparent}
.mais-ativos-faixa::-webkit-scrollbar{height:6px}
.mais-ativos-faixa::-webkit-scrollbar-thumb{background:rgba(255,255,255,.15);border-radius:3px}
.mais-ativos-card{flex:0 0 260px;min-width:220px;scroll-snap-align:start}

/* ── Padrões Detectados (faixa do Dashboard) ───────────────── */
/* Cores do design system via variáveis: --up/--down pra direção,
   --accent pro convite. Nada de hex solto aqui. */
.pdet{display:flex;flex-direction:column;gap:10px;margin-top:16px;min-width:0}
.pdet-topo-barra{display:flex;align-items:center;gap:10px}
.pdet-titulo{font-size:13px;font-weight:700;color:var(--text);margin:0}
.pdet-selo{font-size:10px;font-weight:700;color:var(--accent);background:rgba(41,98,255,.12);border:1px solid rgba(41,98,255,.3);border-radius:999px;padding:2px 8px}
.pdet-contagem{font-size:11px;color:var(--text2)}
.pdet-setas{display:flex;gap:6px;flex-shrink:0;margin-left:auto}
.pdet-seta{width:30px;height:30px;border-radius:8px;background:var(--card);border:1px solid var(--border);color:var(--text2);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s,border-color .15s,color .15s}
.pdet-seta:hover{background:var(--s2);border-color:var(--accent);color:var(--accent)}
@media (max-width:767px){.pdet-setas{display:none}}

.pdet-area{position:relative;min-width:0}
.pdet-faixa{display:flex;flex-direction:row;flex-wrap:nowrap;gap:16px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding-bottom:8px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.15) transparent}
.pdet-faixa::-webkit-scrollbar{height:6px}
.pdet-faixa::-webkit-scrollbar-thumb{background:rgba(255,255,255,.15);border-radius:3px}

.pdet-card{flex:0 0 240px;min-width:210px;scroll-snap-align:start;display:flex;flex-direction:column;gap:8px;background:var(--card);border:1px solid var(--border);border-radius:12px;padding:12px;font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,transform .15s}
.pdet-card:hover{border-color:var(--accent);transform:translateY(-2px)}
.pdet-topo{display:flex;align-items:center;gap:8px;min-width:0}
.pdet-ticker{font-size:13px;font-weight:700;color:var(--text);font-variant-numeric:tabular-nums}
.pdet-tf{margin-left:auto;font-size:10px;color:var(--text2);border:1px solid var(--border);border-radius:5px;padding:1px 6px}
.pdet-padrao{font-size:12px;font-weight:600;line-height:1.3}
.pdet-grafico{position:relative;display:block;height:46px}
.pdet-rodape{display:flex;align-items:center;gap:10px;font-size:11px;color:var(--text2)}
.pdet-qualidade{font-variant-numeric:tabular-nums}
.pdet-resultado{margin-left:auto;font-weight:600}
.pdet-vazio{margin:4px 0 0;font-size:12px;color:var(--text2)}

/* Fundo do paywall: formas, sem texto nenhum. Não existe ticker nem
   porcentagem aqui de propósito — ver o comentário do componente. */
.pdet-card-vazio{cursor:not-allowed;pointer-events:none;filter:blur(3px);gap:10px}
.pdet-barra{display:block;height:9px;border-radius:5px;background:var(--s2)}
.pdet-barra-alta{height:40px;width:100%;border-radius:8px}

.pdet-bloqueio{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:12px;background:linear-gradient(90deg,rgba(15,17,24,.78),rgba(15,17,24,.94));cursor:not-allowed}
:root[data-theme="light"] .pdet-bloqueio{background:linear-gradient(90deg,rgba(255,255,255,.78),rgba(255,255,255,.94))}
.pdet-convite{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:0 16px}
.pdet-cadeado{font-size:22px}
.pdet-convite-tit{font-size:15px;font-weight:600;color:var(--text)}
.pdet-convite-sub{font-size:12px;color:var(--text2)}
.pdet-botao{margin-top:6px;background:var(--accent);color:#fff;border:none;border-radius:28px;padding:12px 32px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;min-height:44px}
.pdet-botao:hover{filter:brightness(1.08)}

.globo-bloco{padding:16px 18px;display:flex;flex-direction:column;gap:10px;min-height:0;overflow:visible}
.globo-bloco-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.globo-bloco-titulo{font-size:13px;font-weight:700;color:var(--text)}
.globo-bloco-sub{font-size:11px;color:var(--text2)}
.globo-bloco-corpo{flex:1;display:flex;gap:12px;min-height:0}
.globo-area{flex:1;position:relative;display:flex;align-items:center;justify-content:center;min-width:0;min-height:384px}
.globo-vazio{position:absolute;max-width:200px;text-align:center;color:var(--text2);font-size:12px}

.globo-filtros{flex:0 0 88px;display:flex;flex-direction:column;gap:6px;padding-top:4px}
.globo-filtro{display:flex;align-items:center;gap:7px;background:none;border:1px solid var(--border);border-radius:7px;padding:6px 8px;font:inherit;font-size:11px;color:var(--text2);cursor:pointer;text-align:left}
.globo-filtro:hover{border-color:var(--accent);color:var(--text)}
.globo-filtro.ligado{color:var(--text);border-color:var(--accent)}
.globo-filtro-caixa{width:13px;height:13px;border:1px solid var(--border);border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--accent);flex-shrink:0}
.globo-filtro.ligado .globo-filtro-caixa{border-color:var(--accent)}

/* ── Toast de sucesso (confirmação de email) ───────────────── */
/* Verde do design system (--up), não o #10b981 do pedido: o projeto já
   tem o verde de "deu certo" e duas cores de sucesso diferentes na mesma
   tela seria ruído. */
.toast-ok{position:fixed;top:16px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:var(--up);color:#fff;font-size:13px;font-weight:600;line-height:1.4;padding:12px 10px 12px 16px;border-radius:12px;box-shadow:0 10px 32px rgba(0,0,0,.45);z-index:10001;max-width:min(440px,calc(100vw - 24px));animation:toast-ok-desce .25s ease-out}
/* z-index acima do bottom sheet (10000): o aviso tem que ser lido mesmo
   com um painel aberto. */
.toast-ok.saindo{animation:toast-ok-sobe .2s ease-in forwards}
.toast-ok-x{flex-shrink:0;background:rgba(255,255,255,.18);border:none;color:#fff;cursor:pointer;font-size:12px;width:26px;height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;padding:0}
.toast-ok-x:hover{background:rgba(255,255,255,.3)}
@keyframes toast-ok-desce{from{opacity:0;transform:translateX(-50%) translateY(-20px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
@keyframes toast-ok-sobe{from{opacity:1;transform:translateX(-50%) translateY(0)}to{opacity:0;transform:translateX(-50%) translateY(-20px)}}

/* ── Bottom sheet do globo (só no celular) ─────────────────── */
/* Não tem @media aqui: quem decide é o JS (useIsMobile), e o sheet só
   existe na árvore quando é celular. Media query além disso faria o
   mesmo estado ter duas aparências. */
.sheet-fundo{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;animation:sheet-fundo-entra .3s ease-out}
/* z-index 10000: a navbar de baixo é 9999, e o sheet cobre ela. */
@keyframes sheet-fundo-entra{from{opacity:0}to{opacity:1}}
@keyframes sheet-sobe{from{transform:translateY(100%)}to{transform:translateY(0)}}
.sheet{position:relative;width:100%;max-width:560px;max-height:70vh;min-height:50vh;display:flex;flex-direction:column;background:var(--card);border:1px solid var(--border);border-bottom:none;border-radius:16px 16px 0 0;box-shadow:0 -10px 32px rgba(0,0,0,.5);animation:sheet-sobe .3s ease-out;transition:transform .2s ease-out;touch-action:pan-y}
/* Respiro do iPhone com notch: sem isto a última linha da lista fica
   embaixo da barra de gestos do sistema. */
.sheet-corpo{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:6px;padding:4px 16px calc(16px + env(safe-area-inset-bottom));font-size:13px;color:var(--text)}
.sheet-corpo strong{font-size:16px;padding-right:28px}
.sheet-corpo p{margin:2px 0 6px;font-size:12px;line-height:1.5;color:var(--text3)}
.sheet-alca{flex-shrink:0;width:40px;height:4px;border-radius:2px;background:var(--text2);opacity:.5;margin:10px auto 6px}
.sheet-x{position:absolute;top:10px;right:10px;width:24px;height:24px;border:none;background:none;color:var(--text2);font-size:14px;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;z-index:1}
.sheet-x:hover{color:var(--text)}
/* A lista de voláteis rola junto com o corpo do sheet — ela não ganha
   rolagem própria, senão viram duas barras aninhadas em 375px. */
.sheet-corpo .tv-bloco{border-top:1px solid var(--border);margin-top:4px;padding-top:8px}

.globo-popup{position:absolute;background:var(--s1);border:1px solid var(--border);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;gap:5px;box-shadow:0 10px 32px rgba(0,0,0,.5);z-index:20}
.globo-popup strong{font-size:13px;padding-right:16px}
.globo-popup-local{font-size:10px;color:var(--text2)}
.globo-popup p{margin:2px 0 4px;font-size:11px;line-height:1.45;color:var(--text3)}
.globo-popup-x{position:absolute;top:6px;right:7px;background:none;border:0;color:var(--text2);font-size:12px;cursor:pointer;line-height:1}
.globo-popup-x:hover{color:var(--text)}
.globo-popup-rodape{display:flex;align-items:center;justify-content:space-between;gap:8px}
.globo-popup-var{font-family:var(--font-m);font-size:12px;font-weight:600;color:var(--text3);font-variant-numeric:tabular-nums}
.globo-popup-var.alta{color:var(--up)}
.globo-popup-var.baixa{color:var(--down)}
/* ── Top 5 mais voláteis, dentro do card do ponto do globo ────────
   Volatilidade é AMPLITUDE (quanto o preço andou no dia), não direção —
   por isso cada linha mostra as duas, e em cores diferentes: a amplitude
   em âmbar, que é neutra, e a variação em verde ou vermelho. */
.tv-bloco{display:flex;flex-direction:column;gap:3px;margin-top:8px;
  padding-top:8px;border-top:1px solid var(--border)}
.tv-topo{display:flex;align-items:center;justify-content:space-between;gap:6px}
.tv-selo{font-size:9px;color:var(--text2);background:var(--s2);border:1px solid var(--border);
  border-radius:999px;padding:1px 6px;white-space:nowrap}
.tv-linha{display:flex;align-items:center;gap:7px;width:100%;padding:5px 4px;
  background:none;border:0;border-radius:6px;cursor:pointer;text-align:left;font-family:inherit}
.tv-linha:hover{background:var(--s2)}
.tv-posicao{flex:0 0 auto;width:16px;height:16px;border-radius:50%;background:var(--s2);
  color:var(--text2);font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center}
.tv-nomes{flex:1;min-width:0;display:flex;flex-direction:column}
.tv-simbolo{color:var(--text);font-size:11px;font-weight:600;line-height:1.25}
.tv-nome{color:var(--text3);font-size:9px;line-height:1.25;overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap}
.tv-numeros{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;
  font-family:var(--font-m);font-variant-numeric:tabular-nums}
.tv-preco{color:var(--text);font-size:10px;line-height:1.3}
.tv-linha-baixo{display:flex;align-items:center;gap:5px;line-height:1.3}
.tv-amplitude{color:#F5B14C;font-size:10px;font-weight:600}
.tv-variacao{font-size:9px}
.tv-variacao.alta{color:var(--up)}
.tv-variacao.baixa{color:var(--down)}
/* No celular o card do ponto vira folha no rodapé: ancorado ao globo ele
   sairia pelas bordas de uma tela de 375px. */
@media(max-width:767px){
  /* Para EM CIMA da barra de navegação, não por baixo dela: a .mnav é
     fixa no bottom:0 com z-index 9999, então uma folha em bottom:0
     nasceria escondida atrás das cinco abas. */
  .globo-popup{position:fixed !important;left:0 !important;right:0 !important;
    top:auto !important;width:auto !important;
    bottom:calc(var(--h-nav-inferior) + env(safe-area-inset-bottom,0px)) !important;
    max-height:64vh;overflow-y:auto;border-radius:16px 16px 0 0;
    padding:16px 14px 18px;
    border-left:0;border-right:0;border-bottom:0;z-index:9998}
  .globo-popup-x{top:12px;right:12px;font-size:16px;min-height:32px;padding:0 6px}
  .tv-linha{padding:9px 6px;min-height:44px}
  .tv-simbolo{font-size:12px}
  .tv-preco,.tv-amplitude{font-size:11px}
}
.globo-popup-btn{background:var(--accent);border:0;color:#fff;font:inherit;font-size:11px;font-weight:600;padding:6px 12px;border-radius:14px;cursor:pointer}
.globo-popup-btn:hover{filter:brightness(1.1)}

/* Popup das praças de ações: as cinco mais negociadas do dia */
.globo-popup-acoes{gap:2px}
.globo-popup-rotulo{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.4px;color:var(--text2);margin:6px 0 2px}
.globo-popup-vazio{margin:6px 0;font-size:12px;color:var(--text3)}
.globo-popup-nota{font-size:10px;color:var(--text3);margin-top:6px}
.acao-linha{display:flex;align-items:center;gap:8px;width:100%;padding:6px 0;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.06);font:inherit;cursor:pointer;text-align:left}
.acao-linha:hover,.acao-linha:active{background:rgba(255,255,255,.05);border-radius:6px;padding-left:4px;padding-right:4px}
.acao-ticker{font-weight:600;font-size:13px;color:#F59E0B;min-width:52px;font-family:var(--font-m)}
.acao-nome{flex:1;font-size:13px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.acao-variacao{font-size:13px;font-weight:600;min-width:62px;text-align:right;font-family:var(--font-m);font-variant-numeric:tabular-nums}
.acao-variacao.alta{color:var(--up)}
.acao-variacao.baixa{color:var(--down)}
/* No dedo o card precisa de corpo: mínimo 200px e texto de 13px */
.globo-bloco.compacto .globo-popup{min-width:208px;font-size:13px}

/* ── MERCADOS GLOBAIS ─────────────────────────────────────── */
.mg{padding:18px 20px 20px;max-width:1280px;margin:0 auto;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden}
.mg-head h1{font-family:var(--font-h);font-size:30px;letter-spacing:.5px;margin:0 0 4px;color:var(--text)}
.mg-head{flex:0 0 auto}
.mg-head p{margin:0 0 14px;color:var(--text2);font-size:13px}
/* Cabeçalho fixo em cima e, embaixo, duas colunas que dividem o que
   sobra. A lista rola por dentro se não couber — a página não cresce. */
.mg-corpo{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:24px;overflow:hidden}
.mg-lista{display:flex;flex-direction:column;gap:8px;overflow-y:auto;min-height:0;padding-right:4px;scrollbar-width:thin}
.mg-globo{position:relative;display:flex;align-items:center;justify-content:center;min-height:0;min-width:0}

.mg-card{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:12px 16px;flex:0 0 auto;cursor:pointer;transition:border-color .15s,transform .15s}
.mg-card:hover{border-color:var(--accent);transform:translateX(2px)}
.mg-card.ativo{border-color:var(--accent)}
.mg-cor{width:4px;align-self:stretch;border-radius:2px;flex-shrink:0}
.mg-card-info{display:flex;flex-direction:column;gap:2px;min-width:0}
.mg-card-info strong{font-size:15px;color:var(--text);font-weight:700}
.mg-local{font-size:11px;color:var(--text2)}
.mg-indice{font-size:12px;color:var(--text3);font-family:var(--font-m)}
.mg-card-dir{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.mg-var{font-family:var(--font-m);font-weight:600;font-variant-numeric:tabular-nums}
.mg-var.alta{color:var(--up)}
.mg-var.baixa{color:var(--down)}
.mg-var-vazio{color:var(--text3);font-family:var(--font-m)}
.mg-btn-ver{background:none;border:1px solid var(--border);color:var(--text2);font:inherit;font-size:11px;padding:3px 10px;border-radius:14px;cursor:pointer}
.mg-btn-ver:hover{border-color:var(--accent);color:var(--accent)}

.globo-palco{position:relative;flex-shrink:0}
.globo{display:block;user-select:none;touch-action:none}
.globo-malha{stroke:rgba(100,140,200,.18);stroke-width:.4}
:root[data-theme="light"] .globo-malha{stroke:rgba(30,80,160,.12)}
/* Tooltip do hover: fora do SVG e sem pointer-events, pra não roubar o
   cursor dos pontos nem provocar reflow a cada movimento do mouse. */
.globo-dica{position:absolute;top:0;left:0;pointer-events:none;opacity:0;transition:opacity .12s;background:var(--s1);border:1px solid var(--border);border-radius:6px;padding:4px 8px;font-size:11px;color:var(--text);white-space:nowrap;z-index:15;will-change:transform}
.globo-ponto{cursor:pointer}
.globo-ponto:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.globo-carregando,.globo-erro{border-radius:50%;background:var(--s1);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;color:var(--text2);font-size:13px;text-align:center;padding:20px}

.mg-popup{position:absolute;width:250px;background:var(--s1);border:1px solid var(--border);border-radius:var(--r);padding:14px;display:flex;flex-direction:column;gap:6px;box-shadow:0 10px 32px rgba(0,0,0,.5);z-index:20}
.mg-popup strong{font-size:14px;padding-right:18px}
.mg-popup-local{font-size:11px;color:var(--text2)}
.mg-popup p{margin:2px 0 4px;font-size:12px;line-height:1.5;color:var(--text3)}
.mg-popup-x{position:absolute;top:8px;right:8px;background:none;border:0;color:var(--text2);font-size:13px;cursor:pointer;line-height:1}
.mg-popup-x:hover{color:var(--text)}
.mg-popup-rodape{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-top:2px}
.mg-popup-rotulo{display:block;font-size:10px;color:var(--text2);text-transform:uppercase;letter-spacing:.4px;margin-bottom:2px}
.mg-popup-btn{background:var(--accent);border:0;color:#fff;font:inherit;font-size:12px;font-weight:600;padding:7px 14px;border-radius:16px;cursor:pointer}
.mg-popup-btn:hover{filter:brightness(1.1)}


/* ═══════════════════ TABLET — 768–1024px ═══════════════════ */
@media (max-width:1024px) and (min-width:768px){
  .mkt3-grid{grid-template-columns:1fr 1fr!important}
}

/* ═══════════════════ MOBILE — <768px ═══════════════════ */

@media (max-width:767px){
  /* Fonte única das duas alturas fixas do layout mobile. Antes o 52px do
     header estava escrito à mão em cada calc() — mudar exigia caçar todos.
     Agora quem precisa do espaço usa var(). */
  :root{
    --h-header:44px; --h-nav-inferior:56px;
    /* Superfícies do mobile como variáveis, não hex fixo: senão o tema
       claro trocava só o texto (que usa --text) e deixava tudo escrito em
       preto sobre fundo preto. */
    --mob-superficie:rgba(19,23,34,.95);
    --mob-borda:rgba(30,34,45,.6);
    --mob-borda-forte:rgba(30,34,45,.8);
    --mob-lista:rgba(19,23,34,.55);
    --mob-fundo:linear-gradient(180deg,#0f1118 0%,#0d1a2a 40%,#0f1118 100%);
    --mob-brilho-1:rgba(41,98,255,.08);
    --mob-brilho-2:rgba(38,166,154,.06);
  }
  :root[data-theme="light"]{
    --mob-superficie:rgba(255,255,255,.95);
    --mob-borda:rgba(210,217,228,.9);
    --mob-borda-forte:rgba(205,213,226,.95);
    --mob-lista:#FFFFFF;
    --mob-fundo:linear-gradient(180deg,#F3F5F9 0%,#E7EEF9 40%,#F3F5F9 100%);
    --mob-brilho-1:rgba(41,98,255,.07);
    --mob-brilho-2:rgba(38,166,154,.07);
  }

  /* Só a página (documento) rola — não html/body/#root/.home todos com
     overflow-y próprio ao mesmo tempo. Essa pilha de scrolls aninhados era
     o motivo da rolagem travar: o dedo arrastava um container que não
     necessariamente continha o resto, então descer/subir "tudo" deixava
     pedaço cortado, e só dava pra ver o resto arrastando a barrinha de
     rolagem interna do .home. Com altura natural (sem calc(100vh-52px) +
     overflow-y:auto duplicado) e overflow só no html/body, é uma rolagem
     só, do jeito que o navegador já faz sozinho — inclusive some a barra
     de rolagem visível (webkit-scrollbar abaixo). */
  /* Só o html rola; body fica overflow visível. Com overflow nos DOIS, o
     body virava um segundo container de rolagem, e no Chrome/Safari do
     celular a barra inferior fixa descia junto quando a barra de endereço
     do navegador recolhia ao rolar a lista. */
  html{overflow-x:hidden;overflow-y:auto;height:auto;-webkit-overflow-scrolling:touch}
  body{overflow:visible;overflow-x:clip;height:auto}
  #root{overflow:visible;height:auto;min-height:100%}
  html::-webkit-scrollbar,body::-webkit-scrollbar{display:none;width:0;height:0}
  html,body{scrollbar-width:none}
  *{-webkit-tap-highlight-color:transparent}

  /* Textos legíveis sem zoom + botões com alvo de toque de 44px */
  body{-webkit-text-size-adjust:100%}
  button,.btn-in,.btn-pr,input,select,textarea{font-size:max(14px,1em)}
  button{min-height:44px}
  .idx-btn,.crypto-top-card,.pa-carousel-card,.ac,.card>button,.sb-item,.ind-item,.dd-item,.search-item,.si{min-height:44px}
  .ac-fav{min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center}
  .pane-btn{width:40px;height:40px}

  /* ── HEADER (fixo, sempre visível) ── */
  .nav{
    position:fixed;top:0;left:0;right:0;height:var(--h-header);
    padding:0 12px;gap:10px;z-index:100;
    background:var(--mob-superficie);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
    border-bottom:.5px solid var(--mob-borda);
  }
  .logo{font-size:19px;letter-spacing:2px}
  .nav-r{display:none}
  .hamburger-btn,.search-toggle-btn,.tema-toggle-mobile{display:flex}
  /* Conta ao lado do tema: a do .nav-r está escondida aqui. Altura 44px
     pra bater com o alvo de toque do tema, que fica do lado. Quando o
     usuário está logado a classe cai no wrapper do menu, e aí o padding
     é do botão de dentro — por isso ele vem separado. */
  .btn-in-mobile{display:inline-flex;align-items:center;flex-shrink:0}
  button.btn-in-mobile{min-height:44px;padding:0 14px}
  .btn-in-mobile .btn-conta{min-height:44px;max-width:104px}
  .nav-search-wrap{display:none}
  .nav-search-wrap.aberta{
    display:flex;align-items:center;gap:6px;
    position:absolute;inset:0;background:var(--s1);padding:0 10px;z-index:210;
  }
  .nav-search-wrap.aberta .search{max-width:none;flex:1}
  .nav-search-wrap .search-close-btn{display:flex;width:40px;height:40px;flex-shrink:0}

  /* ── SIDEBAR (desktop, dentro de .dash) — some, vira drawer ── */
  .sb{display:none}
  .dash{display:block;width:100%}
  .dash-main{width:100%}

  /* ── HOME / DASHBOARD ──
     Fundo com profundidade em vez de cor chapada: gradiente vertical mais
     os dois brilhos difusos (::before/::after). São decorativos, então
     pointer-events:none — não podem roubar toque de nada. O padding
     reserva o espaço do header fixo e da barra inferior fixa. */
  .home{
    position:relative;height:auto;overflow-y:visible;
    padding:calc(var(--h-header) + 12px) 12px calc(var(--h-nav-inferior) + 16px);
    background:var(--mob-fundo);
  }
  .home::before,.home::after{content:"";position:absolute;pointer-events:none;z-index:0}
  .home::before{
    top:0;right:0;width:200px;height:200px;
    background:radial-gradient(circle,var(--mob-brilho-1) 0%,transparent 70%);
  }
  .home::after{
    top:38%;left:0;width:180px;height:180px;
    background:radial-gradient(circle,var(--mob-brilho-2) 0%,transparent 70%);
  }
  /* Conteúdo acima dos brilhos */
  .home>*{position:relative;z-index:1}

  /* Cards da home somem no celular — a lista em linhas ocupa o lugar.
     Classe própria (e não .crypto-main-grid direto) porque essa mesma
     classe é usada na página de Criptomoedas, que continua com cards. */
  .dash-so-desktop{display:none!important}

  /* ── LISTA DE ATIVOS EM LINHAS (mobile) ── */
  .mlista-secao{font-size:11px;letter-spacing:1.4px;font-weight:700;color:var(--text3);
    text-transform:uppercase;margin:18px 0 6px;font-family:var(--font-m)}
  .mlista{display:flex;flex-direction:column;border-radius:12px;overflow:hidden;
    background:var(--mob-lista);border:.5px solid var(--mob-borda-forte)}
  .mlista-item{display:flex;align-items:center;gap:11px;padding:11px 12px;min-height:56px;
    border-bottom:.5px solid var(--mob-borda);cursor:pointer;-webkit-tap-highlight-color:transparent}
  .mlista-item:last-child{border-bottom:none}
  .mlista-item:active{background:rgba(41,98,255,.07)}
  .mlista-txt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
  .mlista-tk{font-size:13px;font-weight:700;color:var(--text);font-family:var(--font-m);
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mlista-nm{font-size:11px;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mlista-dir{display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex-shrink:0}
  .mlista-pr{font-size:13px;font-weight:600;color:var(--text);font-family:var(--font-m)}
  .mlista-var{font-size:11px;font-weight:700;font-family:var(--font-m)}

  /* ── BARRA DE NAVEGAÇÃO INFERIOR (5 abas) ── */
  /* Sempre fixa e visível: renderizada direto no body (portal), sem
     transform/opacity/hide-on-scroll. A altura soma a área segura do
     iPhone pra os ícones não ficarem sob a barra de gestos. */
  .mnav{position:fixed!important;bottom:0;left:0;right:0;z-index:9999;
    height:calc(var(--h-nav-inferior) + env(safe-area-inset-bottom,0px));
    display:flex;align-items:stretch;
    background-color:#131722;background:var(--mob-superficie);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
    border-top:.5px solid var(--mob-borda);
    padding-bottom:env(safe-area-inset-bottom,0px)}
  :root[data-theme="light"] .mnav{background-color:#fff}
  /* Espaço no fim de qualquer página com a barra (Lista, Favoritos,
     Cripto...), pra o último ativo não ficar escondido atrás dela. */
  html.com-mnav #root{padding-bottom:calc(var(--h-nav-inferior) + env(safe-area-inset-bottom,0px) + 12px)}
  html.com-mnav .home{padding-bottom:16px}
  .mnav-item{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
    background:none;border:none;padding:0;cursor:pointer;color:var(--text3);
    font-family:var(--font-b);font-size:10px;font-weight:600;min-height:0;
    -webkit-tap-highlight-color:transparent}
  .mnav-item svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.9;
    stroke-linecap:round;stroke-linejoin:round}
  .mnav-item.active{color:var(--accent)}

  /* Cards de ativos do topo — scroll horizontal, ~140px cada */
  .dash-top-row{display:flex!important;flex-shrink:0;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;gap:10px;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;padding-bottom:4px}
  .dash-top-row>*{flex:0 0 auto;min-width:140px;scroll-snap-align:start}

  /* Gráfico principal 100% largura + painel de padrões desce pra baixo
     (o grid 7fr/3fr já vira 1 coluna em ≤1100px — aqui só garante altura
     mínima e que os cards empilham verticalmente, sem cortar texto). */
  .crypto-main-grid{gap:14px}
  .mc-chart{height:250px;min-height:250px}
  .mc-price{font-size:26px}
  .mc-top{flex-wrap:wrap}

  /* Contador/legendas que podem quebrar em 2 linhas em vez de cortar */
  .idx-name,.ac-nm,.pat-nome{white-space:normal}

  /* ── PÁGINA MERCADOS (3 colunas) → 1 coluna ── */
  .mkt3-grid{grid-template-columns:1fr!important;gap:12px!important}

  /* ── CRIPTOMOEDAS ── */
  .crypto-top-row{display:flex!important;flex-shrink:0;flex-wrap:nowrap;overflow-x:auto;gap:10px;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;padding-bottom:4px}
  .crypto-top-row>*{flex:0 0 46%;min-width:150px;scroll-snap-align:start}

  /* ── PRINCIPAIS ÍNDICES ── */
  .pa-carousel{-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}
  .pa-carousel-card{scroll-snap-align:start;min-width:150px}

  /* ── ANÁLISE (gráfico de um ativo) ── */
  .analysis{min-width:0!important;width:100%}
  /* Multitelas no celular = trocar de "mesa" (estilo poker), não grade lado
     a lado: força layout de bloco cheio mesmo se a classe grid4 (2x2 do
     desktop) estiver aplicada — a tela oculta já vem com display:none via
     inline style (prop ocultoMobile no ChartPane), então só a ativa ocupa
     espaço. A classe analysis-wrap é quem reserva os 100vh-52px agora
     (mesa-tabs + o gráfico dividem essa altura); analysis-row vira flex:1
     dentro dela em vez de reservar a tela inteira sozinha — senão, com a
     barra de abas visível, o gráfico vazaria pra baixo da tela.

     Nada aqui pode ter min-height fixo em px (tipo "450px") — num
     viewport mais baixo isso força o miolo a crescer além do espaço real,
     e como só overflow-x era travado (não overflow-y), o excesso vazava
     pra fora do .analysis-row/.analysis-wrap e virava scroll da PÁGINA
     inteira — daí o header/barra do ativo "sumindo" ao rolar e sem jeito
     de voltar. Com flex:1 puro (sem piso de altura) + overflow-y:hidden
     nos dois containers, o gráfico sempre cabe exatamente no que sobra,
     nunca estoura, e a única coisa que rola é o próprio gráfico (arrastar
     candles, já nativo da lib). O nav vira fixed só nesta página (via
     :has(~ .analysis-wrap), não afeta as outras) pra nunca sumir junto. */
  body:has(.analysis-wrap){overflow:hidden;height:100%}
  .nav:has(~ .analysis-wrap){position:fixed;top:0;left:0;right:0}
  /* dvh (não vh) aqui é o que importa: 100vh é fixo do tamanho MÁXIMO
     possível de tela, sem contar a barra do navegador quando ela está
     visível — então o fundo do gráfico (onde fica o volume) ficava
     desenhado embaixo da área real visível, coberto pela própria barra
     do navegador. dvh se ajusta sozinho conforme a barra aparece/some. */
  .analysis-wrap{display:flex;flex-direction:column;height:calc(100dvh - var(--h-header));margin-top:var(--h-header);overflow-y:hidden}
  .analysis-row, .analysis-row.grid4{display:block!important;overflow:hidden;flex:1;min-height:0}
  .analysis-row .analysis{min-width:0!important;width:100%!important;height:100%!important;border:none!important}

  /* Barra de abas das mesas — só aparece com 2+ telas abertas (ver JSX) */
  .mesa-tabs{display:flex;align-items:center;gap:6px;padding:8px 10px;overflow-x:auto;-webkit-overflow-scrolling:touch;background:var(--s1);border-bottom:1px solid var(--border);flex-shrink:0}
  .mesa-tab{display:flex;align-items:center;gap:6px;flex-shrink:0;padding:7px 12px;border-radius:8px;background:var(--s2);color:var(--text2);font-size:12px;font-weight:700;font-family:var(--font-m);white-space:nowrap;border:1px solid var(--border);min-height:32px}
  .mesa-tab.active{background:var(--accent);color:#fff;border-color:var(--accent)}
  .mesa-tab-x{opacity:.7;padding:2px;line-height:1}
  .mesa-tab-add{color:var(--text);font-size:15px;font-weight:800;padding:7px 14px}

  .atb{padding:0 10px;gap:6px;height:48px}
  .atick{font-size:17px}
  .ind-btn{padding:6px 9px;min-height:44px}
  /* A dica encosta menos na borda e o X fica no piso de toque. A barra
     NAO cresce: ela esta em cima dos candles, e maior cobre mais. */
  .barra-dica{font-size:10px;padding:5px 6px 5px 12px}
  .barra-dica-x{width:28px;height:28px}
  /* A setinha ▼ sugere "abre pra baixo", mas no mobile isso agora é um
     bottom sheet (sobe de baixo pra cima) — mantê-la ficaria incoerente. */
  .ind-btn .arr{display:none}
  .sep{display:none}
  .apr,.achg{display:none}

  /* Indicadores / Desenho — viram bottom sheet em vez de dropdown ancorado */
  .ind-drop-sheet{
    top:auto!important;left:0!important;right:0!important;bottom:0!important;
    width:100%!important;max-width:100%;min-width:0;
    border-radius:16px 16px 0 0;
    max-height:75vh;overflow-y:auto;
    padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));
    animation:sheetUp .2s cubic-bezier(.25,.46,.45,.94);
    box-shadow:0 -8px 32px rgba(0,0,0,.5);
  }
  .ind-drop-sheet .ind-item{min-height:44px}
  /* O painel de indicadores vira bottom sheet junto com os outros:
     largura cheia, altura maior (no celular a grade cai pra 2 colunas) e
     alvos de 44px. */
  /* No celular NAO ha ancora que valha: a tela e estreita, o painel
     ocupa quase tudo, e ancorar num botao de barra que rola faria ele
     saltar. Vira bottom sheet, e os !important sobrescrevem o
     top/left que o hook calculou (ele continua rodando, so nao manda
     aqui). A mao alcanca o rodape e a grade cai pra 2 colunas. */
  .pind{
    top:auto!important;left:0!important;right:0!important;bottom:0!important;
    width:100%;max-width:100%;max-height:78vh;
    border-radius:16px 16px 0 0;border-bottom:none;
    animation:pindSobe .2s cubic-bezier(.16,1,.3,1);
  }
  @keyframes pindSobe{from{transform:translateY(100%)}to{transform:translateY(0)}}
  .pind-rodape{padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}
  .pind-grade{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}
  .pind-chip-btn{min-height:44px}
  .pind-aba{min-height:36px}
  .pind-ok,.pind-limpar{min-height:38px}
  @keyframes sheetUp{from{transform:translateY(100%)}to{transform:translateY(0)}}

  /* Painel lateral de padrões (quando ligado) desce pra baixo do gráfico */
  .abody{flex-direction:column}
  /* A barra NÃO vira linha no celular: continua coluna, só mais
     estreita — virar linha comeria altura do gráfico, que lá é o que
     menos sobra. */
  .abody{flex-direction:row}
  .chart-toolbar{width:44px;gap:8px}
  .chart-toolbar-grupo:not(:last-child){padding-bottom:8px}
  /* largura/altura vem do clamp em .chart-toolbar; aqui so o glifo de
     reserva, que nao e SVG */
  .chart-tool{font-size:15px}
  .rpanel{width:100%;border-left:none;border-top:1px solid var(--border)}

  /* ── INÍCIO: globo ── */
  /* No celular aparece só a versão compacta (a do desktop fica dentro do
     .dash-so-desktop, que já está escondido) */
  .globo-bloco:not(.compacto){display:none}
  .home-mais{grid-template-columns:1fr}

  /* ── MERCADOS GLOBAIS ── */
  /* O globo é desktop: no celular ele comeria a tela inteira e o d3 nem
     chega a ser baixado (o import é lazy). Ficam só os cards. */
  .mg-globo{display:none}
  .mg-corpo{flex-direction:column}
  .mg-lista{flex:1 1 auto;width:100%}
  .mg{padding:14px 12px 90px}
  .mg-head h1{font-size:24px}

  /* ── TICKER DE RODAPÉ ── */
  /* Fita de cotacoes do rodape sai no mobile: o espaco de baixo agora e
     da barra de navegacao de 5 abas (.mnav), as duas fixas no bottom:0
     ficariam uma por cima da outra. */
  .tbar{display:none}
  .ti{font-size:11px;padding:0 14px}

}

/* POLITICA DE PRIVACIDADE + AVISO DE PRIVACIDADE
   Documento legal e por isso mede-se a legibilidade: 68ch de largura
   maxima (linha longa demais faz o olho perder a linha de volta), 1.65 de
   altura de linha, e nada de cinza fraco no corpo do texto. Em 375px a
   tabela de "dado / finalidade / base legal" vira cartao empilhado, que e
   a unica forma de tres colunas caberem sem rolagem horizontal. */
.priv-pagina{min-height:100vh;background:var(--bg);color:var(--text);padding:28px 16px 64px;box-sizing:border-box}
.priv-corpo{max-width:68ch;margin:0 auto;font:400 15px/1.65 var(--font-b)}
.priv-voltar{display:inline-block;margin-bottom:22px;color:var(--text3);font-size:13px;text-decoration:none}
.priv-voltar:hover{color:var(--text)}
.priv-corpo h1{font:600 26px/1.2 var(--font-b);margin:0 0 6px}
.priv-corpo h2{font:600 18px/1.3 var(--font-b);margin:34px 0 10px;padding-top:18px;border-top:1px solid var(--border)}
.priv-corpo h3{font:600 15px/1.3 var(--font-b);margin:22px 0 8px}
.priv-data{color:var(--text3);font-size:12px;margin:0 0 18px}
.priv-resumo{background:var(--s2);border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:var(--r);padding:14px 16px;margin:0}
.priv-corpo p{margin:0 0 12px}
.priv-nota{color:var(--text3);font-size:13px}
.priv-lista{margin:0;padding-left:20px}
.priv-lista li{margin-bottom:9px}
.priv-tabela{display:flex;flex-direction:column;gap:9px;margin:14px 0}
.priv-linha{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,2fr) minmax(0,1.4fr);gap:12px;background:var(--s1);border:1px solid var(--border);border-radius:var(--r);padding:12px 14px}
.priv-linha-dupla{grid-template-columns:minmax(0,1fr) minmax(0,2.2fr)}
.priv-dado{font-weight:600}
.priv-finalidade{color:var(--text)}
.priv-base{color:var(--text3);font-size:13px}
.priv-corpo a{color:var(--accent)}

.bpriv{position:fixed;left:0;right:0;bottom:0;z-index:9998;background:var(--s2);border-top:1px solid var(--border);padding:14px 16px;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;font:400 13px/1.5 var(--font-b);color:var(--text)}
.bpriv-texto{margin:0;max-width:62ch}
.bpriv-acoes{display:flex;align-items:center;gap:12px;flex-shrink:0}
.bpriv-link{color:var(--accent);font-size:13px;text-decoration:none;white-space:nowrap}
.bpriv-btn{font:inherit;font-weight:600;background:var(--accent);color:#fff;border:none;border-radius:28px;padding:10px 24px;cursor:pointer;min-height:44px}

/* Link discreto pra politica, no pe das telas publicas. */
.priv-rodape{padding:26px 16px 34px;text-align:center;border-top:1px solid var(--border)}
.priv-rodape a{color:var(--text3);font:400 12px var(--font-b);text-decoration:none;margin:0 10px}
.priv-rodape a:hover{color:var(--text)}

@media (max-width:767px){
  /* Tres colunas em 375px dariam 9ch cada: ilegivel. Empilha. */
  .priv-linha,.priv-linha-dupla{grid-template-columns:1fr;gap:5px}
  .priv-base{border-top:1px solid var(--border);padding-top:6px}
  .priv-corpo{font-size:15px}
  .priv-corpo h1{font-size:22px}
  /* A nav inferior fixa mora em bottom:0 — sem isto o banner cobriria ela. */
  .bpriv{bottom:var(--h-nav-inferior,56px);flex-direction:column;align-items:flex-start;gap:10px}
  .bpriv-acoes{width:100%;justify-content:space-between}
}
`;

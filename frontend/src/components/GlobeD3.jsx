import { useEffect, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { desenhoDoMercado } from "../lib/bandeirasGlobo.jsx";

// Globo 3D interativo (d3.geoOrthographic) com o mapa real do mundo.
//
// O desenho é IMPERATIVO de propósito. A primeira versão guardava a
// rotação em estado do React: a cada quadro da animação o componente
// inteiro re-renderizava e o path dos países (milhares de pontos) era
// remontado — 60 vezes por segundo. Era isso que fazia o globo tremer
// quando o mouse passava por cima: o movimento do mouse disputava tempo
// com esse trabalho todo. Agora o React monta a estrutura uma vez e o
// requestAnimationFrame só atualiza atributos (`d`, `transform`) nos nós
// que já existem.
//
// Fica num componente próprio e é carregado sob demanda (lazy) porque o
// d3-geo + o topojson do mundo somam uns 200 KB — nada disso pode cair no
// chunk principal, que tem orçamento de 300 KB (ver CLAUDE.md).

const MAPA = "/world-110m.json";

// Cores do mapa: não existe equivalente no design system do app (que é de
// gráfico, não de cartografia), então ficam aqui, só deste componente.
const OCEANO = "#05080F";
const PAISES = "#1A3A5C";
const BORDAS = "#2A5080";

const GIRO_POR_QUADRO = 0.06;     // graus — bem devagar, não distrai
const PAUSA_APOS_ARRASTO = 2000;  // ms parado depois que a mão sai
const GRAUS_POR_PIXEL = 0.25;     // mouse
const SENSIBILIDADE_TOQUE = 0.4;  // dedo: movimento mais direto
const TOLERANCIA_DO_TOQUE = 8;    // px: acima disso o dedo está arrastando
const DURACAO_DO_TOQUE = 400;     // ms: acima disso não é toque, é demora
const RAIO_TOQUE = 22;            // alvo maior no dedo que no mouse
const RAIO_HOVER = 22;            // px até o ponto pra o tooltip aparecer
// 22 de raio = alvo de 44px, o mínimo de acessibilidade em toque. Era 14
// (28px) no mouse e 22 só no dedo; agora os dois são 44, porque mirar num
// alvo que gira é difícil com qualquer apontador.
// TAMANHO DA BANDEIRA, por tamanho de tela.
// 28px no desktop e 22px no celular: no celular o globo inteiro cabe em
// 280px, e bandeira de 28 ali come o mapa. O ALVO DE CLIQUE não muda —
// fica em 44px nos dois (RAIO_TOQUE), que é o mínimo de acessibilidade:
// o usuário vê um ícone menor e acerta uma área maior.
const GLOBO_GRANDE = 400;         // px: acima disto é desktop
const raioDaBandeira = (tamanho) => (tamanho >= GLOBO_GRANDE ? 14 : 11);
// ÓRBITA, NÃO PILHA. A versão anterior empurrava o ícone PRA CIMA em
// passos fixos de 26px quando dois caíam no mesmo lugar. Dois problemas:
// o terceiro ícone de um país subia 52px e saía da esfera, e o passo era
// em pixel absoluto — quando a página rola, o globo é remedido menor por
// um instante e 26px vira enorme em relação a ele. Era isso que fazia
// bandeira flutuar acima do globo durante o scroll.
// Agora os ícones de um mesmo país se distribuem num pequeno círculo em
// volta do ponto real, como as horas num relógio, e o raio é uma FRAÇÃO
// do globo — some junto com ele quando a tela encolhe.
// A BORDA DIZ O TIPO. A bandeira diz o país, e quatro mercados dos EUA
// têm a mesma — é o aro que separa dólar de índice de commodity. As cores
// são as que cada categoria já usa no resto da tela (ver CATEGORIAS em
// lib/mercadosGlobais.js), então o globo e a legenda falam a mesma língua.
const BORDA_POR_CATEGORIA = {
  indice: "#22C55E",      // verde
  moeda:  "#3D7EFF",      // azul
  acao:   "#A78BFA",      // roxo
  outro:  "#F5A623",      // dourado (cripto e commodities)
};

// A DISTÂNCIA ENTRE VIZINHOS É O QUE SE ESCOLHE; o raio da órbita sai dela.
//
// Antes o raio era fixo (8,5% do globo) e a distância era consequência —
// com o resultado invertido: quanto MAIS mercados no país, mais PERTO eles
// ficavam. Dois davam 35px entre si, três davam 30, e os quatro dos EUA
// davam 25. O lugar mais cheio era o mais apertado.
//
// Agora é ao contrário. Para n ícones num círculo de raio r, a distância
// entre dois vizinhos é a corda 2·r·sen(π/n). Fixando a corda em 50px e
// isolando o raio: r = 50 / (2·sen(π/n)). Isso dá 25px com dois, 28,9 com
// três e 35,4 com quatro — o círculo cresce junto com a multidão, e a
// distância é sempre a mesma.
const SEPARACAO_ALVO = 50;        // px entre vizinhos — o PISO da órbita
// A órbita cresce com o zoom: 8% do raio aparente do globo. Sem isto,
// aproximar afastava as CIDADES e deixava os ícones proporcionalmente
// grudados, que era a queixa.
const FRACAO_ORBITA = 0.08;
// Teto proporcional ao globo, e é ele que impede o bug de novembro: com a
// página rolando o globo é remedido menor por um instante, e sem isto um
// raio em pixel fixo jogaria a bandeira pra fora da esfera.
// Teto proporcional ao globo: impede a bandeira de escapar da esfera
// quando a página rola e o globo é remedido menor por um instante. 30% do
// raio, com o ícone tendo 14px, põe a borda dele a ~37% do centro — longe
// da linha do horizonte. Era 22%, e no globo pequeno do celular isso
// cortava a separação de quatro ícones pra 39px antes da hora.
const FRACAO_MAXIMA = 0.30;       // do raio do globo
const ALTURA_DO_ROTULO = 12;      // px acima do ponto (sobe mais se houver outro ali)

// Zoom: 1 é o tamanho de abertura, já 20% maior que o do primeiro desenho
// Campo de estrelas: fica parado atrás do globo, dá fundo ao espaço vazio
const ESTRELAS = 140;
// Sorteio determinístico: o céu é o mesmo em todo render e em toda sessão
// (com Math.random, cada re-render mudaria a posição das estrelas).
const sorteio = (semente) => { const x = Math.sin(semente + 1) * 10000; return x - Math.floor(x); };

const ZOOM_MIN = 0.7;
const ZOOM_MAX = 2.5;
const FOLGA_DA_ESFERA = 0.92;     // sobra pra o globo não encostar na borda

function campoDeEstrelas(tamanho, raioDoGlobo) {
  const centro = tamanho / 2;
  const perto = raioDoGlobo + 8;
  const longe = centro * 1.42;            // canto do quadro
  const estrelas = [];
  for (let i = 0; i < ESTRELAS; i++) {
    const angulo = sorteio(i * 2.7) * Math.PI * 2;
    const distancia = perto + sorteio(i * 6.1) * (longe - perto);
    const x = centro + Math.cos(angulo) * distancia;
    const y = centro + Math.sin(angulo) * distancia;
    if (x < 0 || x > tamanho || y < 0 || y > tamanho) continue;
    estrelas.push({
      x, y,
      r: sorteio(i * 11.3) * 1.1 + 0.3,
      opacidade: (sorteio(i * 4.9) * 0.35 + 0.08).toFixed(2),
    });
  }
  return estrelas;
}

export default function GlobeD3({ mercados = [], selecionado, aoSelecionar, aoTocarFora, tamanho = 460 }) {
  const [mundo, setMundo] = useState(null);
  const [erro, setErro] = useState(false);
  const [arrastando, setArrastando] = useState(false);

  const svgRef = useRef(null);
  const esferaRef = useRef(null);
  const paisesRef = useRef(null);
  const malhaRef = useRef(null);
  const tooltipRef = useRef(null);
  const pontosRef = useRef(new Map());   // id do mercado → <g> no SVG
  // Onde cada ponto senta na órbita do seu país: { ordem, total }. Só os
  // países com mais de um ponto visível entram — e isso depende do FILTRO,
  // então recalcula quando `mercados` muda. Com só o dólar ligado nos EUA,
  // ele volta pro centro em vez de ficar numa órbita de um elemento só.
  const orbitaRef = useRef(new Map());
  // Centro de cada grupo, em pixel, recalculado a cada quadro: a projeção
  // muda com a rotação e com o zoom, então o centro muda junto.
  const centrosRef = useRef(new Map());

  const rotacaoRef = useRef([40, 10]);   // abre virado pro Brasil
  const zoomRef = useRef(1);
  const girandoRef = useRef(true);
  const arrastoRef = useRef(null);
  const retomarRef = useRef(null);
  const mercadosRef = useRef(mercados);
  mercadosRef.current = mercados;
  // os handlers de toque são registrados uma vez; sem os refs eles ficariam
  // com a versão antiga das funções
  const aoSelecionarRef = useRef(aoSelecionar);
  aoSelecionarRef.current = aoSelecionar;
  const aoTocarForaRef = useRef(aoTocarFora);
  aoTocarForaRef.current = aoTocarFora;

  // Mapa do mundo: topojson → GeoJSON uma vez só
  useEffect(() => {
    let vivo = true;
    fetch(MAPA)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("mapa"))))
      .then((topo) => { if (vivo) setMundo(feature(topo, topo.objects.countries)); })
      .catch(() => { if (vivo) setErro(true); });
    return () => { vivo = false; };
  }, []);

  // ── Desenho ────────────────────────────────────────────────
  // Uma projeção só, reaproveitada: mexer nela é mais barato que criar
  // outra a cada quadro.
  const projecaoRef = useRef(geoOrthographic().clipAngle(90));

  useEffect(() => {
    if (!mundo) return;
    const projecao = projecaoRef.current;
    const raioBase = (tamanho / 2) * FOLGA_DA_ESFERA;
    const caminho = geoPath(projecao);
    const malha = geoGraticule10();

    function desenhar() {
      const raio = raioBase * zoomRef.current;
      projecao.scale(raio).translate([tamanho / 2, tamanho / 2]).rotate(rotacaoRef.current);

      esferaRef.current?.setAttribute("r", String(raio));
      paisesRef.current?.setAttribute("d", caminho(mundo) || "");
      malhaRef.current?.setAttribute("d", caminho(malha) || "");

      const centro = [-rotacaoRef.current[0], -rotacaoRef.current[1]];

      // PRIMEIRA PASSADA: onde fica o centro de cada grupo.
      // É a média das posições projetadas dos membros VISÍVEIS — membro
      // que está atrás do globo não entra, senão o centro seria puxado por
      // um ponto que ninguém vê.
      const somas = new Map();
      for (const mercado of mercadosRef.current) {
        const orbita = orbitaRef.current.get(mercado.id);
        if (!orbita) continue;
        if (geoDistance([mercado.lng, mercado.lat], centro) >= Math.PI / 2) continue;
        const ponto = projecao([mercado.lng, mercado.lat]);
        if (!ponto) continue;
        const acc = somas.get(orbita.chave) || { x: 0, y: 0, n: 0 };
        acc.x += ponto[0]; acc.y += ponto[1]; acc.n += 1;
        somas.set(orbita.chave, acc);
      }
      centrosRef.current = new Map(
        [...somas.entries()].map(([k, a]) => [k, [a.x / a.n, a.y / a.n]]),
      );

      // SEGUNDA PASSADA: desenha cada ponto.
      for (const mercado of mercadosRef.current) {
        const no = pontosRef.current.get(mercado.id);
        if (!no) continue;
        // SUMIR NA BORDA, EM VEZ DE PISCAR.
        // O corte em PI/2 é a linha do horizonte do globo: antes dela o
        // ponto existia, depois sumia de uma vez. Com a bandeira, que é bem
        // maior que a bolinha, esse corte seco virava um pisca-pisca na
        // borda a cada volta. Agora os últimos ~11 graus são um
        // esmaecimento: o ícone entra e sai como quem dobra a esquina.
        const distancia = geoDistance([mercado.lng, mercado.lat], centro);
        const BORDA = Math.PI / 2;
        const FAIXA = 0.2;                 // rad (~11°) de transição
        if (distancia >= BORDA) { no.style.display = "none"; continue; }
        const xy = projecao([mercado.lng, mercado.lat]);
        if (!xy) { no.style.display = "none"; continue; }
        no.style.display = "";
        no.style.opacity = distancia > BORDA - FAIXA
          ? String(Math.max(0, (BORDA - distancia) / FAIXA).toFixed(2))
          : "1";

        // ÓRBITA EM VOLTA DO CENTRO DO GRUPO — e o "do grupo" é o conserto.
        //
        // Antes o deslocamento era aplicado a cada ponto em relação A SI
        // MESMO, e isso fazia a órbita brigar com a geografia. No Brasil:
        // Brasília fica ao NORTE de São Paulo; o IBOV (São Paulo) era
        // empurrado pra cima e o BRL (Brasília) pra baixo, então os dois
        // TROCAVAM DE LADO e vinham um na direção do outro. A distância
        // final era |separação geográfica − 2r|, e como a geográfica cresce
        // com o zoom e 2r era fixo, havia uma faixa de zoom em que os dois
        // se encontravam. Medido, com o ícone de 22px:
        //     zoom 1,0 → 22px   zoom 1,5 → 8px   zoom 2,0 → 6px
        // Era exatamente o "de longe parece OK, de perto fica ilegível".
        //
        // Girando em volta do CENTRO do grupo, os membros ficam sobre um
        // círculo e a distância entre vizinhos é a corda — não depende mais
        // de onde cada cidade está nem de quanto o globo cresceu.
        const orbita = orbitaRef.current.get(mercado.id);
        let destino = xy;
        if (orbita) {
          const centro = centrosRef.current.get(orbita.chave) || xy;
          // O raio cresce com o ZOOM: é uma fração do raio aparente do
          // globo, com piso na distância legível. Sem a fração, aproximar
          // aumentava o espaço entre as cidades e não entre os ícones, e a
          // órbita ficava proporcionalmente miúda.
          const porZoom = raio * FRACAO_ORBITA;
          const legivel = SEPARACAO_ALVO / (2 * Math.sin(Math.PI / orbita.total));
          const r = Math.min(Math.max(legivel, porZoom), raio * FRACAO_MAXIMA);
          // ordem 0 em 12h: o primeiro da lista fica ao norte (no Brasil, o
          // IBOV) e o segundo ao sul (o BRL). A ordem vem de
          // PONTOS_DO_GLOBO e é estável, então o arranjo não dança.
          const angulo = (orbita.ordem / orbita.total) * Math.PI * 2 - Math.PI / 2;
          destino = [centro[0] + Math.cos(angulo) * r, centro[1] + Math.sin(angulo) * r];
        }
        no.setAttribute("transform", `translate(${destino[0]}, ${destino[1]})`);

        // Brasília e São Paulo (ou Londres e Frankfurt) caem quase no mesmo
        // ponto: sem isso os rótulos ficam escritos um por cima do outro.
        const texto = no.querySelector("text");
        if (!texto) continue;
        // O rótulo sobe a partir da borda da bandeira, não do centro.
        texto.setAttribute("y", String(-(raioDaBandeira(tamanho) + 5)));
      }
    }

    let quadro;
    const passo = () => {
      if (girandoRef.current) rotacaoRef.current = [rotacaoRef.current[0] + GIRO_POR_QUADRO, rotacaoRef.current[1]];
      desenhar();
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(quadro);
      clearTimeout(retomarRef.current);
    };
  }, [mundo, tamanho, mercados]);

  // Quem divide país com quem, entre os mercados VISÍVEIS agora.
  useEffect(() => {
    const porPais = new Map();
    for (const m of mercados) {
      // Sem país (cripto) nunca orbita: é um ponto só, flutuando.
      const chave = m.pais && m.pais !== "Sem país" ? m.pais : `solo:${m.id}`;
      if (!porPais.has(chave)) porPais.set(chave, []);
      porPais.get(chave).push(m.id);
    }
    const mapa = new Map();
    for (const [chave, ids] of porPais.entries()) {
      if (ids.length < 2) continue;   // sozinho fica no lugar exato
      ids.forEach((id, ordem) => mapa.set(id, { ordem, total: ids.length, chave }));
    }
    orbitaRef.current = mapa;
  }, [mercados]);

  // ── Girar ──────────────────────────────────────────────────
  function pararDeGirar() {
    girandoRef.current = false;
    clearTimeout(retomarRef.current);
  }

  function retomarDepois() {
    clearTimeout(retomarRef.current);
    retomarRef.current = setTimeout(() => { girandoRef.current = true; }, PAUSA_APOS_ARRASTO);
  }

  function pegar(evento) {
    if (evento.pointerType === "touch") return;   // toque tem caminho próprio
    pararDeGirar();
    esconderTooltip();
    arrastoRef.current = { x: evento.clientX, y: evento.clientY, rotacao: rotacaoRef.current };
    setArrastando(true);
    evento.currentTarget.setPointerCapture?.(evento.pointerId);
  }

  function mover(evento) {
    if (evento.pointerType === "touch") return;
    const inicio = arrastoRef.current;
    // Arrasto e hover são coisas separadas: enquanto se gira o globo, o
    // tooltip não tem por que ficar piscando atrás do cursor.
    if (!inicio) { aoPassarPorCima(evento); return; }
    const lon = inicio.rotacao[0] + (evento.clientX - inicio.x) * GRAUS_POR_PIXEL;
    const lat = inicio.rotacao[1] - (evento.clientY - inicio.y) * GRAUS_POR_PIXEL;
    rotacaoRef.current = [lon, Math.max(-90, Math.min(90, lat))];
  }

  function soltar() {
    if (!arrastoRef.current) return;
    arrastoRef.current = null;
    setArrastando(false);
    retomarDepois();
  }

  // REDE DE SEGURANÇA DO ARRASTO.
  //
  // O arrasto usa setPointerCapture, que é o jeito certo: o elemento
  // continua recebendo os eventos mesmo com o cursor fora dele. Mas a
  // captura PODE SER CANCELADA pelo navegador sem avisar — é o que
  // acontece quando ele decide que o gesto é um arrastar de imagem ou uma
  // seleção de texto. Quando isso acontece o `pointerup` nunca chega,
  // `arrastoRef` fica preenchido e o globo PARA DE GIRAR pra sempre: era
  // esse o travamento relatado.
  //
  // Estes três ouvintes ficam no window, não no SVG, justamente porque o
  // evento pode nem passar pelo SVG. `soltar` sai na hora quando não há
  // arrasto em curso, então disparar à toa não custa nada.
  useEffect(() => {
    const largar = () => soltar();
    window.addEventListener("pointerup", largar);
    window.addEventListener("pointercancel", largar);
    // Trocar de aba com o botão apertado: o `pointerup` acontece noutra
    // janela e nunca chega aqui.
    window.addEventListener("blur", largar);
    return () => {
      window.removeEventListener("pointerup", largar);
      window.removeEventListener("pointercancel", largar);
      window.removeEventListener("blur", largar);
    };
  }, []);

  // ── Zoom ───────────────────────────────────────────────────
  function aplicarZoom(fator) {
    zoomRef.current = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoomRef.current * fator));
  }

  function naRoda(evento) {
    evento.preventDefault();
    pararDeGirar();
    aplicarZoom(evento.deltaY < 0 ? 1.08 : 1 / 1.08);
    retomarDepois();
  }


  // ── Toque (celular) ────────────────────────────────────────
  // Listeners nativos com { passive: false }: o React registra os eventos
  // de toque como passivos, e aí o preventDefault() é ignorado — a página
  // rolava por baixo do dedo em vez de o globo girar. Um dedo gira, dois
  // dedos dão zoom.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !mundo) return;

    let inicioX = null;
    let inicioY = null;
    let rotacaoNoToque = null;
    let distanciaEntreDedos = null;
    let comecouEm = 0;
    let arrastou = false;
    const raioBase = (tamanho / 2) * FOLGA_DA_ESFERA;

    const distancia = (toques) =>
      Math.hypot(toques[0].clientX - toques[1].clientX, toques[0].clientY - toques[1].clientY);

    function comecou(evento) {
      if (evento.touches.length === 2) {
        evento.preventDefault();
        pararDeGirar();
        inicioX = null;                        // dois dedos é pinça, não arrasto
        distanciaEntreDedos = distancia(evento.touches);
        return;
      }
      if (evento.touches.length === 1) {
        evento.preventDefault();
        pararDeGirar();
        esconderTooltip();
        inicioX = evento.touches[0].clientX;
        inicioY = evento.touches[0].clientY;
        comecouEm = Date.now();
        arrastou = false;
        // guarda a rotação do começo e soma o deslocamento TOTAL a cada
        // quadro: somar o deslocamento de cada evento acumula erro e treme
        rotacaoNoToque = [...rotacaoRef.current];
      }
    }

    function moveu(evento) {
      if (evento.touches.length === 2 && distanciaEntreDedos !== null) {
        evento.preventDefault();
        const agora = distancia(evento.touches);
        // afastar os dedos aproxima o globo; juntar, afasta
        const raioAgora = raioBase * zoomRef.current + (agora - distanciaEntreDedos) * 0.5;
        zoomRef.current = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, raioAgora / raioBase));
        distanciaEntreDedos = agora;
        return;
      }
      if (evento.touches.length === 1 && inicioX !== null) {
        evento.preventDefault();
        const dx = evento.touches[0].clientX - inicioX;
        const dy = evento.touches[0].clientY - inicioY;
        if (Math.hypot(dx, dy) > TOLERANCIA_DO_TOQUE) arrastou = true;
        const lat = rotacaoNoToque[1] - dy * SENSIBILIDADE_TOQUE;
        rotacaoRef.current = [
          rotacaoNoToque[0] + dx * SENSIBILIDADE_TOQUE,
          Math.max(-90, Math.min(90, lat)),
        ];
      }
    }

    function terminou(evento) {
      // Toque curto e parado é TOQUE, não arrasto: abre o card do ponto (ou
      // fecha o que estiver aberto, se o dedo caiu no vazio). Sem isto o
      // celular não abria nada — o preventDefault do arrasto engole o
      // clique sintético que o onClick dos pontos esperava.
      const dedo = evento?.changedTouches?.[0];
      const rapido = Date.now() - comecouEm < DURACAO_DO_TOQUE;
      if (dedo && inicioX !== null && !arrastou && rapido) {
        const area = svgRef.current?.getBoundingClientRect();
        if (area) {
          const alvo = pontoEm(dedo.clientX - area.left, dedo.clientY - area.top, RAIO_TOQUE);
          if (alvo) aoSelecionarRef.current?.(alvo.mercado, { x: alvo.x, y: alvo.y });
          else aoTocarForaRef.current?.();
        }
      }
      inicioX = null;
      inicioY = null;
      distanciaEntreDedos = null;
      retomarDepois();
    }

    svg.addEventListener("touchstart", comecou, { passive: false });
    svg.addEventListener("touchmove", moveu, { passive: false });
    svg.addEventListener("touchend", terminou);
    svg.addEventListener("touchcancel", terminou);
    return () => {
      svg.removeEventListener("touchstart", comecou);
      svg.removeEventListener("touchmove", moveu);
      svg.removeEventListener("touchend", terminou);
      svg.removeEventListener("touchcancel", terminou);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mundo, tamanho]);

  // ── Tooltip ────────────────────────────────────────────────
  // div solto por cima do SVG, com pointer-events:none: dentro do SVG ele
  // roubaria o cursor dos pontos e mudaria o layout a cada movimento.
  // Qual ponto está embaixo de (x, y), em coordenada do SVG
  function pontoEm(x, y, tolerancia = RAIO_HOVER) {
    for (const mercado of mercadosRef.current) {
      const no = pontosRef.current.get(mercado.id);
      if (!no || no.style.display === "none") continue;
      const [px, py] = (no.getAttribute("transform") || "")
        .replace(/[^\d.,-]/g, "").split(",").map(Number);
      if (Math.hypot(px - x, py - y) <= tolerancia) return { mercado, x: px, y: py };
    }
    return null;
  }

  function aoPassarPorCima(evento) {
    const area = svgRef.current?.getBoundingClientRect();
    const dica = tooltipRef.current;
    if (!area || !dica) return;
    const x = evento.clientX - area.left;
    const y = evento.clientY - area.top;

    const achado = pontoEm(x, y)?.mercado || null;
    if (!achado) { esconderTooltip(); return; }
    dica.textContent = `${achado.categoria === "acao" ? achado.nome : achado.sigla} · ${achado.cidade}`;
    dica.style.transform = `translate3d(${x + 14}px, ${y - 10}px, 0)`;
    dica.style.opacity = "1";
  }

  function esconderTooltip() {
    const dica = tooltipRef.current;
    if (dica) dica.style.opacity = "0";
  }

  const estrelas = campoDeEstrelas(tamanho, (tamanho / 2) * FOLGA_DA_ESFERA);

  if (erro) {
    return (
      <div className="globo-erro" style={{ width: tamanho, height: tamanho }}>
        Não foi possível carregar o mapa do mundo.
      </div>
    );
  }
  if (!mundo) {
    return <div className="globo-carregando" style={{ width: tamanho, height: tamanho }} aria-hidden="true" />;
  }

  return (
    <div className="globo-palco" style={{ width: tamanho, height: tamanho }}>
      <svg
        ref={svgRef}
        className="globo"
        width={tamanho}
        height={tamanho}
        viewBox={`0 0 ${tamanho} ${tamanho}`}
        role="img"
        aria-label="Globo com as principais bolsas do mundo"
        onPointerDown={pegar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onPointerLeave={() => { soltar(); esconderTooltip(); }}
        onWheel={naRoda}
        // userSelect e WebkitUserDrag: sem eles o navegador interpreta o
        // gesto como selecionar texto ou arrastar imagem, CANCELA a captura
        // do ponteiro, e o globo trava (ver a rede de segurança acima).
        // O menu de contexto some pelo mesmo motivo: abrir no meio do
        // arrasto engole o pointerup.
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        style={{
          touchAction: "none",
          cursor: arrastando ? "grabbing" : "grab",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitUserDrag: "none",
        }}
      >
        <defs>
          {/* luz vinda de cima à esquerda, pra a esfera não parecer um disco */}
          <radialGradient id="globo-halo" cx="38%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#112240" />
            <stop offset="100%" stopColor="#040c18" />
          </radialGradient>
        </defs>

        <g className="globo-estrelas" pointerEvents="none">
          {estrelas.map((e, i) => (
            <circle key={i} cx={e.x} cy={e.y} r={e.r} fill={`rgba(190, 215, 255, ${e.opacidade})`} />
          ))}
        </g>

        <circle ref={esferaRef} className="globo-esfera" cx={tamanho / 2} cy={tamanho / 2} r={tamanho / 2} fill="url(#globo-halo)" stroke={BORDAS} strokeWidth="1" />
        {/* malha de latitude/longitude — cor no CSS, que muda com o tema */}
        <path ref={malhaRef} className="globo-malha" fill="none" />
        <path ref={paisesRef} fill={PAISES} stroke={BORDAS} strokeWidth="0.5" />

        {mercados.map((mercado) => {
          const ativo = selecionado?.id === mercado.id;
          // moeda é ponto menor: são cinco e não devem poluir o mapa
          const raio = mercado.categoria === "moeda" ? 3 : 4;
          // Bandeira do país, ou símbolo pros dois mercados sem país
          // (cripto e commodities). Null cai no ponto colorido de antes —
          // nenhum mercado está nesse caso hoje, mas um país novo no
          // catálogo apareceria como ponto em vez de sumir.
          const bandeira = desenhoDoMercado(mercado);
          return (
            <g
              key={mercado.id}
              ref={(no) => {
                if (no) pontosRef.current.set(mercado.id, no);
                else pontosRef.current.delete(mercado.id);
              }}
              className="globo-ponto"
              style={{ display: "none" }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                const [x, y] = (e.currentTarget.getAttribute("transform") || "")
                  .replace(/[^\d.,-]/g, "").split(",").map(Number);
                aoSelecionar?.(mercado, { x, y });
              }}
              role="button"
              tabIndex={0}
              aria-label={`${mercado.categoria === "acao" ? mercado.nome : mercado.sigla} — ${mercado.cidade}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  const [x, y] = (e.currentTarget.getAttribute("transform") || "")
                    .replace(/[^\d.,-]/g, "").split(",").map(Number);
                  aoSelecionar?.(mercado, { x, y });
                }
              }}
            >
              {/* alvo invisível: o ponto da moeda tem raio 3 e o globo gira
                  enquanto se mira — clicar nele a olho nu seria sorte */}
              <circle r={RAIO_TOQUE} fill="transparent" />
              <circle r={(ativo ? raio + 1.5 : raio) * 2.25} fill={mercado.cor} opacity="0.18" />
              {/* BANDEIRA DO PAÍS no lugar da bolinha colorida.
                  Desenhada numa caixa de 24x24 (ver lib/bandeirasGlobo.jsx)
                  e trazida pro tamanho do ícone aqui. O aro usa a cor da
                  categoria — é ela que continua dizendo se o ponto é moeda,
                  índice, ação ou cripto, informação que a bandeira sozinha
                  não dá: quatro mercados dos EUA teriam a MESMA bandeira. */}
              {bandeira ? (
                <g className="globo-icone">
                  <clipPath id={`recorte-${mercado.id}`}>
                    <circle r={raioDaBandeira(tamanho)} />
                  </clipPath>
                  <g clipPath={`url(#recorte-${mercado.id})`}>
                    <g transform={`translate(${-raioDaBandeira(tamanho)}, ${-raioDaBandeira(tamanho)}) scale(${(raioDaBandeira(tamanho) * 2) / 24})`}>
                      {bandeira}
                    </g>
                  </g>
                  <circle r={raioDaBandeira(tamanho)} fill="none"
                          stroke={BORDA_POR_CATEGORIA[mercado.categoria] || mercado.cor}
                          strokeWidth={ativo ? 2.5 : 1.8} />
                </g>
              ) : (
                <circle r={ativo ? raio + 1.5 : raio} fill={mercado.cor} stroke={OCEANO} strokeWidth="1" />
              )}
              <text y={-ALTURA_DO_ROTULO} textAnchor="middle" fill={mercado.cor} fontSize="10" fontWeight="700">
                {mercado.codigo || mercado.sigla}
              </text>
            </g>
          );
        })}
      </svg>

      <div ref={tooltipRef} className="globo-dica" aria-hidden="true" />
    </div>
  );
}

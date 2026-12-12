import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BANDEIRAS, SIMBOLOS, desenhoDoMercado } from '../lib/bandeirasGlobo.jsx';
// PONTOS_DO_GLOBO, não PONTOS_DO_GLOBO: a segunda tem só os 6 índices,
// e é a primeira que o globo desenha (ver GloboMercados.jsx:79). Minha
// versão inicial testava a lista errada e dava por coberto o que não
// estava — justamente cripto e commodities.
import { PONTOS_DO_GLOBO } from '../lib/mercadosGlobais.js';

const ler = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');

describe('bandeiras do globo', () => {
  // A garantia que importa: se alguém acrescentar um mercado num país novo
  // sem desenhar a bandeira, o teste acusa antes de virar ponto sem ícone.
  it('todo mercado do catálogo tem bandeira ou símbolo', () => {
    const sem = PONTOS_DO_GLOBO.filter((m) => !desenhoDoMercado(m));
    expect(sem.map((m) => `${m.id} (${m.pais})`)).toEqual([]);
  });

  it('cobre os sete países do catálogo', () => {
    const paises = [...new Set(PONTOS_DO_GLOBO.map((m) => m.pais))]
      .filter((p) => p && p !== 'Sem país');
    for (const p of paises) {
      expect(BANDEIRAS[p], `falta a bandeira de ${p}`).toBeTruthy();
    }
  });

  it('cripto não tem país, então usa símbolo — é o único assim', () => {
    const semPais = PONTOS_DO_GLOBO.filter((m) => m.pais === 'Sem país');
    expect(semPais.map((m) => m.id)).toEqual(['cripto']);
    expect(SIMBOLOS.cripto).toBeTruthy();
  });

  // commodities É a CME, de Chicago, e portanto TEM país (Estados Unidos).
  // O símbolo de ouro sobrepõe a bandeira de propósito: os EUA já têm
  // quatro pontos no globo, e mais uma bandeira igual ali não diria nada —
  // o ouro diz o que se negocia. É escolha de leitura, não falta de dado.
  it('commodities troca a bandeira dos EUA pelo símbolo de ouro, de propósito', () => {
    const cme = PONTOS_DO_GLOBO.find((m) => m.id === 'commodities');
    expect(cme.pais).toBe('Estados Unidos');
    expect(desenhoDoMercado(cme)).toBe(SIMBOLOS.commodities);
    expect(desenhoDoMercado(cme)).not.toBe(BANDEIRAS['Estados Unidos']);
  });

  it('Hong Kong reaproveita a bandeira da China, não fica sem', () => {
    expect(BANDEIRAS['China (Hong Kong)']).toBe(BANDEIRAS['China']);
  });
});

describe('o globo desenha e separa os ícones', () => {
  const fonte = ler('src/components/GlobeD3.jsx');

  it('usa a bandeira no lugar da bolinha colorida', () => {
    expect(fonte).toContain('desenhoDoMercado');
    expect(fonte).toMatch(/clipPath/);
  });

  // O aro é o que distingue quatro mercados dos EUA, que têm a MESMA
  // bandeira: dólar de índice de commodity. Sem ele a categoria se perde.
  it('o aro tem cor por categoria, e as quatro estão mapeadas', () => {
    expect(fonte).toMatch(/BORDA_POR_CATEGORIA/);
    for (const cat of ['indice', 'moeda', 'acao', 'outro']) {
      expect(fonte, `falta a cor de ${cat}`).toMatch(new RegExp(`${cat}:\\s*"#`));
    }
  });

  it('o alvo de clique é de 44px, o mínimo de acessibilidade', () => {
    const toque = Number(fonte.match(/const RAIO_TOQUE = (\d+)/)[1]);
    const hover = Number(fonte.match(/const RAIO_HOVER = (\d+)/)[1]);
    expect(toque * 2).toBeGreaterThanOrEqual(44);
    expect(hover * 2).toBeGreaterThanOrEqual(44);   // antes era 28 no mouse
    expect(fonte).toMatch(/<circle r=\{RAIO_TOQUE\} fill="transparent"/);
  });

  it('mercados do mesmo país se espalham numa órbita', () => {
    expect(fonte).toMatch(/orbitaRef/);
    expect(fonte).toMatch(/Math\.cos\(angulo\)/);
    expect(fonte).toMatch(/Math\.sin\(angulo\)/);
  });

  // ESTE É O GUARDA DO BUG DO SCROLL.
  // Uma versão antiga empurrava o ícone pra cima em passos FIXOS de 26px.
  // Quando a página rola, o globo é remedido menor por um instante — e um
  // raio em pixel fixo joga a bandeira pra fora da esfera. O raio tem de
  // ter teto proporcional ao globo.
  it('o raio da órbita tem teto proporcional ao globo', () => {
    expect(fonte).toMatch(/raio \* FRACAO_MAXIMA/);
    expect(fonte).not.toMatch(/desvio \+=/);     // a pilha vertical não voltou
    const fracao = Number(fonte.match(/const FRACAO_MAXIMA = ([\d.]+)/)[1]);
    expect(fracao).toBeGreaterThan(0);
    expect(fracao).toBeLessThan(0.35);           // dentro da esfera, com folga
  });

  // A DISTÂNCIA É A ESCOLHA; o raio sai dela. Antes o raio era fixo e a
  // distância era consequência — e invertida: quanto mais mercados no
  // país, mais perto ficavam (25px com quatro, nos EUA).
  it('a separação entre vizinhos é a mesma com 2, 3 ou 4 ícones', () => {
    const alvo = Number(fonte.match(/const SEPARACAO_ALVO = (\d+)/)[1]);
    expect(alvo).toBe(50);
    expect(fonte).toMatch(/2 \* Math\.sin\(Math\.PI \/ orbita\.total\)/);

    // A fórmula do arquivo, aplicada aqui: corda = 2·r·sen(π/n) com
    // r = alvo / (2·sen(π/n)) tem de devolver o alvo pra qualquer n.
    for (const n of [2, 3, 4, 5]) {
      const r = alvo / (2 * Math.sin(Math.PI / n));
      const corda = 2 * r * Math.sin(Math.PI / n);
      expect(Math.round(corda)).toBe(alvo);
    }
  });

  it('o raio necessário cabe dentro do teto, até com 4 ícones', () => {
    const alvo = Number(fonte.match(/const SEPARACAO_ALVO = (\d+)/)[1]);
    const fracao = Number(fonte.match(/const FRACAO_MAXIMA = ([\d.]+)/)[1]);
    const raioDoGlobo = 207;   // globo de 460px com a folga da esfera
    const precisoCom4 = alvo / (2 * Math.sin(Math.PI / 4));
    // Se não coubesse, o teto cortaria e a separação viria menor que a
    // pedida — o teste existe pra avisar se alguém subir o alvo demais.
    expect(precisoCom4).toBeLessThanOrEqual(raioDoGlobo * fracao);
  });

  it('país com um mercado visível só não entra em órbita', () => {
    // `if (ids.length < 2) continue` — com o filtro deixando um ponto só
    // naquele país, ele volta pro lugar exato em vez de orbitar sozinho.
    expect(fonte).toMatch(/ids\.length < 2/);
  });

  it('some com esmaecimento na borda, não de uma vez', () => {
    expect(fonte).toMatch(/style\.opacity/);
    expect(fonte).toMatch(/BORDA - FAIXA/);
  });

  // Billboarding não existe aqui, e é bom que o teste registre o porquê:
  // d3.geoOrthographic projeta pra 2D, então o ícone é um elemento SVG
  // plano — nunca "de lado". Three.js não entra no projeto.
  it('não há Three.js: a projeção é 2D e o ícone já encara o usuário', () => {
    const pkg = JSON.parse(ler('package.json'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(deps.three).toBeUndefined();
    expect(deps['@deck.gl/core']).toBeUndefined();
    expect(fonte).toContain('geoOrthographic');
  });
});

// ── O GLOBO NÃO PODE TRAVAR ──
// O arrasto usa setPointerCapture, que é o certo. Mas o navegador CANCELA
// a captura quando decide que o gesto é arrastar imagem ou selecionar
// texto — e aí o pointerup nunca chega, o estado de arrasto fica preso e a
// rotação automática morre. Estes testes travam as quatro defesas.
describe('o arrasto do globo sempre solta', () => {
  const fonte = ler('src/components/GlobeD3.jsx');

  it('ouve pointerup no window, não só no SVG', () => {
    // No SVG não basta: o evento pode nem passar por ele.
    expect(fonte).toMatch(/window\.addEventListener\("pointerup"/);
    expect(fonte).toMatch(/window\.addEventListener\("pointercancel"/);
  });

  it('solta também ao trocar de aba com o botão apertado', () => {
    expect(fonte).toMatch(/window\.addEventListener\("blur"/);
  });

  it('remove os três ouvintes ao desmontar', () => {
    for (const ev of ['pointerup', 'pointercancel', 'blur']) {
      expect(fonte, `${ev} fica vazando`).toMatch(
        new RegExp(`window\\.removeEventListener\\("${ev}"`));
    }
  });

  it('impede o navegador de transformar o gesto em arrastar ou selecionar', () => {
    expect(fonte).toMatch(/userSelect:\s*"none"/);
    expect(fonte).toMatch(/WebkitUserDrag:\s*"none"/);
    expect(fonte).toMatch(/onDragStart=\{\(e\) => e\.preventDefault\(\)\}/);
    expect(fonte).toMatch(/onContextMenu=\{\(e\) => e\.preventDefault\(\)\}/);
  });

  // `soltar` chama retomarDepois(): sem isso o globo soltaria o arrasto
  // mas ficaria parado, que é metade do bug.
  it('soltar retoma a rotação automática', () => {
    const corpo = fonte.match(/function soltar\(\)\s*\{[^}]*\}/)[0];
    expect(corpo).toMatch(/retomarDepois\(\)/);
    expect(corpo).toMatch(/arrastoRef\.current = null/);
  });

  it('soltar é inofensivo quando não há arrasto em curso', () => {
    const corpo = fonte.match(/function soltar\(\)\s*\{[^}]*\}/)[0];
    expect(corpo).toMatch(/if \(!arrastoRef\.current\) return/);
  });
});

// ── O ZOOM NÃO PODE COLAR OS ÍCONES ──
describe('separação dos ícones sob zoom', () => {
  const fonte = ler('src/components/GlobeD3.jsx');

  // A CAUSA DO BUG: o deslocamento era aplicado a cada ponto em relação a
  // SI MESMO. Brasília fica ao norte de São Paulo, então o IBOV subia e o
  // BRL descia — os dois trocavam de lado e vinham um na direção do outro.
  // A distância era |separação geográfica − 2r|, e a geográfica cresce com
  // o zoom: havia uma faixa em que os dois se encontravam.
  it('a órbita gira em volta do CENTRO do grupo, não de cada ponto', () => {
    expect(fonte).toMatch(/centrosRef/);
    expect(fonte).toMatch(/centro\[0\] \+ Math\.cos\(angulo\)/);
    // o jeito antigo não pode voltar
    expect(fonte).not.toMatch(/xy\[0\] \+ dx/);
  });

  it('o centro ignora membro escondido atrás do globo', () => {
    // senão o centro seria puxado por um ponto que ninguém vê
    const passada = fonte.match(/PRIMEIRA PASSADA[\s\S]*?centrosRef\.current = new Map/)[0];
    expect(passada).toMatch(/geoDistance/);
  });

  it('o raio da órbita cresce com o zoom, com piso legível', () => {
    expect(fonte).toMatch(/raio \* FRACAO_ORBITA/);
    expect(fonte).toMatch(/Math\.max\(legivel, porZoom\)/);
  });

  // A conta do arquivo, reproduzida sobre a faixa de zoom que EXISTE
  // (ZOOM_MIN a ZOOM_MAX) e os dois tamanhos de globo.
  const constantes = () => ({
    alvo: Number(fonte.match(/const SEPARACAO_ALVO = (\d+)/)[1]),
    fracao: Number(fonte.match(/const FRACAO_ORBITA = ([\d.]+)/)[1]),
    teto: Number(fonte.match(/const FRACAO_MAXIMA = ([\d.]+)/)[1]),
    zMin: Number(fonte.match(/const ZOOM_MIN = ([\d.]+)/)[1]),
    zMax: Number(fonte.match(/const ZOOM_MAX = ([\d.]+)/)[1]),
  });
  const distancia = (raio, n, c) => {
    const legivel = c.alvo / (2 * Math.sin(Math.PI / n));
    const r = Math.min(Math.max(legivel, raio * c.fracao), raio * c.teto);
    return 2 * r * Math.sin(Math.PI / n);
  };

  it('os ícones NUNCA se sobrepõem, em zoom nenhum e em tela nenhuma', () => {
    const c = constantes();
    const ICONE = 28;   // o maior dos dois (desktop); no celular é 22
    for (const base of [207, 126]) {          // globo de 460px e de 280px
      for (const zoom of [c.zMin, 1, 1.5, 2, c.zMax]) {
        for (const n of [2, 3, 4]) {
          expect(Math.round(distancia(base * zoom, n, c)),
            `globo ${base * 2}px, zoom ${zoom}, ${n} ícones`).toBeGreaterThan(ICONE);
        }
      }
    }
  });

  it('no globo do desktop, entrega os 50px pedidos', () => {
    const c = constantes();
    for (const zoom of [1, 1.5, 2, c.zMax]) {
      for (const n of [2, 3, 4]) {
        expect(Math.round(distancia(207 * zoom, n, c)),
          `zoom ${zoom}, ${n} ícones`).toBeGreaterThanOrEqual(c.alvo);
      }
    }
  });

  it('aproximar AFASTA os ícones, nunca aproxima', () => {
    const c = constantes();
    for (const n of [2, 3, 4]) {
      let anterior = 0;
      for (const zoom of [c.zMin, 1, 1.5, 2, c.zMax]) {
        const d = distancia(207 * zoom, n, c);
        expect(d, `${n} ícones, zoom ${zoom}`).toBeGreaterThanOrEqual(anterior - 0.001);
        anterior = d;
      }
    }
  });

  it('ícone de 28px no desktop e 22px no celular, hitbox 44 nos dois', () => {
    expect(fonte).toMatch(/tamanho >= GLOBO_GRANDE \? 14 : 11/);
    const toque = Number(fonte.match(/const RAIO_TOQUE = (\d+)/)[1]);
    expect(toque * 2).toBe(44);
  });
});

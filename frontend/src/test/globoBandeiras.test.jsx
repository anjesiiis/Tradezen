import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BANDEIRAS, SIMBOLOS, desenhoDoMercado } from '../lib/bandeirasGlobo.jsx';
// PONTOS_DO_GLOBO, não PONTOS_DO_GLOBO: a segunda tem só os 6 índices,
// e é a primeira que o globo desenha (ver GloboMercados.jsx:79). Minha
// versão inicial testava a lista errada e dava por coberto o que não
// estava — justamente cripto e commodities.
import { PONTOS_DO_GLOBO, agruparPorPais } from '../lib/mercadosGlobais.js';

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

  // O aro colorido é o que distingue quatro mercados dos EUA, que têm a
  // MESMA bandeira. Sem ele, a cor da categoria se perde.
  it('mantém o aro na cor da categoria em volta da bandeira', () => {
    expect(fonte).toMatch(/stroke=\{mercado\.cor\}/);
  });

  it('o alvo de clique é de 44px, o mínimo de acessibilidade', () => {
    const toque = Number(fonte.match(/const RAIO_TOQUE = (\d+)/)[1]);
    const hover = Number(fonte.match(/const RAIO_HOVER = (\d+)/)[1]);
    expect(toque * 2).toBeGreaterThanOrEqual(44);
    expect(hover * 2).toBeGreaterThanOrEqual(44);   // antes era 28 no mouse
    expect(fonte).toMatch(/<circle r=\{RAIO_TOQUE\} fill="transparent"/);
  });

  it('ícone colado em ícone é afastado', () => {
    expect(fonte).toMatch(/const SEPARACAO_MINIMA = \d+/);
    expect(fonte).toMatch(/desvio \+= SEPARACAO_MINIMA/);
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

// ── UM ÍCONE POR PAÍS ──
describe('agrupamento por país', () => {
  const porId = (g) => g.map((x) => x.id).sort();

  it('junta os 3 pontos do Brasil e os 4 dos EUA num só de cada', () => {
    const g = agruparPorPais(PONTOS_DO_GLOBO);
    expect(PONTOS_DO_GLOBO).toHaveLength(15);
    expect(g).toHaveLength(9);
    const brasil = g.filter((x) => x.pais === 'Brasil');
    const eua = g.filter((x) => x.pais === 'Estados Unidos');
    expect(brasil).toHaveLength(1);
    expect(eua).toHaveLength(1);
  });

  // A bolsa é um lugar de verdade; "BRL" está em Brasília, onde fica o
  // Banco Central e não a bolsa. O ícone do Brasil tem de cair em São Paulo.
  it('o grupo fica na BOLSA, não na capital', () => {
    const [brasil] = agruparPorPais(PONTOS_DO_GLOBO).filter((x) => x.pais === 'Brasil');
    expect(brasil.cidade).toBe('São Paulo');
    expect(brasil.categoria).toBe('indice');
    const [eua] = agruparPorPais(PONTOS_DO_GLOBO).filter((x) => x.pais === 'Estados Unidos');
    expect(eua.cidade).toBe('Nova York');
  });

  it('o rótulo lista os mercados daquele país', () => {
    const [brasil] = agruparPorPais(PONTOS_DO_GLOBO).filter((x) => x.pais === 'Brasil');
    expect(brasil.rotuloGrupo).toBe('Brasil — IBOV · BRL · B3');
  });

  // Esta é a garantia que mantém os filtros laterais vivos.
  it('filtrar ANTES de agrupar: o rótulo encolhe e o país sem nada some', () => {
    const semMoeda = PONTOS_DO_GLOBO.filter((m) => m.categoria !== 'moeda');
    const g = agruparPorPais(semMoeda);

    const [brasil] = g.filter((x) => x.pais === 'Brasil');
    expect(brasil.rotuloGrupo).toBe('Brasil — IBOV · B3');   // BRL saiu

    // Zona do Euro e China só tinham moeda: somem por inteiro
    expect(g.find((x) => x.pais === 'Zona do Euro')).toBeUndefined();
    expect(g.find((x) => x.pais === 'China')).toBeUndefined();
    expect(g).toHaveLength(7);
  });

  it('país com um ponto só volta inteiro, sem virar grupo', () => {
    const g = agruparPorPais(PONTOS_DO_GLOBO);
    const japao = g.find((x) => x.pais === 'Japão');
    expect(japao.rotuloGrupo).toBeUndefined();
    expect(japao.agrupados).toBeUndefined();
  });

  it('cripto não tem país e não se junta a ninguém', () => {
    const g = agruparPorPais(PONTOS_DO_GLOBO);
    const cripto = g.find((x) => x.id === 'cripto');
    expect(cripto).toBeTruthy();
    expect(cripto.agrupados).toBeUndefined();
  });

  // Zona do Euro e Alemanha caem os dois em Frankfurt, mas são países
  // diferentes com bandeiras diferentes: continuam separados, e quem
  // resolve a sobreposição é a separação de ícones do globo.
  it('Zona do Euro e Alemanha não se fundem, apesar da mesma cidade', () => {
    const g = agruparPorPais(PONTOS_DO_GLOBO);
    expect(g.find((x) => x.pais === 'Zona do Euro')).toBeTruthy();
    expect(g.find((x) => x.pais === 'Alemanha')).toBeTruthy();
  });

  it('o representante volta inteiro: o popup segue recebendo um mercado de verdade', () => {
    const [brasil] = agruparPorPais(PONTOS_DO_GLOBO).filter((x) => x.pais === 'Brasil');
    for (const campo of ['id', 'lat', 'lng', 'cor', 'categoria', 'indice', 'sigla']) {
      expect(brasil[campo], `faltou ${campo}`).toBeDefined();
    }
  });
});

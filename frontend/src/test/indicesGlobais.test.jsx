import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ListaPopulares, { CABECALHOS } from '../components/ListaPopulares.jsx';
import { juntarPorTicker, esquecerCategorias } from '../lib/categoriasDaLista.js';
import { ordemPadrao, ordenar } from '../lib/ordenarLista.js';
import { PONTOS_DO_GLOBO } from '../lib/mercadosGlobais.js';
import { BANDEIRAS as BANDEIRAS_GLOBO } from '../lib/bandeirasGlobo.jsx';
import { CSS } from '../styles/appCss.js';

const ler = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const CATALOGO = ler('../backend/ativos.py');

const ativo = (ticker, simbolo, extra = {}) => ({
  ticker, simbolo, nome: simbolo, mercado: 'INDICE',
  preco: 100, variacao: 1, variacao_pct: 1, volume: 1000, atualizado_em: Date.now(),
  ...extra,
});

// A aba de índices busca a categoria ao abrir. O fetch é mockado: o teste
// nunca depende do backend.
function montar(mercado, daCategoria = []) {
  global.fetch = vi.fn(async () => ({
    ok: true,
    json: async () => ({ status: 'ok', dados: daCategoria }),
  }));
  return render(<ListaPopulares mercado={mercado} abrirAtivo={() => {}} />);
}

const irPara = (rotulo) => fireEvent.click(screen.getByRole('tab', { name: rotulo }));
const simbolos = () => [...document.querySelectorAll('.lpop-simbolo')].map((s) => s.textContent);

beforeEach(() => { esquecerCategorias(); });

describe('Os índices novos entraram no catálogo', () => {
  // Cada um foi medido direto no Yahoo antes de entrar (13/12/2026).
  const NOVOS = [
    ['000001.SS', 'SSEC'], ['^KS11', 'KOSPI'], ['^BSESN', 'SENSEX'], ['^AXJO', 'AXJO'],
    ['^IBEX', 'IBEX'], ['FTSEMIB.MI', 'FTSEMIB'], ['^GSPTSE', 'GSPTSE'], ['^MXX', 'MXX'],
  ];

  it.each(NOVOS)('%s está no catálogo como %s', (ticker, simbolo) => {
    expect(CATALOGO).toContain(`"ticker": "${ticker}"`);
    expect(CATALOGO).toContain(`"simbolo": "${simbolo}"`);
  });

  it('os que já existiam ganharam sigla de verdade no lugar do ticker cru', () => {
    // ^FCHI e ^STOXX50E apareciam na tabela com o próprio ticker no lugar
    // da sigla; ^N225 aparecia como NIKKEI.
    expect(CATALOGO).toContain('"ticker": "^FCHI", "nome": "CAC 40", "simbolo": "CAC"');
    expect(CATALOGO).toContain('"simbolo": "STOXX50E"');
    expect(CATALOGO).toContain('"ticker": "^N225", "nome": "Nikkei 225", "simbolo": "N225"');
  });

  it('NENHUM índice NOVO entrou no resumo da home', () => {
    // O /mercado monta a lista inteira a cada aquecimento, de 6 em 6, com
    // repescagem em SEQUÊNCIA. Pendurar 21 índices ali dobraria o custo de
    // toda abertura da home — e foi esse caminho que travou o servidor.
    //
    // Os 5 que já estavam no resumo CONTINUAM: tirá-los esvaziaria a aba
    // no primeiro instante, antes de a categoria chegar. O que este teste
    // trava é que o número não cresceu.
    const bloco = CATALOGO.slice(CATALOGO.indexOf('# ── ÍNDICES'), CATALOGO.indexOf('# ── AÇÕES'));
    const comResumo = [...bloco.matchAll(/"mercado": "INDICE".*?"resumo": True/g)];
    expect(comResumo.map((m) => m[0].match(/"simbolo": "([^"]+)"/)?.[1]).filter(Boolean)).toEqual([]);
    expect(comResumo).toHaveLength(5);
    for (const t of ['SSEC', 'KOSPI', 'SENSEX', 'AXJO', 'IBEX', 'FTSEMIB', 'GSPTSE', 'MXX']) {
      const linha = bloco.split('\n').find((l) => l.includes(`"simbolo": "${t}"`));
      expect(linha, t).toContain('"resumo": False');
    }
  });

  it('o Merval ficou de fora, e está escrito por quê', () => {
    // Medido: zero fechamentos em 5d e em 1mo, UM ponto em 1 ano.
    expect(CATALOGO).not.toContain('"ticker": "^MERV"');
    expect(CATALOGO).toContain('^MERV (Merval, Argentina)');
  });
});

describe('A aba de índices busca a categoria quando abre', () => {
  it('não pede nada enquanto a aba não é aberta', async () => {
    montar([ativo('PETR4.SA', 'PETR4', { mercado: 'B3' })]);

    // A aba que abre é "Ações", que não tem categoria própria.
    await waitFor(() => expect(global.fetch).not.toHaveBeenCalled());
  });

  it('ao abrir "Índices", pede a categoria e junta com o que já tinha', async () => {
    montar(
      [ativo('^BVSP', 'IBOV')],
      [ativo('^N225', 'N225'), ativo('^HSI', 'HSI'), ativo('^IBEX', 'IBEX')],
    );

    irPara('Índices');

    await waitFor(() => expect(simbolos()).toContain('N225'));
    expect(String(global.fetch.mock.calls[0][0])).toContain('/mercado/categoria/INDICE');
    // O que veio do /mercado continua na lista: nada é substituído.
    expect(simbolos()).toContain('IBOV');
    expect(simbolos()).toEqual(expect.arrayContaining(['HSI', 'IBEX']));
  });

  it('a categoria ganha do resumo quando o ticker está nos dois', () => {
    const doResumo = [ativo('^BVSP', 'IBOV', { preco: 100 })];
    const daCategoria = [ativo('^BVSP', 'IBOV', { preco: 165174 })];

    const juntos = juntarPorTicker(doResumo, daCategoria);

    // A categoria foi buscada agora; o resumo pode ser de 5 minutos atrás.
    expect(juntos).toHaveLength(1);
    expect(juntos[0].preco).toBe(165174);
  });

  it('categoria que não respondeu não apaga o que já estava na tela', async () => {
    global.fetch = vi.fn(async () => { throw new Error('rede'); });
    render(<ListaPopulares mercado={[ativo('^BVSP', 'IBOV')]} abrirAtivo={() => {}} />);

    irPara('Índices');

    await waitFor(() => expect(simbolos()).toEqual(['IBOV']));
  });
});

describe('Ordenar clicando no cabeçalho', () => {
  const LISTA = [
    ativo('^A', 'AAA', { preco: 10, variacao_pct: 1, volume: 300 }),
    ativo('^B', 'BBB', { preco: 30, variacao_pct: -5, volume: 100 }),
    ativo('^C', 'CCC', { preco: 20, variacao_pct: 3, volume: 200 }),
  ];

  it('a ordem padrão é por quem mais se mexeu hoje', () => {
    // Amplitude, não direção: -5% se mexeu mais que +3%.
    expect(ordemPadrao(LISTA).map((a) => a.simbolo)).toEqual(['BBB', 'CCC', 'AAA']);
  });

  it('clicar em Último ordena do maior pro menor, e de novo inverte', async () => {
    montar(LISTA.map((a) => ({ ...a, mercado: 'INDICE' })));
    irPara('Índices');
    await waitFor(() => expect(simbolos()).toHaveLength(3));

    fireEvent.click(screen.getByRole('button', { name: /Último/ }));
    expect(simbolos()).toEqual(['BBB', 'CCC', 'AAA']);

    fireEvent.click(screen.getByRole('button', { name: /Último/ }));
    expect(simbolos()).toEqual(['AAA', 'CCC', 'BBB']);
  });

  it('o terceiro clique volta pra ordem padrão', async () => {
    montar(LISTA.map((a) => ({ ...a, mercado: 'INDICE' })));
    irPara('Índices');
    await waitFor(() => expect(simbolos()).toHaveLength(3));
    const botao = () => screen.getByRole('button', { name: /Vol\./ });

    fireEvent.click(botao());
    expect(simbolos()).toEqual(['AAA', 'CCC', 'BBB']);
    fireEvent.click(botao());
    fireEvent.click(botao());

    // Sem essa saída não haveria como desfazer uma ordenação.
    expect(simbolos()).toEqual(['BBB', 'CCC', 'AAA']);
  });

  it('a coluna ativa se anuncia pro leitor de tela', async () => {
    montar(LISTA.map((a) => ({ ...a, mercado: 'INDICE' })));
    irPara('Índices');
    await waitFor(() => expect(simbolos()).toHaveLength(3));

    fireEvent.click(screen.getByRole('button', { name: /Var\. %/ }));

    const th = [...document.querySelectorAll('th')].find((e) => e.textContent.includes('Var. %'));
    expect(th).toHaveAttribute('aria-sort', 'descending');
  });

  it('ativo SEM o número da coluna vai pro fim nos dois sentidos', () => {
    const comBuraco = [...LISTA, ativo('^D', 'DDD', { volume: null })];

    // Tratar ausência como zero colocaria o índice sem volume no meio da
    // lista, como se o volume fosse zero.
    expect(ordenar(comBuraco, 'volume', true).at(-1).simbolo).toBe('DDD');
    expect(ordenar(comBuraco, 'volume', false).at(-1).simbolo).toBe('DDD');
  });

  it('a aba Popular NÃO ordena: a ordem escolhida à mão é o conteúdo dela', async () => {
    montar([ativo('^BVSP', 'IBOV'), ativo('USDBRL=X', 'USDBRL', { mercado: 'FOREX' })]);
    irPara('Popular');

    expect(screen.queryByRole('button', { name: /Último/ })).not.toBeInTheDocument();
  });

  it('trocar de aba zera a ordenação escolhida', async () => {
    montar(LISTA.map((a) => ({ ...a, mercado: 'INDICE' })));
    irPara('Índices');
    await waitFor(() => expect(simbolos()).toHaveLength(3));
    fireEvent.click(screen.getByRole('button', { name: /Último/ }));
    expect(simbolos()).toEqual(['BBB', 'CCC', 'AAA']);

    irPara('Ações');
    irPara('Índices');

    // "Maior volume" na aba de cripto não quer dizer o mesmo que na de
    // índices; carregar a escolha de uma pra outra confundiria.
    const th = [...document.querySelectorAll('th')].find((e) => e.textContent.includes('Último'));
    expect(th).not.toHaveAttribute('aria-sort');
  });

  it('Subjacente e Atualizado não ordenam', () => {
    const semOrdem = CABECALHOS.filter((c) => !c.id).map((c) => c.rotulo);
    expect(semOrdem).toEqual(['Subjacente', 'Atualizado']);
  });
});

describe('Bandeiras dos índices novos', () => {
  const fonte = ler('src/components/IconeAtivo.jsx');
  const PAISES = ['jp', 'hk', 'cn', 'kr', 'in', 'au', 'gb', 'de', 'fr', 'es', 'it', 'eu', 'ca', 'mx'];

  it.each(PAISES)('existe desenho pra bandeira "%s"', (pais) => {
    const mapa = fonte.slice(fonte.indexOf('const BANDEIRAS = {'));
    expect(mapa).toMatch(new RegExp(`^\\s{2}${pais}: \\(`, 'm'));
  });

  it('todo índice do catálogo tem ícone, e todo ícone tem desenho', () => {
    const tickers = [...CATALOGO.matchAll(/"ticker": "([^"]+)", "nome": "[^"]*", "simbolo": "[^"]*", "mercado": "INDICE"/g)]
      .map((m) => m[1]);
    expect(tickers.length).toBe(21);

    const mapa = fonte.slice(fonte.indexOf('const BANDEIRAS = {'));
    for (const t of tickers) {
      const regra = fonte.match(new RegExp(`"${t.replace(/[.^$]/g, '\\$&')}":\\s*\\{[^}]*pais:"?\\s*"([a-z]{2})"`));
      expect(regra, `sem ícone: ${t}`).not.toBeNull();
      expect(mapa, `bandeira ${regra[1]} sem desenho`).toMatch(new RegExp(`^\\s{2}${regra[1]}: \\(`, 'm'));
    }
  });
});

describe('Globo: as praças europeias e asiáticas', () => {
  const porCodigo = (c) => PONTOS_DO_GLOBO.find((m) => m.codigo === c);

  it.each([
    ['N225', 'Japão', 'Tóquio'],
    ['HSI', 'China (Hong Kong)', 'Hong Kong'],
    ['DAX', 'Alemanha', 'Frankfurt'],
    ['FTSE', 'Reino Unido', 'Londres'],
    ['CAC', 'França', 'Paris'],
  ])('%s está no globo, em %s', (codigo, pais, cidade) => {
    const ponto = porCodigo(codigo);
    expect(ponto, `sem ponto pra ${codigo}`).toBeTruthy();
    expect(ponto.pais).toBe(pais);
    expect(ponto.cidade).toBe(cidade);
  });

  it('todo ponto do globo tem bandeira ou símbolo desenhado', () => {
    for (const m of PONTOS_DO_GLOBO) {
      const tem = BANDEIRAS_GLOBO[m.pais] !== undefined || m.pais === 'Sem país';
      expect(tem, `sem desenho pro país "${m.pais}" (${m.codigo})`).toBe(true);
    }
  });

  it('Paris e Frankfurt são pontos distintos, e perto um do outro', () => {
    const paris = porCodigo('CAC');
    const frankfurt = porCodigo('DAX');
    // ~470km: a lógica de separação mínima do GlobeD3 é que cuida de eles
    // não se encavalarem no zoom de longe.
    expect(Math.abs(paris.lat - frankfurt.lat)).toBeLessThan(3);
    expect(paris.id).not.toBe(frankfurt.id);
  });
});

describe('Rolagem interna, igual em todas as abas', () => {
  it('é UM container só pra todas: nenhuma aba pode divergir', () => {
    const fonte = ler('src/components/ListaPopulares.jsx');
    expect([...fonte.matchAll(/lpop-rolagem/g)]).toHaveLength(1);
  });

  it('o cabeçalho gruda no topo e o corpo rola', () => {
    const th = CSS.slice(CSS.indexOf('.lpop-tabela th{'), CSS.indexOf('}', CSS.indexOf('.lpop-tabela th{')));
    expect(th).toMatch(/position:sticky/);
    expect(th).toMatch(/top:0/);
    const rol = CSS.slice(CSS.indexOf('.lpop-rolagem{'), CSS.indexOf('}', CSS.indexOf('.lpop-rolagem{')));
    expect(rol).toMatch(/overflow-y:auto/);
  });

  it('a barra de rolagem é escura, não a clara do sistema', () => {
    expect(CSS).toMatch(/\.lpop-rolagem::-webkit-scrollbar-thumb\{background:rgba\(255,255,255,\.15\)/);
    expect(CSS).toMatch(/:root\[data-theme="light"\] \.lpop-rolagem/);
  });
});

// O backend não tem suite de testes; o catálogo e o fetcher são lidos como
// fonte, que é como o resto do projeto trava ligação entre as duas pontas.
describe('Rota por categoria e preço minúsculo no backend', () => {
  const MAIN = ler('../backend/main.py');
  const FETCHER = ler('../backend/data/fetcher.py');

  it('a rota existe, com lista fechada de categorias', () => {
    expect(MAIN).toContain('@app.get("/mercado/categoria/{mercado}")');
    // Lista fechada: sem ela, "mercado" seria texto livre do navegador e
    // qualquer chamada montaria uma busca no Yahoo com o que viesse.
    expect(MAIN).toContain('CATEGORIAS_DO_MERCADO = ("INDICE", "COMMODITY", "CRIPTO", "FOREX", "B3")');
    expect(MAIN).toMatch(/raise HTTPException\(status_code=404, detail="Categoria desconhecida\."\)/);
  });

  it('a rota NÃO prende thread esperando o Yahoo', () => {
    // Foi esse caminho que travou o servidor inteiro no /mercado: com o
    // cache vazio, a requisição segurava uma thread por minutos e 40 delas
    // esgotavam o pool do uvicorn — nem /health respondia.
    const bloco = MAIN.slice(MAIN.indexOf('def resumo_de_categoria'));
    expect(bloco).toMatch(/lock\.acquire\(blocking=False\)/);
    expect(bloco.slice(0, bloco.indexOf('return {"status": "ok", "dados": \[\]'))).toBeTruthy();
  });

  it('preço minúsculo não é mais arredondado pra zero', () => {
    // round(3.27e-06, 4) == 0.0, e zero não passa no _numero_valido —
    // TODO candle do SHIB era descartado e o ativo sumia do app.
    expect(FETCHER).toContain('def _arredondar_preco');
    expect(FETCHER).toMatch(/"abertura": _arredondar_preco\(row\["Open"\]\)/);
    expect(FETCHER).toMatch(/"fechamento": _arredondar_preco\(row\["Close"\]\)/);
    // O round(v, 4) cru não pode voltar pro conversor de candle.
    const conversor = FETCHER.slice(FETCHER.indexOf('def _linha_para_candle'));
    expect(conversor.slice(0, conversor.indexOf('def _buscar_yahoo'))).not.toMatch(/round\(float\(row/);
  });

  it('o fetcher por categoria usa o catálogo inteiro, não só o resumo', () => {
    const fn = FETCHER.slice(FETCHER.indexOf('def buscar_resumo_de_mercado'));
    // É o ponto todo da rota: a aba mostra os 21 índices do catálogo sem
    // pendurar os 21 na lista buscada a cada aquecimento.
    expect(fn).toMatch(/\[a for a in ATIVOS if a\["mercado"\]\.upper\(\) == alvo\]/);
    expect(fn).not.toMatch(/DO_RESUMO/);
  });
});

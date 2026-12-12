import { render, screen, fireEvent } from '@testing-library/react';
import ListaPopulares, { POPULARES, ABAS, formatarVolume, formatarVariacao } from '../components/ListaPopulares.jsx';

const a = (ticker, simbolo, nome, mercado, preco, pct, variacao, volume) => ({
  ticker, simbolo, nome, mercado, moeda: 'BRL', preco,
  variacao_pct: pct, variacao, alta: pct >= 0, volume,
  atualizado_em: Date.UTC(2026, 10, 27), serie: [preco - variacao, preco],
});

const MERCADO = [
  a('^BVSP', 'IBOV', 'Ibovespa', 'INDICE', 176573, -0.13, -227, 0),
  a('USDBRL=X', 'USD/BRL', 'Dólar Comercial', 'FOREX', 5.43, 0.2, 0.011, 0),
  a('PETR4.SA', 'PETR4', 'Petrobras PN', 'B3', 42.14, -2.43, -1.05, 64631100),
  a('VALE3.SA', 'VALE3', 'Vale ON', 'B3', 61.4, -0.65, -0.4, 21000000),
  a('BTC-USD', 'BTC', 'Bitcoin', 'CRIPTO', 60544, 1.2, 718, 1500000000),
  a('GC=F', 'OURO', 'Ouro (futuro)', 'COMMODITY', 4327.9, -0.55, -23.9, 180000),
  a('^GSPC', 'SPX', 'S&P 500', 'INDICE', 6800, 0.44, 29.8, 0),
  a('^NDX', 'NDX', 'Nasdaq 100', 'INDICE', 25100, 0.81, 201, 0),
  a('ALPA4.SA', 'ALPA4', 'Alpargatas PN', 'B3', 13.69, 9.9, 1.23, 500000),
];

// A aba que abre agora é "Ações". Os casos que falam de ativos de outras
// categorias precisam escolher a aba antes — e dizer isso em uma linha é
// melhor que espalhar o mesmo clique por cinco testes.
const irPara = (rotulo) =>
  fireEvent.click([...document.querySelectorAll('.lpop-aba')].find(b => b.textContent === rotulo));

describe('ListaPopulares — as abas', () => {
  it('Ações vem na frente, e é ela que abre selecionada', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    const abas = [...document.querySelectorAll('.lpop-aba')];
    expect(abas.map(b => b.textContent)).toEqual(
      ['Ações', 'Popular', 'Índices', 'Commodities', 'Criptomoedas']);
    expect(abas[0].className).toMatch(/ativa/);
    expect(abas[0].getAttribute('aria-selected')).toBe('true');
  });

  // A aba inicial sai de ABAS[0], não de um id escrito à mão. Sem isso,
  // reordenar as abas deixaria a primeira aparecendo sem estar
  // selecionada — com cara de bug.
  it('a aba que abre é sempre a primeira da lista, seja qual for', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    const primeira = document.querySelector('.lpop-aba');
    expect(primeira.textContent).toBe(ABAS[0].rotulo);
    expect(primeira.getAttribute('aria-selected')).toBe('true');
  });

  it('Popular é curadoria: a ordem é a de POPULARES, não a do /mercado', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    irPara('Popular');
    const simbolos = [...document.querySelectorAll('.lpop-simbolo')].map(s => s.textContent);
    expect(simbolos).toEqual(['IBOV', 'USD/BRL', 'PETR4', 'VALE3', 'BTC', 'OURO', 'SPX', 'NDX']);
    // ALPA4 existe no /mercado mas NÃO é popular — não pode aparecer aqui
    expect(simbolos).not.toContain('ALPA4');
  });

  it('os oito da aba Popular são os que o pedido listou', () => {
    for (const t of ['^BVSP', 'GC=F', 'BTC-USD', 'VALE3.SA', 'PETR4.SA', '^GSPC', '^NDX', 'USDBRL=X']) {
      expect(POPULARES).toContain(t);
    }
    expect(POPULARES).toHaveLength(8);
  });

  it('cada aba filtra pelo mercado do ativo', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    const clicar = (rotulo) => fireEvent.click(
      [...document.querySelectorAll('.lpop-aba')].find(b => b.textContent === rotulo));
    const simbolos = () => [...document.querySelectorAll('.lpop-simbolo')].map(s => s.textContent);

    clicar('Criptomoedas');
    expect(simbolos()).toEqual(['BTC']);

    clicar('Commodities');
    expect(simbolos()).toEqual(['OURO']);

    clicar('Índices');
    expect(simbolos().sort()).toEqual(['IBOV', 'NDX', 'SPX']);

    clicar('Ações');
    expect(simbolos()).toContain('PETR4');
    expect(simbolos()).not.toContain('BTC');
  });

  it('dentro da categoria, quem mais se mexeu vem primeiro', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    fireEvent.click([...document.querySelectorAll('.lpop-aba')].find(b => b.textContent === 'Ações'));
    // ALPA4 (+9,9%) na frente de PETR4 (-2,43%) e VALE3 (-0,65%)
    expect([...document.querySelectorAll('.lpop-simbolo')].map(s => s.textContent))
      .toEqual(['ALPA4', 'PETR4', 'VALE3']);
  });
});

describe('ListaPopulares — as colunas', () => {
  it('mostra as sete colunas, com Atualizado no lugar de Hora', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    expect([...document.querySelectorAll('th')].map(t => t.textContent)).toEqual(
      ['Nome', 'Subjacente', 'Último', 'Variação', 'Var. %', 'Vol.', 'Atualizado']);
  });

  it('as colunas que somem no celular são as menos críticas', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    const cabecas = [...document.querySelectorAll('th')];
    const somem = cabecas.filter(t => t.className.includes('lpop-esconde')).map(t => t.textContent);
    const ficam = cabecas.filter(t => !t.className.includes('lpop-esconde')).map(t => t.textContent);
    expect(ficam).toEqual(['Nome', 'Último', 'Var. %']);
    expect(somem).toEqual(['Subjacente', 'Variação', 'Vol.', 'Atualizado']);
  });

  it('subjacente é o nome completo do ativo', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    expect(screen.getByText('Petrobras PN')).toBeInTheDocument();
    irPara('Commodities');
    expect(screen.getByText('Ouro (futuro)')).toBeInTheDocument();
  });

  it('alta e queda ganham classes de cor diferentes', () => {
    render(<ListaPopulares mercado={MERCADO}/>);
    irPara('Popular');
    const linha = (s) => [...document.querySelectorAll('.lpop-linha')]
      .find(l => l.textContent.includes(s));
    expect(linha('BTC').querySelector('.bup')).not.toBeNull();   // +1,2%
    expect(linha('PETR4').querySelector('.bdn')).not.toBeNull(); // -2,43%
  });
});

describe('ListaPopulares — comportamento', () => {
  it('clicar na linha abre o ativo', () => {
    const abertos = [];
    render(<ListaPopulares mercado={MERCADO} abrirAtivo={(a) => abertos.push(a.ticker)}/>);
    fireEvent.click([...document.querySelectorAll('.lpop-linha')]
      .find(l => l.textContent.includes('PETR4')));
    expect(abertos).toEqual(['PETR4.SA']);
  });

  it('sem dados, avisa que está carregando em vez de mostrar tabela vazia', () => {
    render(<ListaPopulares mercado={[]}/>);
    expect(screen.getByText(/Carregando cotações/)).toBeInTheDocument();
  });

  // Falha momentânea do Yahoo tira um ativo do resumo. Melhor uma linha a
  // menos que uma linha com "—" em tudo.
  it('ativo que o resumo não trouxe só não aparece', () => {
    render(<ListaPopulares mercado={MERCADO.filter(a => a.ticker !== '^NDX')}/>);
    irPara('Popular');
    const simbolos = [...document.querySelectorAll('.lpop-simbolo')].map(s => s.textContent);
    expect(simbolos).not.toContain('NDX');
    expect(simbolos).toContain('SPX');
    expect(simbolos).toHaveLength(7);
  });
});

describe('formatação', () => {
  it('volume vira K/M/B', () => {
    expect(formatarVolume(64631100)).toBe('64,6M');
    expect(formatarVolume(1500000000)).toBe('1,5B');
    expect(formatarVolume(500000)).toBe('500,0K');
    expect(formatarVolume(42)).toBe('42');
  });

  it('volume ausente ou zero não inventa número', () => {
    for (const v of [0, null, undefined, NaN, -5]) {
      expect(formatarVolume(v)).toBe('—');
    }
  });

  it('variação em dinheiro leva o sinal na frente', () => {
    expect(formatarVariacao(29.8)).toMatch(/^\+/);
    expect(formatarVariacao(-1.05)).toMatch(/^−/);
    expect(formatarVariacao(null)).toBe('—');
  });
});

// ── A BARRA ESCURA VAZIA DEPOIS DA ÚLTIMA LINHA ──
// Não era elemento fantasma: o componente não renderiza nada depois do
// tbody. Era a textura de pontinhos que .home-principal>.card pinta nos
// cards "mais vazios", aparecendo no espaço que a tabela não ocupa —
// porque o grid estica este card até a altura do card do globo.
describe('o fim da tabela', () => {
  it('não renderiza nada depois da última linha de ativo', async () => {
    const { render } = await import('@testing-library/react');
    const { container } = render(<ListaPopulares mercado={MERCADO}/>);
    irPara('Popular');
    const corpo = container.querySelector('tbody');
    const linhas = [...corpo.children];
    // toda linha do tbody é linha de ativo: nenhuma vazia, nenhum footer
    expect(linhas).toHaveLength(8);
    for (const tr of linhas) {
      expect(tr.className).toContain('lpop-linha');
      expect(tr.textContent.trim().length).toBeGreaterThan(0);
    }
    expect(container.querySelector('tfoot')).toBeNull();
    // Nenhum div/tr/td/footer vazio reservando espaço. `*:empty` seria
    // errado aqui: pega os <circle> e <rect> dos ícones SVG, que são
    // vazios por natureza — foi o que minha primeira versão acusou.
    const vazios = [...container.querySelectorAll('.lpop div, .lpop tr, .lpop td, .lpop footer')]
      .filter((el) => el.children.length === 0 && !el.textContent.trim());
    expect(vazios).toEqual([]);
  });

  it('o card da lista não herda a textura de pontinhos', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const css = readFileSync(resolve(process.cwd(), 'src/styles/appCss.js'), 'utf8');
    // Especificidade: .home-principal>.card.lpop (3 classes) ganha de
    // .home-principal>.card (2 classes), independente da ordem no arquivo.
    expect(css).toContain('.home-principal>.card.lpop{background-image:none}');
  });
});

// ── O GLOBO SUMINDO NA ABA "AÇÕES" ──
// Com 37 ativos em "Ações" contra 8 em "Popular", a linha do grid (que era
// `auto`) esticava só nessa aba, o card do globo era esticado junto e o
// globo saía da tela. Bug puramente de CSS: nenhum teste de DOM o pega,
// porque o React renderiza tudo certo — é o layout que cede.
describe('altura do bloco lista + globo', () => {
  const css = () => {
    const { readFileSync } = require('node:fs');
    const { resolve } = require('node:path');
    return readFileSync(resolve(process.cwd(), 'src/styles/appCss.js'), 'utf8');
  };

  it('a linha do grid tem altura DEFINIDA, não auto', () => {
    const regra = css().match(/\.home-principal\{[^}]*\}/)[0];
    expect(regra).toMatch(/grid-template-rows:\s*clamp\(/);
    expect(regra).not.toMatch(/grid-template-rows:\s*auto/);
  });

  it('o piso da altura cabe o globo, que pede 384px na área dele', () => {
    const regra = css().match(/\.home-principal\{[^}]*\}/)[0];
    const piso = Number(regra.match(/clamp\((\d+)px/)[1]);
    // Âncora no começo da linha: sem ela o regex casava
    // ".globo-bloco.compacto .globo-area{...280px}", que é a variante do
    // mobile e não tem nada a ver com este bloco.
    const area = Number(css().match(/\n\.globo-area\{[^}]*min-height:(\d+)px/)[1]);
    expect(area).toBe(384);
    // sobra pro cabeçalho, o gap e o padding do card do globo
    expect(piso).toBeGreaterThanOrEqual(area + 60);
  });

  it('a lista rola por dentro, não empurra a página', () => {
    const c = css();
    expect(c).toMatch(/\.lpop\{[^}]*overflow:hidden/);
    expect(c).toMatch(/\.lpop-rolagem\{[^}]*overflow-y:auto/);
    // min-height:0 é o que permite o flex encolher dentro da altura fixa;
    // sem ele o item de flex nunca fica menor que o conteúdo.
    expect(c).toMatch(/\.lpop-rolagem\{[^}]*min-height:0/);
  });

  it('a altura não depende da aba: nenhuma regra .lpop muda por categoria', () => {
    const c = css();
    const porAba = c.match(/\.lpop[^{]*(popular|acoes|indices|cripto|commodities)[^{]*\{[^}]*height/gi);
    expect(porAba).toBeNull();
  });
});

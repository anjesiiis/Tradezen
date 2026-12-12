import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import GloboMercados from '../components/GloboMercados.jsx';
import { ARRASTO_PARA_FECHAR } from '../components/SheetMercado.jsx';
import { rotuloDoRanking } from '../lib/topVolateis.js';
import { CSS as CSS_DO_APP } from '../styles/appCss.js';

// Quem decide o formato do card é o useIsMobile, não uma media query —
// então é ele que o teste controla. Sem isto o jsdom teria 1024px de
// largura e todo teste cairia no caminho do desktop.
let celular = true;
vi.mock('../hooks/useIsMobile.js', () => ({ useIsMobile: () => celular }));

// O globo de verdade baixa d3 e o mapa do mundo; nada disso muda o que se
// verifica aqui, que é a moldura do card.
vi.mock('../components/GlobeD3.jsx', () => ({
  default: ({ mercados, aoSelecionar }) => (
    <div data-testid="globo">
      {mercados.map((m) => (
        <button key={m.id} onClick={() => aoSelecionar(m, { x: 40, y: 40 })}>ponto {m.id}</button>
      ))}
    </div>
  ),
}));

function montar() {
  global.fetch = vi.fn(async (url) => ({
    ok: true,
    json: async () => (String(url).includes('top-volateis')
      ? { top: [], pregao: '', formula: '' }
      : { resultados: [{ ticker: '^BVSP', candles: [{ fechamento: 100 }, { fechamento: 103 }] }] }),
  }));
  return render(<MemoryRouter><GloboMercados compacto /></MemoryRouter>);
}

const abrirPonto = async (id) => {
  const user = userEvent.setup();
  montar();
  await user.click(await screen.findByRole('button', { name: `ponto ${id}` }));
  return user;
};

beforeEach(() => { celular = true; });
afterEach(() => { document.body.style.overflow = ''; });

describe('Celular: o card do ponto é um bottom sheet', () => {
  it('abre no <body>, fora do bloco do globo', async () => {
    await abrirPonto('brl');

    const sheet = screen.getByRole('dialog');
    expect(sheet).toHaveClass('sheet');
    // Portal: o sheet NÃO está dentro do card do globo. É isso que impede
    // ele de vazar por cima da lista de ativos.
    expect(sheet.closest('.globo-bloco')).toBeNull();
    expect(sheet.parentElement).toHaveClass('sheet-fundo');
    expect(sheet.getAttribute('aria-modal')).toBe('true');
  });

  it('tem alça de arraste e botão de fechar', async () => {
    await abrirPonto('brl');

    expect(document.querySelector('.sheet-alca')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveClass('sheet-x');
  });

  it('trava a rolagem da página atrás, e devolve ao fechar', async () => {
    const user = await abrirPonto('brl');
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByRole('button', { name: 'Fechar' }));

    await waitFor(() => expect(document.body.style.overflow).toBe(''));
  });

  it('clicar no fundo escuro fecha', async () => {
    const user = await abrirPonto('brl');

    await user.click(document.querySelector('.sheet-fundo'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('clicar DENTRO do sheet não fecha', async () => {
    const user = await abrirPonto('brl');

    await user.click(screen.getByText('BRL'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('ESC fecha', async () => {
    const user = await abrirPonto('brl');

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it(`arrastar mais de ${ARRASTO_PARA_FECHAR}px pra baixo fecha`, async () => {
    await abrirPonto('brl');
    const sheet = screen.getByRole('dialog');

    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 200 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 200 + ARRASTO_PARA_FECHAR + 20 });
    fireEvent.pointerUp(sheet, { pointerId: 1 });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('arrastar pouco só devolve o sheet ao lugar', async () => {
    await abrirPonto('brl');
    const sheet = screen.getByRole('dialog');

    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 200 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 240 });
    // No meio do gesto ele acompanha o dedo.
    expect(sheet.style.transform).toBe('translateY(40px)');
    fireEvent.pointerUp(sheet, { pointerId: 1 });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(sheet.style.transform).toBe('');
  });

  it('arrastar pra CIMA não estica nem fecha', async () => {
    await abrirPonto('brl');
    const sheet = screen.getByRole('dialog');

    fireEvent.pointerDown(sheet, { pointerId: 1, clientY: 200 });
    fireEvent.pointerMove(sheet, { pointerId: 1, clientY: 60 });

    expect(sheet.style.transform).toBe('');
    fireEvent.pointerUp(sheet, { pointerId: 1 });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('o card de praça de ações também vira sheet', async () => {
    await abrirPonto('nyse_acoes');

    const sheet = screen.getByRole('dialog');
    expect(sheet).toHaveClass('sheet');
    expect(within(sheet).getByText('Top 5 mais negociadas')).toBeInTheDocument();
  });
});

describe('Desktop: nada mudou', () => {
  beforeEach(() => { celular = false; });

  it('continua sendo o card posicionado dentro da área do globo', async () => {
    await abrirPonto('brl');

    const card = screen.getByRole('dialog');
    expect(card).toHaveClass('globo-popup');
    expect(card.closest('.globo-area')).not.toBeNull();
    expect(document.querySelector('.sheet')).toBeNull();
  });

  it('não trava a rolagem da página', async () => {
    await abrirPonto('brl');

    expect(document.body.style.overflow).toBe('');
  });
});

describe('O botão de ação diz o que o ponto é', () => {
  it('moeda abre "Ver Moeda", não "Ver Índice"', async () => {
    await abrirPonto('brl');

    expect(screen.getByRole('button', { name: 'Ver Moeda' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ver Índice' })).not.toBeInTheDocument();
  });

  it('índice continua "Ver Índice"', async () => {
    await abrirPonto('b3');

    expect(screen.getByRole('button', { name: 'Ver Índice' })).toBeInTheDocument();
  });
});

describe('O título do ranking nomeia o universo certo', () => {
  it('cada grupo tem o seu, e todos dizem "mais voláteis"', () => {
    expect(rotuloDoRanking('forex')).toBe('Moedas mais voláteis hoje');
    expect(rotuloDoRanking('cripto')).toBe('Criptomoedas mais voláteis hoje');
    expect(rotuloDoRanking('commodity')).toBe('Commodities mais voláteis hoje');
    expect(rotuloDoRanking('b3')).toBe('Ações da B3 mais voláteis hoje');
    // A ordem da lista é por amplitude do dia. Um título que não diga
    // isso faz o ranking parecer recomendação.
    for (const g of ['forex', 'cripto', 'commodity', 'b3', 'eua', 'indice']) {
      expect(rotuloDoRanking(g)).toMatch(/mais voláteis/);
    }
  });

  it('clicar em BRL NÃO mostra "Criptomoedas"', async () => {
    await abrirPonto('brl');

    const sheet = screen.getByRole('dialog');
    expect(await within(sheet).findByText('Moedas mais voláteis hoje')).toBeInTheDocument();
    expect(within(sheet).queryByText(/Criptomoedas/)).not.toBeInTheDocument();
  });
});

// As medidas do sheet vivem no CSS, onde nenhum teste de DOM as alcança
// (jsdom não calcula layout). Leitura da fonte, então: é o que trava as
// que foram pedidas de propósito.
describe('Medidas do sheet no CSS', () => {
  const css = CSS_DO_APP;
  const regra = css.slice(css.indexOf('.sheet{'), css.indexOf('}', css.indexOf('.sheet{')));

  it('altura entre 50vh e 70vh', () => {
    expect(regra).toMatch(/max-height:70vh/);
    expect(regra).toMatch(/min-height:50vh/);
  });

  it('canto arredondado só no topo, 16px', () => {
    expect(regra).toMatch(/border-radius:16px 16px 0 0/);
  });

  it('respeita a área segura do iPhone com notch', () => {
    expect(css).toMatch(/env\(safe-area-inset-bottom\)/);
  });

  it('o fundo escuro é rgba(0,0,0,.6) e cobre a navbar (z-index > 9999)', () => {
    const fundo = css.slice(css.indexOf('.sheet-fundo{'), css.indexOf('}', css.indexOf('.sheet-fundo{')));
    expect(fundo).toMatch(/background:rgba\(0,0,0,\.6\)/);
    const z = Number(fundo.match(/z-index:(\d+)/)[1]);
    expect(z).toBeGreaterThan(9999);
  });

  it('sobe em 300ms ease-out', () => {
    expect(regra).toMatch(/animation:sheet-sobe \.3s ease-out/);
  });

  it('a alça tem as medidas pedidas: 40x4, raio 2', () => {
    const alca = css.slice(css.indexOf('.sheet-alca{'), css.indexOf('}', css.indexOf('.sheet-alca{')));
    expect(alca).toMatch(/width:40px/);
    expect(alca).toMatch(/height:4px/);
    expect(alca).toMatch(/border-radius:2px/);
  });

  it('a lista rola DENTRO do sheet', () => {
    const corpo = css.slice(css.indexOf('.sheet-corpo{'), css.indexOf('}', css.indexOf('.sheet-corpo{')));
    expect(corpo).toMatch(/overflow-y:auto/);
  });
});

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import GloboMercados from '../components/GloboMercados.jsx';
import { CATEGORIAS, MERCADOS_GLOBAIS, MOEDAS_GLOBAIS, PONTOS_DO_GLOBO } from '../lib/mercadosGlobais.js';

// Um ponto por mercado, com UMA exceção: "B3" (b3_acoes) foi escondido do
// globo a pedido — ele e o IBOV apareciam como duas bandeiras do Brasil
// lado a lado. O ponto continua no catálogo (a página /mercados-globais
// usa a mesma lista), só não é desenhado aqui. Por isso os testes contam
// a lista MENOS o que o globo esconde, e não PONTOS_DO_GLOBO cru.
const FORA_DO_GLOBO = new Set(['b3_acoes']);
const noGlobo = (lista) => lista.filter((m) => !FORA_DO_GLOBO.has(m.id));
const TODOS = noGlobo(PONTOS_DO_GLOBO).length;

// Dublê do globo: o de verdade baixa d3 + mapa do mundo, que não acrescenta
// nada em jsdom. O que importa aqui é quem chega até ele e o que volta.
let mercadosRecebidos = [];
vi.mock('../components/GlobeD3.jsx', () => ({
  default: ({ mercados, aoSelecionar }) => {
    mercadosRecebidos = mercados;
    return (
      <div data-testid="globo">
        {mercados.map((m) => (
          <button key={m.id} onClick={() => aoSelecionar(m, { x: 50, y: 50 })}>ponto {m.id}</button>
        ))}
      </div>
    );
  },
}));

function montar() {
  global.fetch = vi.fn(async () => ({
    ok: true,
    json: async () => ({ resultados: [{ ticker: '^BVSP', candles: [{ fechamento: 100 }, { fechamento: 103 }] }] }),
  }));
  return render(<MemoryRouter><GloboMercados /></MemoryRouter>);
}

describe('Bloco do globo na tela inicial', () => {
  it('mostra os quatro filtros, todos ligados', async () => {
    montar();

    expect(CATEGORIAS.map((c) => c.rotulo)).toEqual(['Moeda', 'Índice', 'Ações', 'Cripto e Commodities']);
    expect(screen.queryByRole('button', { name: 'Cripto' })).not.toBeInTheDocument();
    for (const { rotulo } of CATEGORIAS) {
      expect(screen.getByRole('button', { name: rotulo })).toHaveAttribute('aria-pressed', 'true');
    }
    await waitFor(() => expect(mercadosRecebidos).toHaveLength(TODOS));
  });

  it('desligar "Índice" deixa só as moedas', async () => {
    const user = userEvent.setup();
    montar();
    await waitFor(() => expect(mercadosRecebidos).toHaveLength(TODOS));

    await user.click(screen.getByRole('button', { name: 'Índice' }));
    await user.click(screen.getByRole('button', { name: 'Ações' }));
    await user.click(screen.getByRole('button', { name: 'Cripto e Commodities' }));

    expect(mercadosRecebidos).toHaveLength(noGlobo(MOEDAS_GLOBAIS).length);
    expect(mercadosRecebidos.every((m) => m.categoria === 'moeda')).toBe(true);
  });

  it('desligar "Moeda" deixa só as bolsas', async () => {
    const user = userEvent.setup();
    montar();
    await waitFor(() => expect(mercadosRecebidos).toHaveLength(TODOS));

    await user.click(screen.getByRole('button', { name: 'Moeda' }));
    await user.click(screen.getByRole('button', { name: 'Ações' }));
    await user.click(screen.getByRole('button', { name: 'Cripto e Commodities' }));

    expect(mercadosRecebidos).toHaveLength(noGlobo(MERCADOS_GLOBAIS).length);
    expect(mercadosRecebidos.every((m) => m.categoria === 'indice')).toBe(true);
  });

  it('desligar todos esvazia o globo', async () => {
    const user = userEvent.setup();
    montar();
    await waitFor(() => expect(mercadosRecebidos).toHaveLength(TODOS));

    await user.click(screen.getByRole('button', { name: 'Índice' }));
    await user.click(screen.getByRole('button', { name: 'Moeda' }));
    await user.click(screen.getByRole('button', { name: 'Ações' }));
    await user.click(screen.getByRole('button', { name: 'Cripto e Commodities' }));

    expect(mercadosRecebidos).toHaveLength(0);
    expect(screen.getByText('Nenhum mercado foi escolhido.')).toBeInTheDocument();
  });

  it('religar o filtro traz os pontos de volta', async () => {
    const user = userEvent.setup();
    montar();
    await user.click(screen.getByRole('button', { name: 'Índice' }));
    expect(mercadosRecebidos.every((m) => m.categoria !== 'indice')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Índice' }));

    expect(mercadosRecebidos).toHaveLength(TODOS);
  });

  it('clicar num ponto abre o card com a variação do dia e o botão do índice', async () => {
    const user = userEvent.setup();
    montar();
    await waitFor(() => expect(mercadosRecebidos.length).toBeGreaterThan(0));

    await user.click(screen.getByRole('button', { name: 'ponto b3' }));

    const popup = screen.getByRole('dialog');
    expect(within(popup).getByText('B3')).toBeInTheDocument();
    expect(await within(popup).findByText(/▲ 3.00%/)).toBeInTheDocument();
    expect(within(popup).getByRole('button', { name: 'Ver Índice' })).toBeInTheDocument();
  });

  it('bolsa sem cotação mostra traço, não número inventado', async () => {
    const user = userEvent.setup();
    montar();
    await waitFor(() => expect(mercadosRecebidos.length).toBeGreaterThan(0));

    await user.click(screen.getByRole('button', { name: 'ponto tse' }));

    expect(within(screen.getByRole('dialog')).getByText('—')).toBeInTheDocument();
  });

  it('o ✕ fecha o card', async () => {
    const user = userEvent.setup();
    montar();
    await waitFor(() => expect(mercadosRecebidos.length).toBeGreaterThan(0));
    await user.click(screen.getByRole('button', { name: 'ponto lse' }));

    await user.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('trocar de filtro fecha o card aberto', async () => {
    const user = userEvent.setup();
    montar();
    await waitFor(() => expect(mercadosRecebidos.length).toBeGreaterThan(0));
    await user.click(screen.getByRole('button', { name: 'ponto b3' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Moeda' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

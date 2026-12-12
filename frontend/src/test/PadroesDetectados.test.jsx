import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PadroesDetectados } from '../components/PadroesDetectados.jsx';

// O componente lê o plano do AuthContext e o token da sessão. Os dois são
// mockados: o teste nunca depende do Supabase nem do backend.
let autenticacao = { temAcesso: false, planoPronto: true };
vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: () => autenticacao }));
vi.mock('../lib/grafico/padroes.js', () => ({ tokenDaSessao: async () => 'tok' }));

const navegou = vi.fn();
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => navegou,
}));

const PADRAO = {
  id: 'templates_bandeira_alta:1',
  ticker: 'ALOS3.SA',
  padrao: 'Bandeira de Alta',
  direcao: 'alta',
  timeframe: '1d',
  qualidade: 7,
  resultado: 'sucesso',
  serie: [10, 11, 12, 13],
};

function montar(resposta = { status: 'ok', acesso: true, padroes: [PADRAO] }) {
  global.fetch = vi.fn(async () => ({ ok: true, json: async () => resposta }));
  return render(<MemoryRouter><PadroesDetectados abrirAtivo={abrirAtivo} /></MemoryRouter>);
}

let abrirAtivo;
beforeEach(() => {
  abrirAtivo = vi.fn();
  navegou.mockClear();
  autenticacao = { temAcesso: false, planoPronto: true };
});

describe('Padrões Detectados — quem tem plano', () => {
  beforeEach(() => { autenticacao = { temAcesso: true, planoPronto: true }; });

  it('mostra o padrão real que veio da API, com qualidade e resultado', async () => {
    montar();

    expect(await screen.findByText('ALOS3')).toBeInTheDocument();
    expect(screen.getByText(/Bandeira de Alta/)).toBeInTheDocument();
    expect(screen.getByText('1d')).toBeInTheDocument();
    // 7 meias-estrelas = 3,5. É QUALIDADE da marcação, nunca "confiança %".
    expect(screen.getByText('★ 3,5')).toBeInTheDocument();
    expect(screen.getByText('confirmou')).toBeInTheDocument();
    expect(screen.queryByText(/Premium/)).not.toBeInTheDocument();
  });

  it('manda o token no pedido', async () => {
    montar();
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());

    const [url, opcoes] = global.fetch.mock.calls[0];
    expect(String(url)).toContain('/padroes');
    expect(opcoes.headers.Authorization).toBe('Bearer tok');
  });

  it('clicar no cartão abre o gráfico do ativo', async () => {
    const user = userEvent.setup();
    montar();

    await user.click(await screen.findByText('ALOS3'));

    expect(abrirAtivo).toHaveBeenCalledWith({ ticker: 'ALOS3.SA' });
  });

  it('sem padrão nenhum, avisa em vez de inventar cartão', async () => {
    montar({ status: 'ok', acesso: true, padroes: [] });

    expect(await screen.findByText('Nenhum padrão marcado ainda.')).toBeInTheDocument();
  });
});

describe('Padrões Detectados — paywall', () => {
  it('sem plano, mostra o convite e o selo Premium', async () => {
    montar();

    expect(screen.getByText('Veja padrões em tempo real')).toBeInTheDocument();
    expect(screen.getByText('Desbloqueie com Premium')).toBeInTheDocument();
    expect(screen.getByText('🔒 Premium')).toBeInTheDocument();
  });

  it('sem plano, NÃO pede nada ao backend', async () => {
    montar();

    await waitFor(() => expect(screen.getByText('Ver planos')).toBeInTheDocument());
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('o fundo do bloqueio não tem ticker nem porcentagem inventados', () => {
    const { container } = montar();

    const vazios = container.querySelectorAll('.pdet-card-vazio');
    expect(vazios.length).toBeGreaterThan(0);
    for (const card of vazios) expect(card.textContent).toBe('');
    // Nenhum número em lugar nenhum da faixa bloqueada.
    expect(container.querySelector('.pdet-faixa').textContent).toBe('');
  });

  it('"Ver planos" leva pra página de vendas', async () => {
    const user = userEvent.setup();
    montar();

    await user.click(screen.getByText('Ver planos'));

    expect(navegou).toHaveBeenCalledWith('/pagina-de-vendas');
  });

  it('enquanto o plano não resolveu, não pede nada (senão quem paga veria o paywall)', () => {
    autenticacao = { temAcesso: false, planoPronto: false };
    montar();

    expect(global.fetch).not.toHaveBeenCalled();
  });
});

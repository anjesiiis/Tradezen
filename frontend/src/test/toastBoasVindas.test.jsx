import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ToastBoasVindas, { TEMPO_SAIDA_MS, TEMPO_VISIVEL_MS } from '../components/ToastBoasVindas.jsx';
import { precisaResgatarConfirmacao } from '../auth/retornoAuth.js';
import { CSS } from '../styles/appCss.js';

const ler = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const TEXTO = 'Email confirmado com sucesso! Bem-vindo ao TradeZen 🎯';

describe('Toast de boas-vindas', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('mostra o texto e se anuncia como status, não como alerta', () => {
    render(<ToastBoasVindas texto={TEXTO} aoFechar={() => {}} />);

    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent(TEXTO);
    expect(toast).toHaveAttribute('aria-live', 'polite');
  });

  it('some sozinho depois de 4s — mas anima a saída antes de desmontar', () => {
    vi.useFakeTimers();
    const fechar = vi.fn();
    render(<ToastBoasVindas texto={TEXTO} aoFechar={fechar} />);

    act(() => { vi.advanceTimersByTime(TEMPO_VISIVEL_MS); });
    // Já está saindo, mas ainda na tela: desmontar aqui mataria o slide-out.
    expect(document.querySelector('.toast-ok')).toHaveClass('saindo');
    expect(fechar).not.toHaveBeenCalled();

    act(() => { vi.advanceTimersByTime(TEMPO_SAIDA_MS); });
    expect(fechar).toHaveBeenCalled();
  });

  it('4 segundos, como foi pedido', () => {
    expect(TEMPO_VISIVEL_MS).toBe(4000);
  });

  it('o X fecha na hora', async () => {
    const user = userEvent.setup();
    const fechar = vi.fn();
    render(<ToastBoasVindas texto={TEXTO} aoFechar={fechar} />);

    await user.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(fechar).toHaveBeenCalled();
  });

  it('clicar fora fecha', async () => {
    const user = userEvent.setup();
    const fechar = vi.fn();
    render(
      <>
        <button type="button">outra coisa na tela</button>
        <ToastBoasVindas texto={TEXTO} aoFechar={fechar} />
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'outra coisa na tela' }));

    expect(fechar).toHaveBeenCalled();
  });

  it('clicar DENTRO do toast não fecha', async () => {
    const user = userEvent.setup();
    const fechar = vi.fn();
    render(<ToastBoasVindas texto={TEXTO} aoFechar={fechar} />);

    await user.click(screen.getByText(TEXTO));

    expect(fechar).not.toHaveBeenCalled();
  });

  it('não deixa timer vivo depois de desmontar', () => {
    vi.useFakeTimers();
    const fechar = vi.fn();
    const { unmount } = render(<ToastBoasVindas texto={TEXTO} aoFechar={fechar} />);

    unmount();
    act(() => { vi.advanceTimersByTime(TEMPO_VISIVEL_MS + TEMPO_SAIDA_MS + 1000); });

    expect(fechar).not.toHaveBeenCalled();
  });
});

describe('Estilo do toast', () => {
  const regra = CSS.slice(CSS.indexOf('.toast-ok{'), CSS.indexOf('}', CSS.indexOf('.toast-ok{')));

  it('usa o verde do design system, não o #10b981 do pedido', () => {
    expect(regra).toMatch(/background:var\(--up\)/);
    expect(regra).toMatch(/color:#fff/);
    // Como VALOR. O hex aparece uma vez no CSS, dentro do comentário que
    // explica justamente por que ele não foi usado.
    expect(CSS).not.toMatch(/:\s*#10b981/i);
  });

  it('fica fixo no topo, centralizado', () => {
    expect(regra).toMatch(/position:fixed/);
    expect(regra).toMatch(/top:16px/);
    expect(regra).toMatch(/left:50%/);
  });

  it('desce na entrada e sobe na saída', () => {
    expect(CSS).toMatch(/@keyframes toast-ok-desce/);
    expect(CSS).toMatch(/@keyframes toast-ok-sobe/);
  });
});

// Rede de segurança do link que cai na rota errada, igual à da recuperação
// de senha: é a causa provável do "caí numa landing sem contexto de login".
describe('Resgate do link de confirmação que cai na raiz', () => {
  it('token de cadastro na raiz é desviado pra /email-confirmado', () => {
    expect(precisaResgatarConfirmacao('/', '#access_token=abc&type=signup', '')).toBe(true);
    expect(precisaResgatarConfirmacao('/mercados', '', '?token_hash=abc&type=signup')).toBe(true);
  });

  it('não sequestra quem já está na tela certa, nem as telas de conta', () => {
    expect(precisaResgatarConfirmacao('/email-confirmado', '#type=signup', '')).toBe(false);
    expect(precisaResgatarConfirmacao('/login', '#type=signup', '')).toBe(false);
    expect(precisaResgatarConfirmacao('/admin', '#type=signup', '')).toBe(false);
  });

  it('NÃO pega recuperação de senha nem magic link do admin', () => {
    // Cada um tem a sua rede; confundi-las quebraria /admin e a troca de senha.
    expect(precisaResgatarConfirmacao('/', '#access_token=a&type=recovery', '')).toBe(false);
    expect(precisaResgatarConfirmacao('/', '#access_token=a&type=magiclink', '')).toBe(false);
    expect(precisaResgatarConfirmacao('/', '', '?code=abc')).toBe(false);
  });

  it('o App tem o ferrolho pra o desvio não repetir em laço', () => {
    const fonte = ler('src/App.jsx');
    expect(fonte).toMatch(/let confirmacaoResgatada = false/);
    expect(fonte).toMatch(/!confirmacaoResgatada\s*\n\s*&& precisaResgatarConfirmacao/);
  });
});

import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderApp } from './helpers.jsx';

const ler = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const FORTE = 'Abc12345!';

describe('Cadastro — confirmar senha', () => {
  const abrir = async () => {
    renderApp('/cadastro');
    return screen.findByRole('button', { name: /Criar conta/i }, { timeout: 5000 });
  };
  const senha = () => document.querySelector('input[type="password"]');
  const confirmar = () => screen.getByLabelText('Confirmar senha');

  it('o campo existe, logo abaixo do de senha, com o texto pedido', async () => {
    await abrir();

    const campo = confirmar();
    expect(campo).toHaveAttribute('placeholder', 'Digite a senha novamente');
    expect(campo).toHaveAttribute('type', 'password');
    // "Logo abaixo": é o segundo campo de senha do formulário, nesta ordem.
    const senhas = [...document.querySelectorAll('input[type="password"]')];
    expect(senhas).toHaveLength(2);
    expect(senhas[1]).toBe(campo);
  });

  it('avisa em vermelho enquanto as senhas não batem', async () => {
    const user = userEvent.setup();
    await abrir();

    await user.type(senha(), FORTE);
    await user.type(confirmar(), 'Abc12345');

    const aviso = document.querySelector('.senha-confere');
    expect(aviso.textContent).toBe('✗ As senhas não coincidem');
    expect(aviso).toHaveClass('senha-confere', 'erro');
    expect(confirmar()).toHaveAttribute('aria-invalid', 'true');
  });

  it('quando batem, diz "Senhas confirmadas" e tira o aria-invalid', async () => {
    const user = userEvent.setup();
    await abrir();

    await user.type(senha(), FORTE);
    await user.type(confirmar(), FORTE);

    const aviso = document.querySelector('.senha-confere');
    expect(aviso.textContent).toBe('✓ Senhas confirmadas');
    expect(aviso).not.toHaveClass('erro');
    expect(screen.queryByText(/não coincidem/)).not.toBeInTheDocument();
    expect(confirmar()).not.toHaveAttribute('aria-invalid');
  });

  it('o símbolo não é lido pelo leitor de tela; a frase é', async () => {
    const user = userEvent.setup();
    await abrir();
    await user.type(senha(), FORTE);
    await user.type(confirmar(), FORTE);

    // Sem aria-hidden no símbolo, o leitor diria "marca de seleção Senhas
    // confirmadas" — ruído antes da informação.
    const simbolo = document.querySelector('.senha-confere span');
    expect(simbolo).toHaveAttribute('aria-hidden', 'true');
    expect(simbolo.textContent).toBe('✓');
  });

  it('o aviso some assim que a correspondência é quebrada', async () => {
    const user = userEvent.setup();
    await abrir();
    await user.type(senha(), FORTE);
    await user.type(confirmar(), FORTE);
    expect(document.querySelector('.senha-confere').textContent).toBe('✓ Senhas confirmadas');

    await user.type(confirmar(), 'x');

    expect(document.querySelector('.senha-confere').textContent).toBe('✗ As senhas não coincidem');
  });

  it('com um dos campos vazio não aparece aviso nenhum', async () => {
    const user = userEvent.setup();
    await abrir();

    await user.type(confirmar(), FORTE);   // confirmação preenchida, senha não

    expect(document.querySelector('.senha-confere').textContent).toBe('');
  });

  it('campo de confirmação vazio NÃO é tratado como divergência', async () => {
    const user = userEvent.setup();
    await abrir();

    await user.type(senha(), FORTE);

    // Reclamar de um campo que a pessoa ainda nem começou a preencher é
    // reclamar de algo que ela está fazendo.
    expect(screen.queryByText('As senhas não coincidem')).not.toBeInTheDocument();
  });

  it('o botão só libera com senha forte E confirmação batendo', async () => {
    const user = userEvent.setup();
    const botao = await abrir();

    await user.type(senha(), FORTE);
    expect(botao).toBeDisabled();                     // falta confirmar

    await user.type(confirmar(), 'Abc1');
    expect(botao).toBeDisabled();                     // não bate

    await user.type(confirmar(), '2345!');
    await waitFor(() => expect(botao).not.toBeDisabled());
  });

  it('senha fraca, mesmo com as duas iguais, não libera o botão', async () => {
    const user = userEvent.setup();
    const botao = await abrir();

    await user.type(senha(), 'abcdefgh');
    await user.type(confirmar(), 'abcdefgh');

    expect(botao).toBeDisabled();
  });

  it('apagar a senha depois de conferir trava o botão de novo', async () => {
    const user = userEvent.setup();
    const botao = await abrir();
    await user.type(senha(), FORTE);
    await user.type(confirmar(), FORTE);
    await waitFor(() => expect(botao).not.toBeDisabled());

    await user.clear(senha());
    await user.type(senha(), FORTE.slice(0, -1));

    expect(botao).toBeDisabled();
    expect(screen.getByText('As senhas não coincidem')).toBeInTheDocument();
  });
});

// O botão desabilitado não é a última linha de defesa: o Enter ainda envia
// o formulário em alguns navegadores. Leitura da fonte porque o que se
// trava aqui é a existência da checagem, não o caminho feliz.
describe('a trava contra o Enter', () => {
  const fonte = ler('src/auth/Cadastro.jsx');

  it('handleSubmit recusa senhas diferentes antes de chamar o signUp', () => {
    const ate = fonte.indexOf('supabase.auth.signUp');
    expect(fonte.slice(0, ate)).toMatch(/if \(senha !== confirmacao\)/);
  });

  it('a condição do botão é UMA só, usada nos dois lugares', () => {
    expect(fonte).toMatch(/const podeEnviar = forca\.forte && confere;/);
    expect(fonte).toMatch(/disabled=\{status === "sending" \|\| !podeEnviar\}/);
  });

  it('o aviso tem 14px e alinha símbolo com texto na mesma linha', () => {
    const tema = ler('src/auth/theme.jsx');
    const regra = tema.slice(tema.indexOf('.senha-confere{'), tema.indexOf('}', tema.indexOf('.senha-confere{')));
    expect(regra).toMatch(/font-size:14px/);
    // Sem o flex, o símbolo subia um fio em relação à frase.
    expect(regra).toMatch(/display:flex/);
    expect(regra).toMatch(/align-items:center/);
    // Verde e vermelho do design system, não os hex do pedido.
    expect(regra).toMatch(/color:var\(--up\)/);
    expect(tema).toMatch(/\.senha-confere\.erro\{color:var\(--down\)\}/);
    expect(tema).not.toMatch(/:\s*#(10b981|ef4444)/i);
  });

  it('o que o pedido mandou não mexer continua de pé', () => {
    expect(fonte).toMatch(/Aceito receber novidades e ofertas/);   // checkbox WhatsApp
    expect(fonte).toMatch(/Já tem conta\?/);                        // link de entrar
    expect(fonte).toMatch(/supabase\.auth\.signUp\(\{/);            // a chamada final
  });
});

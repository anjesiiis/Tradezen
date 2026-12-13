import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './helpers.jsx';

describe('App', () => {
  it('renderiza a abertura no desktop com o mesmo conteúdo do mobile', async () => {
    renderApp('/');

    const abertura = await waitFor(() => {
      const el = document.querySelector('.abm');
      expect(el).not.toBeNull();
      return el;
    });
    const nela = within(abertura);
    expect(nela.getByRole('heading', { name: /Vantagem operacional em\s*análise técnica\./ })).toBeInTheDocument();
    // O selo entrou no lugar das tags "Análise·Gráficos·Mercado": ele diz
    // o que o produto FAZ, e não três palavras soltas.
    expect(abertura.querySelector('.lp-selo'))
      .toHaveTextContent('Padrões detectados por machine learning');
    expect(abertura.querySelector('.abm-tags')).toBeNull();
    // CTA ÚNICO. O "Ver planos" ao lado dele saiu — planos agora é item de
    // menu, e o hero tem um caminho só.
    expect(nela.getByRole('button', { name: /Acessar a plataforma/ })).toBeInTheDocument();
    expect(nela.queryByRole('button', { name: /Explorar TradeZen/ })).not.toBeInTheDocument();
    expect(abertura.querySelectorAll('.abm-cta')).toHaveLength(1);
    expect(nela.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    // POR TEXTO, e não por role: o jsdom aplica o CSS base mas NÃO avalia
    // media query, então "Comece grátis" e o menu do meio ficam no
    // display:none que só vale abaixo de 768px. Pela especificação de
    // accessible name, nó oculto tem nome vazio — a consulta por role não
    // acha nem com hidden:true. É limite do ambiente, não da tela.
    expect(nela.getByText('Comece grátis')).toBeInTheDocument();
    // usa a mesma foto de fundo do celular
    expect(abertura.getAttribute('style')).toMatch(/hero-bg/);
  });

  it('abertura desktop: botão Entrar leva pra /login', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const abertura = await waitFor(() => {
      const el = document.querySelector('.abm');
      expect(el).not.toBeNull();
      return el;
    });
    await user.click(within(abertura).getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/login'));
  });

  it('abertura desktop: sem conta, o CTA leva pro cadastro', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(await screen.findByRole('button', { name: /Acessar a plataforma/ }));

    await waitFor(() => expect(window.location.pathname).toBe('/cadastro'));
  });

  it('renderiza a landing mobile com título e CTA', async () => {
    renderApp('/', { mobile: true });

    expect(await screen.findByRole('heading', { name: /Vantagem operacional em\s*análise técnica\./ })).toBeInTheDocument();
    expect(document.querySelector('.lp-selo'))
      .toHaveTextContent('Padrões detectados por machine learning');
    expect(screen.getByRole('button', { name: /Acessar a plataforma/ })).toBeInTheDocument();
  });

  it('landing mobile: sem conta, o CTA leva pro cadastro', async () => {
    const user = userEvent.setup();
    renderApp('/', { mobile: true });

    await user.click(await screen.findByRole('button', { name: /Acessar a plataforma/ }));

    await waitFor(() => expect(window.location.pathname).toBe('/cadastro'));
  });

  it('renderiza /mercados sem crash', async () => {
    renderApp('/mercados');

    await waitFor(() => expect(document.querySelector('nav.nav')).not.toBeNull());
    expect(screen.queryByText('Página não encontrada')).not.toBeInTheDocument();
  });

  it('rota inexistente mostra a página 404', async () => {
    renderApp('/rota-que-nao-existe');

    expect(await screen.findByText('Página não encontrada')).toBeInTheDocument();
  });

  it('rotas de auth renderizam a tela certa', async () => {
    renderApp('/login');
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  });
});

describe('Abertura — os caminhos da hero', () => {
  it('"Planos" leva pra página de vendas', async () => {
    const user = userEvent.setup();
    renderApp('/');

    // Por texto — ver a nota sobre media query no primeiro teste.
    await user.click(await screen.findByText('Planos', {}, { timeout: 5000 }));

    await waitFor(() => expect(window.location.pathname).toBe('/pagina-de-vendas'));
  });

  // EXPLORAR SEM CONTA. O CTA do hero virou único e manda quem não tem
  // conta pro cadastro, mas a promessa de usar de graça é antiga — então o
  // caminho continua, como item de menu. Este teste é o que garante que
  // ele não suma numa próxima mexida na vitrine.
  it('"Explorar" abre o produto sem exigir login', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(await screen.findByText('Explorar', {}, { timeout: 5000 }));

    await waitFor(() => expect(window.location.pathname).toBe('/mercados'));
  });

  it('no celular, explorar sem conta está no hambúrguer', async () => {
    const user = userEvent.setup();
    renderApp('/', { mobile: true });

    await user.click(await screen.findByRole('button', { name: 'Abrir menu' }, { timeout: 5000 }));
    await user.click(screen.getByRole('button', { name: 'Explorar mercados' }));

    await waitFor(() => expect(window.location.pathname).toBe('/mercados'));
  });
});

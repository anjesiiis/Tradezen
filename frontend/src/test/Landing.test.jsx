import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Landing from '../pages/Landing.jsx';

const css = fs.readFileSync(path.resolve(__dirname, '../styles/appCss.js'), 'utf-8');

const montar = () => render(<MemoryRouter><Landing /></MemoryRouter>);
const abrirMenu = async (user) => {
  await user.click(screen.getByRole('button', { name: 'Abrir menu' }));
};

describe('menu da abertura no celular', () => {
  it('abre com os três destinos', async () => {
    const user = userEvent.setup();
    montar();
    await abrirMenu(user);

    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(menu).toBeInTheDocument();
    for (const rotulo of ['Explorar mercados', 'Entrar', 'Criar conta grátis']) {
      expect(screen.getAllByText(rotulo).length).toBeGreaterThan(0);
    }
  });

  it('separa navegação de ações de conta', async () => {
    const user = userEvent.setup();
    montar();
    await abrirMenu(user);

    // O risco fica DEPOIS de "Explorar mercados" e ANTES de "Entrar": é o
    // que diz que navegar e criar conta são coisas diferentes.
    const menu = document.body.querySelector('.abm-menu');
    const filhos = [...menu.children];
    const risco = filhos.findIndex((n) => n.classList.contains('abm-menu-risco'));
    expect(filhos[risco - 1].textContent).toBe('Explorar mercados');
    expect(filhos[risco + 1].textContent).toBe('Entrar');
  });

  it('"Criar conta grátis" é o único em destaque de CTA', async () => {
    const user = userEvent.setup();
    montar();
    await abrirMenu(user);

    const ctas = document.body.querySelectorAll('.abm-menu .abm-menu-cta');
    expect(ctas).toHaveLength(1);
    expect(ctas[0].textContent).toBe('Criar conta grátis');
  });

  it('clicar fora fecha o menu', async () => {
    const user = userEvent.setup();
    montar();
    await abrirMenu(user);
    expect(screen.getByRole('navigation', { name: 'Menu' })).toBeInTheDocument();

    // Antes só o <main> fechava: tocar no rodapé deixava o menu aberto.
    await user.click(document.body);

    expect(screen.queryByRole('navigation', { name: 'Menu' })).toBeNull();
  });

  // A trava mais importante do arquivo. O menu vivia dentro de .abm-head,
  // que está dentro de .abm — e .abm é position:fixed com z-index:1000,
  // isto é, contexto de empilhamento próprio. Um z-index 9999 lá dentro
  // não vale 9999 na página: vale 9999 DENTRO dos 1000 do .abm. Era isso
  // que deixava o texto da home (que o Dashboard monta atrás da landing na
  // rota "/") atravessar o menu.
  it('o menu é filho do <body>, não do cabeçalho', async () => {
    const user = userEvent.setup();
    const { container } = montar();
    await abrirMenu(user);

    expect(container.querySelector('.abm-menu')).toBeNull();
    const menu = document.body.querySelector('.abm-menu');
    expect(menu).not.toBeNull();
    expect(menu.parentElement).toBe(document.body);
  });

  it('Esc fecha o menu', async () => {
    const user = userEvent.setup();
    montar();
    await abrirMenu(user);

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('navigation', { name: 'Menu' })).toBeNull();
  });

  it('clicar num item fecha o menu', async () => {
    const user = userEvent.setup();
    montar();
    await abrirMenu(user);

    await user.click(document.body.querySelector('.abm-menu button'));

    expect(screen.queryByRole('navigation', { name: 'Menu' })).toBeNull();
  });
});

// Travas de CSS: o que se perderia num ajuste distraído no appCss.
describe('o estilo do menu da abertura', () => {
  const regra = css.slice(css.indexOf('.abm-menu{'), css.indexOf('@keyframes abmMenuDesce'));

  it('o fundo é sólido, não translúcido', () => {
    // Era rgba(15,19,28,.94) + blur: sobre a foto do herói, os 6% de
    // transparência deixavam o texto de trás atravessar o menu.
    expect(regra).toContain('background:#0f1118');
    expect(regra).not.toContain('rgba(15,19,28');
    expect(regra).not.toContain('backdrop-filter');
  });

  it('tem respiro entre os itens', () => {
    expect(regra).toContain('gap:8px');
    expect(regra).toContain('padding:16px 20px');
  });

  it('fica acima de tudo na home', () => {
    expect(regra).toContain('z-index:9999');
    // fixed, não absolute: no <body> um absolute se mediria pela página
    // inteira e o menu andaria junto com a rolagem.
    expect(regra).toContain('position:fixed');
  });

  it('cada item tem alvo de toque de 44px', () => {
    const item = css.slice(css.indexOf('.abm-menu button{'), css.indexOf('.abm-menu button:hover'));
    expect(item).toContain('min-height:44px');
    expect(item).toContain('font-size:16px');
    // Sem isto "Criar conta grátis" quebrava em duas linhas.
    expect(item).toContain('white-space:nowrap');
  });

  it('o hambúrguer e o "Entrar" também têm 44px', () => {
    const botao = css.slice(css.indexOf('.abm-menu-btn{'), css.indexOf('.abm-menu-btn svg{'));
    expect(botao).toContain('min-height:44px');
    expect(css.slice(css.indexOf('.abm-entrar{'), css.indexOf('.abm-menu-btn{')))
      .toContain('min-height:44px');
  });
});

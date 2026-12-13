import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderApp } from './helpers.jsx';
import { RECURSOS } from '../pages/Landing.jsx';
import { CSS } from '../styles/appCss.js';

const ler = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const FONTE = ler('src/pages/Landing.jsx');

const abrirLanding = async () => {
  renderApp('/');
  return waitFor(() => {
    const el = document.querySelector('.abm');
    expect(el).not.toBeNull();
    return el;
  });
};

describe('Hero', () => {
  it('tem o selo, o título e o subtítulo novo', async () => {
    const abm = await abrirLanding();

    expect(abm.querySelector('.lp-selo')).toHaveTextContent('Padrões detectados por machine learning');
    expect(within(abm).getByRole('heading', { level: 1 }))
      .toHaveTextContent('Vantagem operacional em análise técnica.');
    expect(abm.querySelector('.lp-sub').textContent)
      .toMatch(/Pare de procurar padrões manualmente/);
  });

  it('destaca "machine learning" e "em tempo real" no subtítulo', async () => {
    const abm = await abrirLanding();

    const fortes = [...abm.querySelectorAll('.lp-sub b')].map((b) => b.textContent);
    expect(fortes).toEqual(['machine learning', 'em tempo real']);
  });

  it('as 3 pills são os diferenciais reais, sem número nenhum', async () => {
    const abm = await abrirLanding();

    const pills = [...abm.querySelectorAll('.lp-pills li')].map((l) => l.textContent.trim());
    expect(pills).toEqual(['ML treinado', 'Tempo real', 'Mercados globais']);
    for (const p of pills) expect(p).not.toMatch(/\d/);
  });

  it('CTA ÚNICO: um botão principal só', async () => {
    const abm = await abrirLanding();

    expect(abm.querySelectorAll('.abm-cta')).toHaveLength(1);
    expect(abm.querySelectorAll('.abm-cta-2')).toHaveLength(0);
    expect(within(abm).getByRole('button', { name: /Acessar a plataforma/ })).toBeInTheDocument();
    // Nada de "ver demonstração" nem de segundo caminho no hero.
    expect(within(abm).queryByText(/demonstra/i)).not.toBeInTheDocument();
  });
});

// A regra mais importante desta tela. O pedido foi explícito, e o produto
// é educacional pra iniciante: número inventado aqui vira expectativa de
// retorno lá na frente.
describe('NADA INVENTADO na vitrine', () => {
  it('nenhuma contagem de usuários, nenhum avatar', async () => {
    const abm = await abrirLanding();

    expect(abm.textContent).not.toMatch(/\d+\s*(mil|k)\s*(traders|usuári|pessoas)/i);
    expect(abm.textContent).not.toMatch(/traders? (ativos|cadastrad)/i);
    expect(abm.querySelectorAll('img')).toHaveLength(0);
  });

  it('nenhuma porcentagem em lugar nenhum da página', async () => {
    const abm = await abrirLanding();

    // Pega "87%", "87 %" e "87 por cento".
    expect(abm.textContent).not.toMatch(/\d\s*%/);
    expect(abm.textContent).not.toMatch(/por cento/i);
  });

  it('o cartão flutuante NÃO diz confiança — esse número não existe', async () => {
    const abm = await abrirLanding();

    const aviso = abm.querySelector('.lp-previa-aviso');
    expect(aviso).toHaveTextContent('Padrão detectado');
    expect(aviso).toHaveTextContent('Bandeira de alta em PETR4 · diário');
    // O que o sistema produz é `qualidade` (0 a 8), que mede quão bem FEITA
    // está a marcação — não a chance de o padrão dar certo. Uma
    // porcentagem aqui seria lida como taxa de acerto do modelo.
    expect(aviso.textContent).not.toMatch(/confian|acerto|precis/i);
  });

  it('nenhum depoimento e nenhuma marca parceira', async () => {
    const abm = await abrirLanding();

    expect(abm.textContent).not.toMatch(/depoimento|parceir|"[^"]{40,}"/i);
  });

  it('os textos dos 4 recursos são exatamente os aprovados', () => {
    expect(RECURSOS.map((r) => r.titulo)).toEqual([
      'Padrões detectados automaticamente',
      'Alertas em tempo real',
      'Múltiplos gráficos e indicadores',
      'Mercados globais integrados',
    ]);
    // "milhares" é a única quantidade, e é a que o pedido escreveu — vaga
    // de propósito, porque o número exato muda a cada treino.
    for (const r of RECURSOS) expect(r.texto).not.toMatch(/\d/);
  });
});

describe('Prévia do produto', () => {
  it('é desenhada em HTML/CSS, não é screenshot', async () => {
    const abm = await abrirLanding();

    // Nenhum <img>: um PNG do dashboard envelheceria sozinho e passaria
    // dos 200KB que o CLAUDE.md permite por imagem.
    expect(abm.querySelector('.lp-previa img')).toBeNull();
    expect(abm.querySelector('.lp-previa-grafico')).not.toBeNull();
    expect(abm.querySelectorAll('.lp-previa-linha').length).toBeGreaterThan(3);
  });

  it('está rotulada como ilustração', async () => {
    const abm = await abrirLanding();

    expect(abm.querySelector('.lp-previa-barra small')).toHaveTextContent('ilustração');
  });

  it('as linhas da lista são formas, sem ticker nem preço inventado', async () => {
    const abm = await abrirLanding();

    for (const linha of abm.querySelectorAll('.lp-previa-linha')) {
      expect(linha.textContent).toBe('');
    }
  });

  it('usa os tokens do tema, então acompanha o tema claro', () => {
    expect(FONTE).toMatch(/var\(--up\)/);
    expect(FONTE).toMatch(/var\(--down\)/);
  });
});

describe('Menu e rotas', () => {
  it('"Plataforma" rola até a seção de recursos', async () => {
    const user = userEvent.setup();
    const rolou = vi.fn();
    Element.prototype.scrollIntoView = rolou;
    await abrirLanding();

    await user.click(screen.getByText('Plataforma'));

    expect(rolou).toHaveBeenCalled();
    expect(document.getElementById('recursos')).not.toBeNull();
  });

  it('"Recursos" abre um aviso honesto, não um menu vazio', async () => {
    const user = userEvent.setup();
    await abrirLanding();

    await user.click(screen.getByText('Recursos'));

    // Dropdown que abre vazio parece defeito; um que diz o que vem, não.
    expect(document.querySelector('.lp-nav-menu')).toHaveTextContent(/Em breve/);
  });

  it('"Entrar" vai pra /login, que é a rota que existe', async () => {
    const user = userEvent.setup();
    const abm = await abrirLanding();

    await user.click(within(abm).getByRole('button', { name: 'Entrar' }));

    // O mockup pedia /entrar. Essa rota não existe: o botão apontaria pro
    // 404. A rota real é /login.
    await waitFor(() => expect(window.location.pathname).toBe('/login'));
  });

  it('"Comece grátis" vai pro cadastro', async () => {
    const user = userEvent.setup();
    const abm = await abrirLanding();

    await user.click(within(abm).getByText('Comece grátis'));

    await waitFor(() => expect(window.location.pathname).toBe('/cadastro'));
  });

  it('nenhum destino da tela aponta pra rota que não existe', () => {
    const destinos = [...FONTE.matchAll(/ir\("([^"]+)"\)/g)].map((m) => m[1]);
    const APP = ler('src/App.jsx');
    expect(destinos.length).toBeGreaterThan(3);
    for (const d of new Set(destinos)) {
      // /mercados cai no Dashboard pelo caminho padrão do Router.
      const existe = d === '/mercados'
        || APP.includes(`pathname === "${d}"`)
        || APP.includes(`startsWith("${d}")`);
      expect(existe, `rota inexistente na landing: ${d}`).toBe(true);
    }
  });

  it('logado, o CTA vai pro produto em vez do cadastro', () => {
    // O caminho com sessão não dá pra exercitar aqui (o AuthContext real
    // precisaria de uma sessão do Supabase), então o que se trava é a
    // decisão em si.
    expect(FONTE).toMatch(/ir\(user \? "\/mercados" : "\/cadastro"\)/);
  });
});

describe('Responsividade', () => {
  it('celular primeiro: duas colunas só a partir de 1024px', () => {
    // Tablet fica EMPILHADO a pedido — em 768px as duas colunas dariam
    // 384px cada e a prévia não seria reconhecível.
    const mil = CSS.slice(CSS.indexOf('@media (min-width:1024px){'));
    const hero = mil.slice(mil.indexOf('.lp-hero{'), mil.indexOf('}', mil.indexOf('.lp-hero{')));
    expect(hero).toMatch(/flex-direction:row/);
    expect(mil).toMatch(/\.lp-hero-texto\{flex:0 1 60%/);
    expect(mil).toMatch(/\.lp-previa\{flex:0 1 40%/);
  });

  it('o menu do meio e o hambúrguer se revezam no breakpoint', () => {
    expect(CSS).toMatch(/\.lp-nav\{display:none\}/);
    const setecentos = CSS.slice(CSS.indexOf('@media (min-width:768px){'));
    expect(setecentos).toMatch(/\.lp-nav\{display:flex/);
    expect(setecentos).toMatch(/\.lp \.abm-menu-btn\{display:none\}/);
  });

  it('no celular o CTA é de largura cheia', () => {
    expect(CSS).toMatch(/\.lp-ctas \.abm-cta\{width:100%/);
  });

  it('recursos: 1 coluna no celular, 2 no tablet, 4 no desktop', () => {
    expect(CSS).toMatch(/\.lp-recursos-grade\{display:grid;grid-template-columns:1fr/);
    expect(CSS.slice(CSS.indexOf('@media (min-width:768px){'))).toMatch(/grid-template-columns:repeat\(2,1fr\)/);
    expect(CSS.slice(CSS.indexOf('@media (min-width:1024px){'))).toMatch(/grid-template-columns:repeat\(4,1fr\)/);
  });
});

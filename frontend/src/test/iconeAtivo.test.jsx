import { render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { IconeAtivo } from '../components/IconeAtivo.jsx';

const fonte = readFileSync(resolve(process.cwd(), 'src/components/IconeAtivo.jsx'), 'utf8');

describe('IconeAtivo — imagens por tipo de ativo', () => {
  it('ação da B3 mostra o logo da empresa', () => {
    const { container } = render(<IconeAtivo ticker="TOTS3.SA" simbolo="TOTS3"/>);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toContain('totvs.com');
    expect(img.getAttribute('alt')).toBe('TOTS3');
  });

  it('cripto mostra o logo da moeda', () => {
    const { container } = render(<IconeAtivo ticker="BTC-USD" simbolo="BTC"/>);
    expect(container.querySelector('img').getAttribute('src')).toContain('bitcoin.png');
  });

  it('índice mostra a BANDEIRA do país, não logo', () => {
    const { container } = render(<IconeAtivo ticker="^BVSP" simbolo="IBOV"/>);
    expect(container.querySelector('img')).toBeNull();
    const svg = container.querySelector('svg');
    expect(svg.getAttribute('aria-label')).toBe('IBOV');
    // verde e amarelo do Brasil
    expect(svg.innerHTML).toContain('#009C3B');
    expect(svg.innerHTML).toContain('#FFDF00');
  });

  it('índice americano usa a bandeira dos EUA', () => {
    for (const t of ['^GSPC', '^NDX', '^IXIC', '^DJI']) {
      const { container } = render(<IconeAtivo ticker={t} simbolo="X"/>);
      expect(container.querySelector('svg').innerHTML).toContain('#B22234');
    }
  });

  it('commodity mostra o símbolo da matéria-prima', () => {
    const { container } = render(<IconeAtivo ticker="GC=F" simbolo="OURO"/>);
    expect(container.querySelector('text').textContent).toBe('Au');
  });

  it('forex mostra o símbolo da moeda', () => {
    const { container } = render(<IconeAtivo ticker="USDBRL=X" simbolo="USD/BRL"/>);
    expect(container.querySelector('text').textContent).toBe('R$');
  });

  it('ticker desconhecido cai na inicial, sem quebrar', () => {
    const { container } = render(<IconeAtivo ticker="ZZZZ9.SA" simbolo="ZZZZ9"/>);
    expect(container.querySelector('text').textContent).toBe('Z');
  });

  it('logo é carregado só quando aparece na tela', () => {
    const { container } = render(<IconeAtivo ticker="TOTS3.SA" simbolo="TOTS3"/>);
    expect(container.querySelector('img').getAttribute('loading')).toBe('lazy');
  });
});

// Travas de código-fonte: o que se perderia num ajuste distraído.
describe('o catálogo de ícones', () => {
  it('BRAP4 NÃO tem entrada — nenhum domínio dela devolve ícone', () => {
    // Medido em seis variantes (bradespar.com.br, .com, .bradesco,
    // ri., bradespar.bradesco.com.br, infoinvest): todas 404. Entrada
    // aqui deixaria um quadradinho vazio em vez do círculo com a letra.
    expect(fonte.includes('"BRAP4.SA":')).toBe(false);
  });

  // Estes três domínios não são os óbvios, e é de propósito: o óbvio
  // devolvia 16px ou 32px, que a 26px na tela fica borrado. Se alguém
  // "arrumar" pra petrobras.com.br, a qualidade cai sem ninguém notar.
  it('os domínios escolhidos por resolução não voltam pro óbvio', () => {
    expect(fonte).toContain('investidorpetrobras.com.br');  // PETR4: 32px -> 128px
    expect(fonte).toContain('bradescori.com.br');           // BBDC4: 16px -> 128px
    expect(fonte).toContain('"TAEE11.SA"');
    expect(fonte).toMatch(/TAEE11\.SA[^}]*taesa\.com&/);      // TAEE11: 16px -> 128px
  });

  it('cobertura: 36 ações da B3 com logo', () => {
    const acoes = fonte.match(/"[A-Z]{4}\d{1,2}\.SA":\s*\{ tipo:"img"/g) || [];
    expect(acoes.length).toBe(36);
  });

  it('bandeira é SVG, não emoji (emoji de bandeira não renderiza no Windows)', () => {
    expect(fonte).not.toMatch(/🇧🇷|🇺🇸/);
    expect(fonte).toMatch(/BANDEIRAS\s*=/);
  });

  // O serviço de favicon do Google RESPONDE 301 pra t{0..3}.gstatic.com, e
  // a CSP vale pro destino do redirecionamento também. Sem esses hosts
  // liberados, TODO logo de ação falha e cai no círculo com a letra —
  // exatamente o sintoma que parecia "os logos nunca foram implementados".
  // Só o host de partida no img-src não basta.
  it('os destinos do redirecionamento do favicon estão na CSP', () => {
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'));
    const csp = vercel.headers
      .flatMap((r) => r.headers)
      .find((h) => h.key === 'Content-Security-Policy').value;
    const imgSrc = csp.match(/img-src[^;]*/)[0];
    for (const host of ['t0.gstatic.com', 't1.gstatic.com', 't2.gstatic.com', 't3.gstatic.com']) {
      expect(imgSrc, `${host} fora do img-src: os logos de ação não carregam`).toContain(host);
    }
  });

  it('todo logo externo vem de domínio liberado na CSP', () => {
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'));
    const csp = vercel.headers
      .flatMap((r) => r.headers)
      .find((h) => h.key === 'Content-Security-Policy').value;
    const imgSrc = csp.match(/img-src[^;]*/)[0];
    for (const url of fonte.match(/https:\/\/[a-z0-9.]+/g) || []) {
      const host = url.replace('https://', '');
      expect(imgSrc, `${host} não está em img-src da CSP`).toContain(host);
    }
  });
});

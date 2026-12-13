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

  // Commodity era um círculo com duas letras ("Au", "WTI", "Sj"), o que
  // obriga a LER pra reconhecer. Virou desenho: a forma diz a família
  // (moedas, gota, espiga, grão) e a cor diz qual.
  it('commodity mostra desenho, não mais as duas letras', () => {
    const { container } = render(<IconeAtivo ticker="GC=F" simbolo="OURO"/>);
    expect(container.querySelector('text')).toBeNull();
    expect(container.querySelector('svg').getAttribute('aria-label')).toBe('OURO');
    // ouro = moedas empilhadas, no dourado pedido
    expect(container.innerHTML).toContain('#F4C430');
    expect(container.querySelectorAll('ellipse').length).toBeGreaterThanOrEqual(3);
  });

  it('a mesma família compartilha a forma e se distingue pela cor', () => {
    const svg = (t) => render(<IconeAtivo ticker={t} simbolo="X"/>).container.innerHTML;
    // ouro e prata são os dois moedas, em cores diferentes
    expect(svg('GC=F')).toContain('#F4C430');
    expect(svg('SI=F')).toContain('#C9CDD4');
    // petróleo é gota, não moeda
    expect(svg('CL=F')).toContain('path');
    // soja é espiga, no verde-oliva pedido
    expect(svg('ZS=F')).toContain('#7A8B3A');
  });

  // Até aqui o par de moedas mostrava UM símbolo ("R$" pra USDBRL=X), o que
  // descrevia só metade do par e era ambíguo entre os quatro dólares do
  // catálogo. Agora mostra as duas bandeiras, na ordem em que o par se lê.
  it('par de moedas mostra as DUAS bandeiras, não um símbolo', () => {
    const { container } = render(<IconeAtivo ticker="USDBRL=X" simbolo="USD/BRL"/>);
    expect(container.querySelector('text')).toBeNull();
    // Dois recortes = dois círculos de bandeira; um só seria meia informação.
    expect(container.querySelectorAll('clipPath')).toHaveLength(2);
    expect(container.querySelector('svg').getAttribute('aria-label'))
      .toBe('dólar americano / real');
  });

  it('a bandeira da moeda BASE fica na frente', () => {
    // Ordem de pintura do SVG: o último clipPath é o de cima. Em EURJPY=X
    // o euro é a base, então o clip do euro tem que vir depois do do iene.
    const { container } = render(<IconeAtivo ticker="EURJPY=X" simbolo="EUR/JPY"/>);
    const ids = [...container.querySelectorAll('clipPath')].map(c => c.id);
    expect(ids[ids.length - 1]).toContain('-a-');
  });

  it('moeda fora do mapa de países cai no fallback, não em meia bandeira', () => {
    // "XYZ" não existe: melhor o círculo com a letra do que um par com uma
    // bandeira só, que pareceria imagem que não carregou.
    const { container } = render(<IconeAtivo ticker="USDXYZ=X" simbolo="USD/XYZ"/>);
    expect(container.querySelector('text')).not.toBeNull();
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

describe('ícones de commodity', () => {
  it('cobre as 21 commodities do catálogo do backend', async () => {
    const { COMMODITIES, desenhoDaCommodity } = await import('../lib/iconesCommodities.jsx');
    expect(Object.keys(COMMODITIES)).toHaveLength(21);
    // as 8 que aparecem no dashboard (resumo: True em backend/ativos.py)
    for (const t of ['GC=F', 'SI=F', 'CL=F', 'BZ=F', 'NG=F', 'ZC=F', 'ZS=F', 'KC=F']) {
      expect(desenhoDaCommodity(t), `${t} sem desenho`).toBeTruthy();
    }
  });

  it('ticker que não é commodity devolve null, sem quebrar', async () => {
    const { desenhoDaCommodity } = await import('../lib/iconesCommodities.jsx');
    for (const t of ['PETR4.SA', 'BTC-USD', 'USDBRL=X', '^BVSP', 'inexistente']) {
      expect(desenhoDaCommodity(t)).toBeNull();
    }
  });

  it('as cores pedidas estão nos ativos certos', async () => {
    const { desenhoDaCommodity } = await import('../lib/iconesCommodities.jsx');
    expect(desenhoDaCommodity('GC=F').cor).toBe('#F4C430');   // ouro dourado
    expect(desenhoDaCommodity('ZS=F').cor).toBe('#7A8B3A');   // soja verde-oliva
    // petróleo em cinza-escuro
    expect(desenhoDaCommodity('CL=F').cor).toBe('#3A3F47');
  });

  it('nenhuma depende de biblioteca externa', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const fonte = readFileSync(resolve(process.cwd(), 'src/lib/iconesCommodities.jsx'), 'utf8');
    expect(fonte).not.toMatch(/from ["']lucide/);
    expect(fonte).not.toMatch(/https?:\/\//);   // nenhuma URL: nada de rede, nada de CSP
  });
});

/**
 * TRADEZEN — ÍCONES DAS COMMODITIES
 * =================================
 *
 * Antes cada commodity era um círculo com duas letras: "Au", "WTI", "Sj".
 * Funciona, mas obriga a LER pra reconhecer, e numa lista de dezenas de
 * linhas o olho quer reconhecer sem ler.
 *
 * Desenhados aqui, inline, e não trazidos de uma biblioteca de ícones:
 * são quatro formas, e o projeto já tem este padrão em
 * lib/bandeirasGlobo.jsx. Uma dependência nova custaria bundle, auditoria
 * e atualização pra sempre — por quatro desenhos de dez linhas.
 *
 * QUATRO FORMAS, NÃO VINTE E UMA. Ninguém reconhece a diferença entre um
 * desenho de soja e um de farelo de soja a 26px. O que distingue dentro da
 * família é a COR: ouro é dourado, prata é cinza-claro, cobre é alaranjado.
 * A forma diz o ramo; a cor diz qual.
 *
 * Cada desenho vive numa caixa de 24×24 e quem usa escala e recorta.
 */

/** Moedas empilhadas — metais. */
const moedas = (cor) => (
  <>
    <ellipse cx="12" cy="16.5" rx="7.5" ry="3.2" fill={cor} opacity="0.55"/>
    <ellipse cx="12" cy="13" rx="7.5" ry="3.2" fill={cor} opacity="0.78"/>
    <ellipse cx="12" cy="9.5" rx="7.5" ry="3.2" fill={cor}/>
    <ellipse cx="12" cy="9.5" rx="4" ry="1.5" fill="#000" opacity="0.18"/>
  </>
);

/** Gota — petróleo e gás. */
const gota = (cor) => (
  <>
    <path d="M12 3.5c3.6 4.3 6 7.4 6 10.1a6 6 0 0 1-12 0c0-2.7 2.4-5.8 6-10.1Z" fill={cor}/>
    <path d="M9.4 13.6c0 2 1.2 3.4 2.9 3.8" stroke="#fff" strokeWidth="1.2"
          fill="none" opacity="0.55" strokeLinecap="round"/>
  </>
);

/** Espiga — grãos. */
const espiga = (cor) => (
  <>
    <path d="M12 21V8" stroke={cor} strokeWidth="1.8" strokeLinecap="round"/>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <ellipse cx="8.6" cy={8 + i * 3.1} rx="3" ry="1.7" fill={cor}
                 transform={`rotate(-32 8.6 ${8 + i * 3.1})`}/>
        <ellipse cx="15.4" cy={8 + i * 3.1} rx="3" ry="1.7" fill={cor}
                 transform={`rotate(32 15.4 ${8 + i * 3.1})`}/>
      </g>
    ))}
  </>
);

/** Grão com fenda — café, cacau, açúcar, algodão, suco, boi. */
const grao = (cor) => (
  <>
    <ellipse cx="12" cy="12" rx="6.6" ry="8.4" fill={cor} transform="rotate(-28 12 12)"/>
    <path d="M9 17.4c2.4-3.6 3.6-7.2 6-10.8" stroke="#000" strokeWidth="1.5"
          fill="none" opacity="0.3" strokeLinecap="round"/>
  </>
);

// ticker → [forma, cor]. A cor é a da própria matéria quando ela tem uma
// (ouro dourado, cobre alaranjado, café marrom); quando não tem, é a da
// família, pra o grupo se reconhecer de relance na lista.
const COMMODITIES = {
  // ── Metais ──
  "GC=F": [moedas, "#F4C430"],   // ouro
  "SI=F": [moedas, "#C9CDD4"],   // prata
  "HG=F": [moedas, "#C87533"],   // cobre
  "PL=F": [moedas, "#A9B4C2"],   // platina
  "PA=F": [moedas, "#8E9BAE"],   // paládio
  // ── Energia ──
  "CL=F": [gota, "#3A3F47"],     // WTI
  "BZ=F": [gota, "#1B3A57"],     // Brent
  "NG=F": [gota, "#4A90D9"],     // gás natural
  "HO=F": [gota, "#6B4E31"],     // óleo de aquecimento
  "RB=F": [gota, "#C0392B"],     // gasolina
  // ── Grãos ──
  "ZC=F": [espiga, "#F4C430"],   // milho
  "ZS=F": [espiga, "#7A8B3A"],   // soja, verde-oliva
  "ZW=F": [espiga, "#D9A441"],   // trigo
  "ZM=F": [espiga, "#9A8352"],   // farelo de soja
  "ZL=F": [gota, "#C8B560"],     // óleo de soja — é óleo, então é gota
  // ── Softs e outros ──
  "KC=F": [grao, "#6F4E37"],     // café
  "CC=F": [grao, "#4B2E20"],     // cacau
  "SB=F": [grao, "#E8D8C3"],     // açúcar
  "CT=F": [grao, "#E8EDF2"],     // algodão
  "OJ=F": [grao, "#F39C12"],     // suco de laranja
  "LE=F": [grao, "#A0522D"],     // boi gordo
};

/** O desenho de uma commodity, ou null se o ticker não for uma. */
export function desenhoDaCommodity(ticker) {
  const achado = COMMODITIES[ticker];
  if (!achado) return null;
  const [forma, cor] = achado;
  return { conteudo: forma(cor), cor };
}

export { COMMODITIES };

/**
 * TRADEZEN — BANDEIRAS E SÍMBOLOS DOS MERCADOS DO GLOBO
 * =====================================================
 *
 * Cada desenho é feito numa caixa de 24×24 e quem usa escala e recorta
 * num círculo. São simplificados de propósito: a 22px na tela, estrela de
 * bandeira e faixa fina viram sujeira — o que se reconhece nesse tamanho é
 * a combinação de cores e uma forma grande.
 *
 * POR QUE SVG INLINE E NÃO ARQUIVOS EM assets/markets/
 * O globo é redesenhado a cada quadro (requestAnimationFrame) com o
 * desenho IMPERATIVO — ver o comentário no topo de GlobeD3.jsx. Ícone em
 * arquivo viraria <image href="..."> com uma requisição por bandeira, e
 * cada uma precisaria entrar no img-src da CSP. Inline não pede rede, não
 * toca na CSP e escala sem perder nitidez, que era o motivo de o pedido
 * querer SVG em vez de PNG.
 *
 * O mapa é por PAÍS, campo que já existe em lib/mercadosGlobais.js. Os
 * dois mercados sem país (commodities e cripto) entram por id.
 */

// ── Bandeiras, por país (o texto exato de `pais` em MERCADOS_GLOBAIS) ──
export const BANDEIRAS = {
  "Brasil": (
    <>
      <rect width="24" height="24" fill="#009C3B"/>
      <path d="M12 3.5 22 12 12 20.5 2 12Z" fill="#FFDF00"/>
      <circle cx="12" cy="12" r="4.1" fill="#002776"/>
      <path d="M8.1 10.6c2.7-1.1 5.6-.5 7.5 1.2" stroke="#fff" strokeWidth="1.1" fill="none"/>
    </>
  ),
  "Estados Unidos": (
    <>
      <rect width="24" height="24" fill="#fff"/>
      {[0, 2, 4, 6, 8, 10].map((i) => (
        <rect key={i} y={i * 2.18} width="24" height="2.18" fill="#B22234"/>
      ))}
      <rect width="10.5" height="13" fill="#3C3B6E"/>
    </>
  ),
  "Reino Unido": (
    <>
      <rect width="24" height="24" fill="#012169"/>
      <path d="M0 0 24 24M24 0 0 24" stroke="#fff" strokeWidth="4.5"/>
      <path d="M0 0 24 24M24 0 0 24" stroke="#C8102E" strokeWidth="2.2"/>
      <path d="M12 0v24M0 12h24" stroke="#fff" strokeWidth="6.5"/>
      <path d="M12 0v24M0 12h24" stroke="#C8102E" strokeWidth="3.6"/>
    </>
  ),
  "Alemanha": (
    <>
      <rect width="24" height="8" fill="#000"/>
      <rect y="8" width="24" height="8" fill="#DD0000"/>
      <rect y="16" width="24" height="8" fill="#FFCE00"/>
    </>
  ),
  "Japão": (
    <>
      <rect width="24" height="24" fill="#fff"/>
      <circle cx="12" cy="12" r="6.2" fill="#BC002D"/>
    </>
  ),
  "China": (
    <>
      <rect width="24" height="24" fill="#DE2910"/>
      <path d="M6 5.2 7.1 8.4 4.4 6.4h3.4L5.1 8.4Z" fill="#FFDE00"/>
      <circle cx="12.4" cy="4.4" r="1.1" fill="#FFDE00"/>
      <circle cx="14.6" cy="7.2" r="1.1" fill="#FFDE00"/>
      <circle cx="13.9" cy="10.8" r="1.1" fill="#FFDE00"/>
    </>
  ),
  "França": (
    <>
      <rect width="8" height="24" fill="#0055A4"/>
      <rect x="8" width="8" height="24" fill="#fff"/>
      <rect x="16" width="8" height="24" fill="#EF4135"/>
    </>
  ),
  "Zona do Euro": (
    <>
      <rect width="24" height="24" fill="#003399"/>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <circle key={i} r="1.05" fill="#FFCC00"
                  cx={12 + Math.sin(a) * 6.6} cy={12 - Math.cos(a) * 6.6}/>
        );
      })}
    </>
  ),
};

// Hong Kong usa a da China: a bandeira própria é uma flor branca de cinco
// pétalas que, a 22px, vira um borrão indistinguível de qualquer outra
// coisa branca sobre vermelho.
BANDEIRAS["China (Hong Kong)"] = BANDEIRAS["China"];

// ── Mercados sem país: símbolo em vez de bandeira ──
export const SIMBOLOS = {
  cripto: (
    <>
      <circle cx="12" cy="12" r="12" fill="#F7931A"/>
      <path d="M9 6.5h4.1c2 0 3.2.9 3.2 2.5 0 1.1-.6 1.9-1.6 2.2 1.3.3 2 1.1 2 2.4 0 1.8-1.4 2.9-3.6 2.9H9Zm2.1 1.8v2.3h1.7c.9 0 1.4-.4 1.4-1.2s-.5-1.1-1.4-1.1Zm0 4v2.4h1.9c1 0 1.5-.4 1.5-1.2s-.5-1.2-1.5-1.2Z" fill="#fff"/>
      <path d="M11 4.6h1.3v2H11Zm2.4 0h1.3v2h-1.3ZM11 17.4h1.3v2H11Zm2.4 0h1.3v2h-1.3Z" fill="#fff"/>
    </>
  ),
  commodities: (
    <>
      <circle cx="12" cy="12" r="12" fill="#2A2A2A"/>
      <path d="M4.5 15.5h15l-1.6-5.2H6.1Z" fill="#FFD700"/>
      <path d="M6.6 10.3 8 7h8l1.4 3.3Z" fill="#E6C200"/>
    </>
  ),
};

/** O desenho de um mercado: bandeira do país, ou símbolo quando não há país. */
export function desenhoDoMercado(mercado) {
  return SIMBOLOS[mercado.id] || BANDEIRAS[mercado.pais] || null;
}

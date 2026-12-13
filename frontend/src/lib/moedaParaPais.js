/**
 * TRADEZEN — DE QUE PAÍS É CADA MOEDA
 * ===================================
 *
 * Um par de moedas não tem logo: EURUSD=X não é uma empresa nem um token,
 * é a razão entre duas economias. O desenho honesto de um par, então, são
 * as DUAS bandeiras — a base na frente, a cotada atrás —, não um símbolo
 * só ("$") que já era ambíguo entre dólar americano, canadense, australiano
 * e singapurense.
 *
 * O código ISO do par vem do próprio ticker do Yahoo: as três primeiras
 * letras são a moeda base, as três seguintes a cotada, e `=X` é o sufixo.
 * Por isso não existe aqui uma lista de pares — só uma de MOEDAS. Par novo
 * no catálogo (backend/ativos.py) passa a funcionar sozinho, desde que as
 * duas moedas dele estejam abaixo.
 */

// Cada moeda, o país dela em ISO 3166-1 alpha-2 (que é a chave usada em
// BANDEIRAS, no IconeAtivo), e o nome por extenso pro texto alternativo.
export const MOEDAS = {
  USD: { pais: "us", nome: "dólar americano" },
  EUR: { pais: "eu", nome: "euro" },
  BRL: { pais: "br", nome: "real" },
  JPY: { pais: "jp", nome: "iene" },
  GBP: { pais: "gb", nome: "libra esterlina" },
  CHF: { pais: "ch", nome: "franco suíço" },
  CAD: { pais: "ca", nome: "dólar canadense" },
  AUD: { pais: "au", nome: "dólar australiano" },
  NZD: { pais: "nz", nome: "dólar neozelandês" },
  CNY: { pais: "cn", nome: "yuan" },
  HKD: { pais: "hk", nome: "dólar de Hong Kong" },
  INR: { pais: "in", nome: "rupia" },
  KRW: { pais: "kr", nome: "won" },
  MXN: { pais: "mx", nome: "peso mexicano" },
  ARS: { pais: "ar", nome: "peso argentino" },
  NOK: { pais: "no", nome: "coroa norueguesa" },
  SEK: { pais: "se", nome: "coroa sueca" },
  SGD: { pais: "sg", nome: "dólar de Singapura" },
  TRY: { pais: "tr", nome: "lira turca" },
  ZAR: { pais: "za", nome: "rand" },
};

/**
 * Lê um ticker de par e devolve `{ base, cotada }`, cada um com `codigo`,
 * `pais` e `nome` — ou null se não for um par, ou se alguma das duas
 * moedas não estiver no mapa.
 *
 * O "ou" do final é de propósito: com uma bandeira só, o ícone duplo
 * mostraria meia informação e pareceria um bug de carregamento. Melhor
 * cair no fallback de texto inteiro, que ao menos é consistente.
 */
export function moedasDoPar(ticker) {
  const m = /^([A-Z]{3})([A-Z]{3})=X$/.exec(String(ticker || "").toUpperCase());
  if (!m) return null;
  const base = MOEDAS[m[1]];
  const cotada = MOEDAS[m[2]];
  if (!base || !cotada) return null;
  return {
    base: { codigo: m[1], ...base },
    cotada: { codigo: m[2], ...cotada },
  };
}

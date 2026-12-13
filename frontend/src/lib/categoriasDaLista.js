import { API } from "./api.js";

/**
 * TRADEZEN — AS CATEGORIAS DA LISTA DA HOME, SOB DEMANDA
 * ======================================================
 *
 * A lista da home nasceu em cima do /mercado, que traz um resumo só: os 73
 * ativos marcados com `resumo` no catálogo do backend. Isso dava 5 índices
 * e 8 commodities — o catálogo tem 21 de cada.
 *
 * POR QUE NÃO SE RESOLVEU LIGANDO O `resumo` DE TODOS
 * O /mercado monta a lista inteira a cada aquecimento de cache, de 6 em 6,
 * com repescagem em SEQUÊNCIA pros que falham. Esse caminho já derrubou o
 * servidor: com o cache vazio depois da hibernação do Render, uma
 * requisição segurava uma thread por minutos e 40 delas esgotavam o pool —
 * nem o /health respondia. Levar a lista de 73 pra ~130 dobraria o custo
 * de TODA abertura da home, inclusive pra quem nunca abre essas abas.
 *
 * Então cada aba busca a SUA categoria quando é aberta, em
 * /mercado/categoria/{mercado}, que tem cache próprio de 5 minutos. Quem
 * só olha "Ações" não paga pelos índices.
 *
 * O que já veio no /mercado continua valendo: a aba aparece na hora com o
 * que existe e completa quando a categoria chega. Ninguém olha pra tabela
 * vazia esperando a rede.
 */

// Lembrança por categoria, enquanto a aba está aberta. O backend já tem
// cache de 5 min; isto evita até a ida à rede ao alternar entre abas, que
// é o uso comum (clicar numa, voltar pra outra, voltar de novo).
const VALIDADE_MS = 5 * 60 * 1000;
const lembrado = new Map();

/** Quanto se espera antes de desistir. O Render free dorme; ver topVolateis.js. */
export const ESPERA_MAX_MS = 12000;

export function esquecerCategorias() {
  lembrado.clear();
}

/**
 * O resumo de uma categoria do catálogo.
 * @returns {Promise<Array>} lista no mesmo formato do /mercado, ou [] se
 *   não deu (o chamador já tem o que veio do /mercado pra mostrar).
 */
export async function buscarCategoria(mercado) {
  if (!mercado) return [];
  const guardado = lembrado.get(mercado);
  if (guardado && Date.now() - guardado.quando < VALIDADE_MS) return guardado.dados;

  // Timeout na marra: `fetch` não tem um. Sem isto, um servidor que demora
  // a responder deixa a aba em "Carregando cotações…" pra sempre.
  const freio = new AbortController();
  const corte = setTimeout(() => freio.abort(), ESPERA_MAX_MS);
  try {
    const r = await fetch(`${API}/mercado/categoria/${encodeURIComponent(mercado)}`, {
      signal: freio.signal,
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const corpo = await r.json();
    const dados = Array.isArray(corpo?.dados) ? corpo.dados : [];
    // Resposta "aquecendo" vem com lista vazia: NÃO se guarda, senão a aba
    // ficaria 5 minutos presa ao vazio enquanto o servidor já terminou.
    if (dados.length) lembrado.set(mercado, { dados, quando: Date.now() });
    return dados;
  } finally {
    clearTimeout(corte);
  }
}

/**
 * Junta o que veio do /mercado com o que veio da categoria, sem repetir.
 *
 * A categoria ganha quando o mesmo ticker está nos dois: ela foi buscada
 * agora, o resumo pode ser de cinco minutos atrás.
 */
export function juntarPorTicker(doResumo, daCategoria) {
  const mapa = new Map();
  for (const a of doResumo || []) if (a?.ticker) mapa.set(a.ticker, a);
  for (const a of daCategoria || []) if (a?.ticker) mapa.set(a.ticker, a);
  return [...mapa.values()];
}

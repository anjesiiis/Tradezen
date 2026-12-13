/**
 * TRADEZEN — ORDENAÇÃO DA LISTA DE ATIVOS DA HOME
 * ===============================================
 *
 * Separado do componente porque é a única parte com regra de verdade: o
 * que fazer com o ativo que não tem o número da coluna.
 *
 * ATIVO SEM DADO VAI SEMPRE PRO FIM, suba ou desça a ordem. Tratar
 * ausência como zero colocaria um índice sem cotação no meio da lista
 * ordenada por preço, como se valesse zero — e em volume, onde a maioria
 * dos índices não publica o número, isso embaralharia a tabela toda.
 */

export const COLUNAS_ORDENAVEIS = {
  nome: "simbolo",
  ultimo: "preco",
  variacao: "variacao",
  pct: "variacao_pct",
  volume: "volume",
};

/** A ordem padrão de cada aba, quando ninguém clicou em cabeçalho nenhum. */
export function ordemPadrao(lista) {
  // Quem mais se mexeu hoje primeiro: é a pergunta de quem está
  // procurando o que olhar. Era assim antes das colunas ordenáveis e
  // continua sendo o ponto de partida.
  return [...lista].sort(
    (a, b) => Math.abs(b.variacao_pct || 0) - Math.abs(a.variacao_pct || 0),
  );
}

export function ordenar(lista, campo, desc = true) {
  if (!campo) return ordemPadrao(lista);
  const sinal = desc ? -1 : 1;

  return [...lista].sort((a, b) => {
    const x = a?.[campo];
    const y = b?.[campo];

    if (campo === "simbolo") {
      return String(x || "").localeCompare(String(y || ""), "pt-BR") * sinal;
    }

    const temX = Number.isFinite(x);
    const temY = Number.isFinite(y);
    // Sem dado vai pro fim nos DOIS sentidos — ver o cabeçalho do arquivo.
    if (!temX && !temY) return 0;
    if (!temX) return 1;
    if (!temY) return -1;
    return (x - y) * sinal;
  });
}

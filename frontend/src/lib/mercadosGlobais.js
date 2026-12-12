// As seis bolsas que aparecem no globo e na lista de Mercados Globais.
//
// `indice` é o ticker que o backend já entende (Yahoo Finance) — é com ele
// que a variação do dia é buscada e é pra ele que o botão "Ver índice"
// leva, na mesma tela de gráfico do resto do app.

// Filtros ao lado do globo.
export const CATEGORIAS = [
  { id: "moeda", rotulo: "Moeda" },
  { id: "indice", rotulo: "Índice" },
  { id: "acao", rotulo: "Ações" },
  { id: "outro", rotulo: "Cripto e Commodities" },
];

export const MERCADOS_GLOBAIS = [
  {
    id: "b3",
    codigo: "IBOV",
    categoria: "indice",
    sigla: "B3",
    nome: "B3 — Brasil, Bolsa, Balcão",
    cidade: "São Paulo",
    pais: "Brasil",
    continente: "América do Sul",
    indice: "^BVSP",
    nomeIndice: "Ibovespa",
    cor: "#22C55E",
    lat: -23.55,
    lng: -46.63,
    descricao: "Única bolsa de valores do Brasil, resultado da fusão entre a BM&FBovespa e a Cetip. O Ibovespa reúne as ações mais negociadas do país.",
  },
  {
    id: "nyse",
    codigo: "SPX",
    categoria: "indice",
    sigla: "NYSE",
    nome: "New York Stock Exchange",
    cidade: "Nova York",
    pais: "Estados Unidos",
    continente: "América do Norte",
    indice: "^GSPC",
    nomeIndice: "S&P 500",
    cor: "#60A5FA",
    lat: 40.71,
    lng: -74.01,
    descricao: "A maior bolsa do mundo em valor de mercado das empresas listadas. O S&P 500 acompanha as 500 maiores companhias americanas.",
  },
  {
    id: "lse",
    codigo: "FTSE",
    categoria: "indice",
    sigla: "LSE",
    nome: "London Stock Exchange",
    cidade: "Londres",
    pais: "Reino Unido",
    continente: "Europa",
    indice: "^FTSE",
    nomeIndice: "FTSE 100",
    cor: "#A78BFA",
    lat: 51.515,
    lng: -0.092,
    descricao: "Uma das bolsas mais antigas em funcionamento, aberta desde 1801. O FTSE 100 reúne as cem maiores empresas listadas em Londres.",
  },
  {
    id: "tse",
    codigo: "N225",
    categoria: "indice",
    sigla: "TSE",
    nome: "Tokyo Stock Exchange",
    cidade: "Tóquio",
    pais: "Japão",
    continente: "Ásia",
    indice: "^N225",
    nomeIndice: "Nikkei 225",
    cor: "#F59E0B",
    lat: 35.681,
    lng: 139.767,
    descricao: "A maior bolsa da Ásia e uma das primeiras a abrir no dia, por causa do fuso. O Nikkei 225 é o termômetro do mercado japonês.",
  },
  {
    id: "fse",
    codigo: "DAX",
    categoria: "indice",
    sigla: "FSE",
    nome: "Frankfurt Stock Exchange",
    cidade: "Frankfurt",
    pais: "Alemanha",
    continente: "Europa",
    indice: "^GDAXI",
    nomeIndice: "DAX",
    cor: "#FB923C",
    lat: 50.114,
    lng: 8.678,
    descricao: "Principal bolsa da Alemanha e porta de entrada do mercado da zona do euro. O DAX acompanha as maiores empresas alemãs.",
  },
  {
    id: "hkex",
    codigo: "HSI",
    categoria: "indice",
    sigla: "HKEX",
    nome: "Hong Kong Stock Exchange",
    cidade: "Hong Kong",
    pais: "China (Hong Kong)",
    continente: "Ásia",
    indice: "^HSI",
    nomeIndice: "Hang Seng",
    cor: "#F472B6",
    lat: 22.281,
    lng: 114.158,
    descricao: "Principal ponte entre o capital internacional e as empresas chinesas. O Hang Seng é o índice de referência da região.",
  },
];


// ── MOEDAS ────────────────────────────────────────────────────
// Onde fica quem emite a moeda (banco central), não a bolsa. Verde-menta
// pra se distinguir dos índices à primeira vista, e ponto um pouco menor
// (ver GlobeD3), já que são mais e não devem poluir o mapa.
const VERDE_MOEDA = "#34D399";

export const MOEDAS_GLOBAIS = [
  {
    id: "brl",
    codigo: "BRL",
    categoria: "moeda",
    sigla: "BRL",
    nome: "Real Brasileiro",
    cidade: "Brasília",
    pais: "Brasil",
    continente: "América do Sul",
    indice: "USDBRL=X",
    nomeIndice: "USD/BRL",
    cor: VERDE_MOEDA,
    lat: -15.78,
    lng: -47.93,
    descricao: "Moeda oficial do Brasil, emitida pelo Banco Central em Brasília.",
  },
  {
    id: "usd",
    codigo: "USD",
    categoria: "moeda",
    sigla: "USD",
    nome: "Dólar Americano",
    cidade: "Washington",
    pais: "Estados Unidos",
    continente: "América do Norte",
    indice: "DX-Y.NYB",
    nomeIndice: "Índice do Dólar",
    cor: VERDE_MOEDA,
    lat: 38.89,
    lng: -77.04,
    descricao: "Principal moeda de reserva global, emitida pelo Federal Reserve em Washington.",
  },
  {
    id: "eur",
    codigo: "EUR",
    categoria: "moeda",
    sigla: "EUR",
    nome: "Euro",
    cidade: "Frankfurt",
    pais: "Zona do Euro",
    continente: "Europa",
    indice: "EURUSD=X",
    nomeIndice: "EUR/USD",
    cor: VERDE_MOEDA,
    lat: 50.11,
    lng: 8.68,
    descricao: "Moeda oficial da Zona do Euro, gerida pelo Banco Central Europeu em Frankfurt.",
  },
  {
    id: "gbp",
    codigo: "GBP",
    categoria: "moeda",
    sigla: "GBP",
    nome: "Libra Esterlina",
    cidade: "Londres",
    pais: "Reino Unido",
    continente: "Europa",
    indice: "GBPUSD=X",
    nomeIndice: "GBP/USD",
    cor: VERDE_MOEDA,
    lat: 51.514,
    lng: -0.089,
    descricao: "Moeda do Reino Unido, uma das mais antigas em circulação no mundo.",
  },
  {
    id: "cny",
    codigo: "CNY",
    categoria: "moeda",
    sigla: "CNY",
    nome: "Yuan Chinês",
    cidade: "Xangai",
    pais: "China",
    continente: "Ásia",
    indice: "CNY=X",
    nomeIndice: "USD/CNY",
    cor: VERDE_MOEDA,
    lat: 31.23,
    lng: 121.47,
    descricao: "Moeda oficial da China, emitida pelo Banco Popular da China. Hub financeiro em Xangai.",
  },
];


// ── AÇÕES ─────────────────────────────────────────────────────
// Dois pontos, um por praça, em dourado — a cor separa à primeira vista
// de moeda (verde) e índice (azul). Ficam de propósito uns décimos de
// grau ao lado do ponto do índice da mesma cidade, pra não sumirem um
// debaixo do outro.
const DOURADO = "#F59E0B";

export const ACOES_GLOBAIS = [
  {
    id: "b3_acoes",
    codigo: "B3",
    categoria: "acao",
    sigla: "B3",
    nome: "Ações da B3",
    cidade: "São Paulo",
    pais: "Brasil",
    continente: "América do Sul",
    praca: "B3",
    cor: DOURADO,
    lat: -23.57,
    lng: -46.6,
    descricao: "As ações mais negociadas do pregão brasileiro, por volume do dia.",
  },
  {
    id: "nyse_acoes",
    codigo: "NYSE",
    categoria: "acao",
    sigla: "NYSE",
    nome: "Ações da NYSE",
    cidade: "Nova York",
    pais: "Estados Unidos",
    continente: "América do Norte",
    praca: "NYSE",
    cor: DOURADO,
    lat: 40.73,
    lng: -74.03,
    descricao: "As ações americanas mais negociadas do dia, por volume.",
  },
];

// Commodity e cripto não são bolsa nem moeda de país, então entram numa
// categoria própria — em roxo, pra não se confundirem com as outras três.
const ROXO = "#A78BFA";

export const OUTROS_GLOBAIS = [
  {
    id: "commodities",
    codigo: "CME",
    categoria: "outro",
    grupo: "commodity",
    sigla: "Commodities",
    nome: "Bolsa de Chicago (CME)",
    cidade: "Chicago",
    pais: "Estados Unidos",
    continente: "América do Norte",
    indice: "GC=F",
    nomeIndice: "Ouro (futuro)",
    cor: ROXO,
    lat: 41.88,
    lng: -87.63,
    descricao: "Onde se formam os preços de ouro, petróleo, soja e café. A CME é a maior bolsa de futuros do mundo, e é dela que sai a referência que o Brasil usa pra exportar.",
  },
  {
    id: "cripto",
    categoria: "outro",
    grupo: "cripto",
    codigo: "CRIPTO",
    sigla: "Criptomoedas",
    nome: "Mercado de cripto",
    cidade: "Sem sede",
    pais: "Sem país",
    continente: "—",
    indice: "BTC-USD",
    nomeIndice: "Bitcoin",
    cor: ROXO,
    // No meio do Atlântico de propósito, e não num país: cripto não tem
    // bolsa nem banco central, negocia 24 horas e em toda parte. Qualquer
    // coordenada aqui seria chute — esta ao menos não finge ser uma sede.
    lat: 14,
    lng: -32,
    descricao: "Não tem bolsa, sede nem país: negocia 24 horas por dia, direto entre as corretoras. Por isso o ponto fica no meio do oceano — não há onde colocá-lo.",
  },
];

/**
 * Tudo que o globo desenha. A lista de cards da tela Mercados Globais
 * continua sendo só MERCADOS_GLOBAIS (bolsas) — moeda entra no mapa, não
 * naquela lista.
 */
export const PONTOS_DO_GLOBO = [
  ...MERCADOS_GLOBAIS, ...MOEDAS_GLOBAIS, ...ACOES_GLOBAIS, ...OUTROS_GLOBAIS,
];

/** Variação do dia a partir dos candles: último fechamento contra o anterior. */
export function variacaoDoDia(candles) {
  if (!candles || candles.length < 2) return null;
  const hoje = candles[candles.length - 1].fechamento;
  const ontem = candles[candles.length - 2].fechamento;
  if (!ontem) return null;
  return { fechamento: hoje, variacao: ((hoje - ontem) / ontem) * 100 };
}

/**
 * UM ÍCONE POR PAÍS, no lugar de um por mercado.
 * =============================================
 *
 * O globo mostrava três bandeiras do Brasil (B3 em São Paulo, BRL em
 * Brasília, ações em São Paulo) e quatro dos Estados Unidos (Nova York,
 * Washington, Nova York de novo e Chicago). Com a bolinha de 4px dava pra
 * conviver; com a bandeira de 22px virou repetição sem informação.
 *
 * COMO OS FILTROS CONTINUAM FUNCIONANDO
 * Esta função agrupa o que JÁ passou pelo filtro, nunca a lista inteira.
 * Então desmarcar "Moeda" não some com a bandeira do Brasil (que ainda tem
 * índice e ações), mas some com a do Euro e a do Yuan, cujos países só têm
 * moeda. E o rótulo do grupo lista só o que sobrou — some do texto também.
 * Agrupar antes de filtrar inverteria isso e deixaria o filtro inerte.
 *
 * QUAL PONTO REPRESENTA O GRUPO
 * O da BOLSA (categoria "indice"), porque é um lugar de verdade: a B3 fica
 * em São Paulo, a NYSE em Nova York. "BRL" está em Brasília, que é onde
 * fica o Banco Central e não a bolsa. Sem bolsa no grupo, vale o primeiro.
 *
 * O representante é devolvido INTEIRO, com todos os seus campos, pra que o
 * popup e o clique continuem recebendo um mercado de verdade e não
 * precisem saber que existe agrupamento.
 */
export function agruparPorPais(pontos) {
  const grupos = new Map();
  for (const p of pontos) {
    // Sem país é mercado global (cripto): cada um é seu próprio grupo.
    const chave = p.pais && p.pais !== "Sem país" ? p.pais : `solo:${p.id}`;
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(p);
  }

  return [...grupos.values()].map((membros) => {
    const principal = membros.find((m) => m.categoria === "indice") || membros[0];
    if (membros.length === 1) return principal;
    return {
      ...principal,
      agrupados: membros,
      // "Brasil — IBOV · BRL · B3". O travessão separa o lugar do que se
      // negocia nele; o ponto médio separa os mercados entre si.
      rotuloGrupo: `${principal.pais} — ${membros.map((m) => m.codigo || m.sigla).join(" · ")}`,
    };
  });
}

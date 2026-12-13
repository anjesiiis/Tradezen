import { useEffect, useMemo, useState } from "react";
import { IconeAtivo } from "./IconeAtivo.jsx";
import { fmtP } from "../lib/mercado.js";
import { buscarCategoria, juntarPorTicker } from "../lib/categoriasDaLista.js";
import { COLUNAS_ORDENAVEIS, ordenar } from "../lib/ordenarLista.js";

/**
 * TRADEZEN — LISTA DE ATIVOS DA HOME
 * ==================================
 *
 * Entrou no lugar do card do IBOV, que ocupava metade da tela pra mostrar
 * UM ativo. O mesmo espaço agora mostra dezenas, com abas por mercado.
 *
 * TODOS OS NÚMEROS VÊM DO /mercado, o mesmo resumo que o card antigo
 * usava. Nada aqui é inventado — e as colunas que o projeto não tem dado
 * pra preencher simplesmente não existem (ver o comentário de COLUNAS).
 */

// A aba "Popular" é curadoria, não filtro: é a lista que responde "o que
// eu olharia primeiro". A ORDEM importa e é a de quem abre a home no
// Brasil — índice de casa, dólar, e aí o resto do mundo.
const POPULARES = [
  "^BVSP",      // IBOV
  "USDBRL=X",   // dólar
  "PETR4.SA",
  "VALE3.SA",
  "BTC-USD",
  "GC=F",       // ouro
  "^GSPC",      // S&P 500
  "^NDX",       // Nasdaq 100
];

// `categoria` é o que a aba pede ao /mercado/categoria/{...} quando é
// aberta. Sem ela, a aba mostra só o que veio no /mercado — é o caso de
// "Ações", que tem 37 papéis no resumo e cobre três mercados.
const ABAS = [
  { id: "acoes",       rotulo: "Ações",         mercados: ["B3", "NYSE", "NASDAQ"], categoria: null },
  { id: "popular",     rotulo: "Popular",       mercados: null,                     categoria: null },
  { id: "indices",     rotulo: "Índices",       mercados: ["INDICE"],               categoria: "INDICE" },
  { id: "commodities", rotulo: "Commodities",   mercados: ["COMMODITY"],            categoria: "COMMODITY" },
  { id: "cripto",      rotulo: "Criptomoedas",  mercados: ["CRIPTO"],               categoria: "CRIPTO" },
];

// As colunas que dá pra ordenar clicando. "Subjacente" e "Atualizado"
// ficam de fora: a primeira repete a ordem de Nome, e a segunda é a mesma
// data pra quase todo ativo (o resumo é diário), então ordenar por ela
// embaralharia a tabela sem responder pergunta nenhuma.
const CABECALHOS = [
  { id: "nome",       rotulo: "Nome",       classe: "lpop-col-nome" },
  { id: null,         rotulo: "Subjacente", classe: "lpop-esconde" },
  { id: "ultimo",     rotulo: "Último",     classe: "lpop-num" },
  { id: "variacao",   rotulo: "Variação",   classe: "lpop-num lpop-esconde" },
  { id: "pct",        rotulo: "Var. %",     classe: "lpop-num" },
  { id: "volume",     rotulo: "Vol.",       classe: "lpop-num lpop-esconde" },
  { id: null,         rotulo: "Atualizado", classe: "lpop-num lpop-esconde" },
];

/**
 * AS COLUNAS, E AS QUE NÃO EXISTEM.
 *
 * O pedido listava "Vol." e "Hora". Volume existe no dado e está aqui.
 * "Hora" NÃO: o resumo é construído com candles DIÁRIOS, então o
 * timestamp que temos é a abertura do dia, não a hora do último negócio.
 * Mostrar isso como hora diria "atualizado 00:00" pra todo ativo — número
 * errado com cara de certo. A coluna virou "Atualizado" e mostra a DATA,
 * que é a pergunta que esse dado responde de verdade: no fim de semana,
 * ela mostra sexta, e é isso que o usuário precisa saber.
 */
const COLUNAS_MOBILE = new Set(["nome", "ultimo", "pct"]);

function formatarVolume(v) {
  if (!Number.isFinite(v) || v <= 0) return "—";
  if (v >= 1e9) return `${(v / 1e9).toFixed(1).replace(".", ",")}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(".", ",")}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(1).replace(".", ",")}K`;
  return String(Math.round(v));
}

function formatarData(ms) {
  if (!Number.isFinite(ms)) return "—";
  try {
    return new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  } catch {
    return "—";
  }
}

/** A variação em dinheiro, com o sinal na frente. */
function formatarVariacao(v) {
  if (!Number.isFinite(v)) return "—";
  return `${v >= 0 ? "+" : "−"}${fmtP(Math.abs(v))}`;
}

export function ListaPopulares({ mercado = [], abrirAtivo }) {
  // A aba que abre é a PRIMEIRA da lista, lida de ABAS em vez de escrita
  // à mão. Um "popular" solto aqui faria a primeira aba aparecer sem estar
  // selecionada no dia em que alguém reordenasse — que é exatamente o que
  // acabou de acontecer quando Ações passou pra frente.
  const [aba, setAba] = useState(ABAS[0].id);
  // { campo, desc } — null enquanto ninguém clicou num cabeçalho.
  const [ordem, setOrdem] = useState(null);
  // O que veio das rotas por categoria, acumulado por mercado.
  const [porCategoria, setPorCategoria] = useState({});
  const [buscando, setBuscando] = useState(false);

  const abaAtual = ABAS.find((a) => a.id === aba);

  // A categoria da aba é buscada quando a aba É ABERTA, não no carregamento
  // da home — ver lib/categoriasDaLista.js pra o porquê.
  useEffect(() => {
    const categoria = abaAtual?.categoria;
    if (!categoria || porCategoria[categoria]) return undefined;
    let vivo = true;
    setBuscando(true);
    buscarCategoria(categoria)
      .then((dados) => { if (vivo && dados.length) setPorCategoria((a) => ({ ...a, [categoria]: dados })); })
      .catch(() => {})
      .finally(() => { if (vivo) setBuscando(false); });
    return () => { vivo = false; };
  }, [abaAtual?.categoria, porCategoria]);

  // Trocar de aba zera a ordenação: "maior volume" na aba de cripto não
  // quer dizer o mesmo que na de índices, e carregar a escolha de uma pra
  // outra faria a tabela abrir ordenada por um critério que a pessoa
  // escolheu pra outra lista.
  const trocarAba = (id) => { setAba(id); setOrdem(null); };

  const aoClicarCabecalho = (id) => {
    if (!id) return;
    const campo = COLUNAS_ORDENAVEIS[id];
    setOrdem((antes) => {
      // Mesma coluna: inverte. Terceiro clique volta pra ordem padrão da
      // aba — sem essa saída, não há como desfazer uma ordenação.
      if (antes?.campo !== campo) return { campo, desc: true };
      if (antes.desc) return { campo, desc: false };
      return null;
    });
  };

  const lista = useMemo(() => {
    if (aba === "popular") {
      // Curadoria: a ordem é a de POPULARES, e ativo que o resumo não
      // trouxe hoje (falha momentânea do Yahoo) só não aparece — melhor
      // uma linha a menos que uma linha vazia. NÃO entra na ordenação por
      // coluna: a graça da aba é justamente a ordem escolhida à mão.
      const porTicker = new Map(mercado.map((a) => [a.ticker, a]));
      return POPULARES.map((t) => porTicker.get(t)).filter(Boolean);
    }
    const alvo = abaAtual?.mercados;
    if (!alvo) return mercado;
    const juntos = juntarPorTicker(mercado, porCategoria[abaAtual.categoria]);
    const daAba = juntos.filter((a) => alvo.includes(a.mercado));
    return ordenar(daAba, ordem?.campo, ordem?.desc ?? true);
  }, [aba, abaAtual, mercado, porCategoria, ordem]);

  return (
    <div className="card lpop">
      <div className="lpop-abas" role="tablist" aria-label="Categorias de ativos">
        {ABAS.map((a) => (
          <button
            key={a.id}
            role="tab"
            aria-selected={aba === a.id}
            className={`lpop-aba ${aba === a.id ? "ativa" : ""}`}
            onClick={() => trocarAba(a.id)}
          >
            {a.rotulo}
          </button>
        ))}
      </div>

      <div className="lpop-rolagem">
        <table className="lpop-tabela">
          <thead>
            <tr>
              {CABECALHOS.map(({ id, rotulo, classe }) => {
                const campo = id && COLUNAS_ORDENAVEIS[id];
                const ativa = campo && ordem?.campo === campo;
                // A aba "Popular" é curadoria: a ordem é o conteúdo dela,
                // então ali os cabeçalhos não ordenam.
                const ordenavel = Boolean(campo) && aba !== "popular";
                return (
                  <th
                    key={rotulo}
                    className={`${classe}${ordenavel ? " lpop-th-ord" : ""}${ativa ? " ativa" : ""}`}
                    aria-sort={ativa ? (ordem.desc ? "descending" : "ascending") : undefined}
                  >
                    {ordenavel ? (
                      <button type="button" className="lpop-th-botao" onClick={() => aoClicarCabecalho(id)}>
                        {rotulo}
                        <span className="lpop-seta" aria-hidden="true">
                          {ativa ? (ordem.desc ? "▼" : "▲") : ""}
                        </span>
                      </button>
                    ) : rotulo}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && (
              <tr>
                <td colSpan={CABECALHOS.length} className="lpop-vazio">
                  {/* `mercado` vazio = o /mercado da home ainda não chegou,
                      e aí TODA aba está carregando, inclusive as que não
                      buscam categoria. Dizer "nenhuma cotação" nesse
                      instante seria afirmar que não há dado quando o que
                      houve foi que ele ainda não chegou. */}
                  {buscando || mercado.length === 0
                    ? "Carregando cotações…"
                    : "Nenhuma cotação disponível agora."}
                </td>
              </tr>
            )}
            {lista.map((a) => {
              const sobe = (a.variacao_pct || 0) >= 0;
              return (
                <tr
                  key={a.ticker}
                  className="lpop-linha"
                  onClick={() => abrirAtivo?.(a)}
                  title={`Abrir o gráfico de ${a.nome}`}
                >
                  <td className="lpop-col-nome">
                    <span className="lpop-nome">
                      <IconeAtivo ticker={a.ticker} simbolo={a.simbolo} tamanho={26} />
                      <span className="lpop-simbolo">{a.simbolo}</span>
                    </span>
                  </td>
                  <td className="lpop-esconde lpop-subjacente">{a.nome}</td>
                  <td className="lpop-num lpop-ultimo">{fmtP(a.preco)}</td>
                  <td className={`lpop-num lpop-esconde ${sobe ? "bup" : "bdn"}`}>
                    {formatarVariacao(a.variacao)}
                  </td>
                  <td className={`lpop-num ${sobe ? "bup" : "bdn"}`}>
                    {sobe ? "▲" : "▼"} {Math.abs(a.variacao_pct || 0).toFixed(2)}%
                  </td>
                  <td className="lpop-num lpop-esconde lpop-vol">{formatarVolume(a.volume)}</td>
                  <td className="lpop-num lpop-esconde lpop-vol">{formatarData(a.atualizado_em)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export { POPULARES, ABAS, CABECALHOS, formatarVolume, formatarVariacao, COLUNAS_MOBILE };
export default ListaPopulares;

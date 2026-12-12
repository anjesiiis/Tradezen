import { useMemo, useState } from "react";
import { IconeAtivo } from "./IconeAtivo.jsx";
import { fmtP } from "../lib/mercado.js";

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

const ABAS = [
  { id: "acoes",       rotulo: "Ações",         mercados: ["B3", "NYSE", "NASDAQ"] },
  { id: "popular",     rotulo: "Popular",       mercados: null },
  { id: "indices",     rotulo: "Índices",       mercados: ["INDICE"] },
  { id: "commodities", rotulo: "Commodities",   mercados: ["COMMODITY"] },
  { id: "cripto",      rotulo: "Criptomoedas",  mercados: ["CRIPTO"] },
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

  const lista = useMemo(() => {
    if (aba === "popular") {
      // Curadoria: a ordem é a de POPULARES, e ativo que o resumo não
      // trouxe hoje (falha momentânea do Yahoo) só não aparece — melhor
      // uma linha a menos que uma linha vazia.
      const porTicker = new Map(mercado.map((a) => [a.ticker, a]));
      return POPULARES.map((t) => porTicker.get(t)).filter(Boolean);
    }
    const alvo = ABAS.find((a) => a.id === aba)?.mercados;
    if (!alvo) return mercado;
    return mercado
      .filter((a) => alvo.includes(a.mercado))
      // Dentro de uma categoria, quem mais se mexeu hoje primeiro: é a
      // pergunta de quem está procurando o que olhar.
      .sort((a, b) => Math.abs(b.variacao_pct || 0) - Math.abs(a.variacao_pct || 0));
  }, [aba, mercado]);

  return (
    <div className="card lpop">
      <div className="lpop-abas" role="tablist" aria-label="Categorias de ativos">
        {ABAS.map((a) => (
          <button
            key={a.id}
            role="tab"
            aria-selected={aba === a.id}
            className={`lpop-aba ${aba === a.id ? "ativa" : ""}`}
            onClick={() => setAba(a.id)}
          >
            {a.rotulo}
          </button>
        ))}
      </div>

      <div className="lpop-rolagem">
        <table className="lpop-tabela">
          <thead>
            <tr>
              <th className="lpop-col-nome">Nome</th>
              <th className="lpop-esconde">Subjacente</th>
              <th className="lpop-num">Último</th>
              <th className="lpop-num lpop-esconde">Variação</th>
              <th className="lpop-num">Var. %</th>
              <th className="lpop-num lpop-esconde">Vol.</th>
              <th className="lpop-num lpop-esconde">Atualizado</th>
            </tr>
          </thead>
          <tbody>
            {lista.length === 0 && (
              <tr><td colSpan={7} className="lpop-vazio">Carregando cotações…</td></tr>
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

export { POPULARES, ABAS, formatarVolume, formatarVariacao, COLUNAS_MOBILE };
export default ListaPopulares;

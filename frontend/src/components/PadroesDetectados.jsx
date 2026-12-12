import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconeAtivo } from "./IconeAtivo.jsx";
import { MiniLine } from "./MiniLine.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { API } from "../lib/api.js";
import { tokenDaSessao } from "../lib/grafico/padroes.js";

/**
 * TRADEZEN — PADRÕES DETECTADOS
 * =============================
 *
 * Faixa que substituiu "Mais Ativos" no Dashboard: os padrões marcados
 * mais recentes, de qualquer ativo, com paywall pra quem não tem plano.
 *
 * TUDO AQUI É DADO REAL, vindo de /padroes — são as marcações feitas à mão
 * no painel de admin. Isso importa mais que o normal: é uma plataforma que
 * mostra preço pra trader iniciante, e um padrão inventado na tela inicial
 * seria indistinguível de um de verdade.
 *
 * POR ISSO O BLOQUEIO NÃO TEM CARTÃO FALSO ATRÁS.
 * O pedido original era desfocar os cartões. Não dá: o servidor não manda
 * padrão nenhum pra quem não tem plano — e tem de ser assim, senão
 * bastaria abrir o DevTools pra ler o conteúdo pago. Desfocar exigiria
 * inventar tickers e porcentagens pra borrar em cima. O que fica atrás do
 * convite são FORMAS, sem texto: dá a sensação de haver conteúdo ali (e
 * há) sem afirmar qual.
 */

// Qualidade vem de 0 a 8 no banco (meia estrela cada).
const estrelas = (q) => (Number.isFinite(q) ? (q / 2).toFixed(1).replace(".", ",") : null);

const soTicker = (t) => String(t || "").split(".")[0];

function Cartao({ p, aoAbrir }) {
  const sobe = p.direcao === "alta";
  const cor = sobe ? "var(--up)" : "var(--down)";
  return (
    <button
      type="button"
      className="pdet-card"
      onClick={() => aoAbrir(p.ticker)}
      title={`Abrir o gráfico de ${soTicker(p.ticker)}`}
    >
      <span className="pdet-topo">
        <IconeAtivo ticker={p.ticker} simbolo={soTicker(p.ticker)} tamanho={26} />
        <span className="pdet-ticker">{soTicker(p.ticker)}</span>
        {p.timeframe && <span className="pdet-tf">{p.timeframe}</span>}
      </span>

      <span className="pdet-padrao" style={{ color: cor }}>
        {sobe ? "▲" : "▼"} {p.padrao}
      </span>

      <span className="pdet-grafico">
        {p.serie?.length > 1 && <MiniLine data={p.serie} color={sobe ? "#00D68F" : "#FF4560"} />}
      </span>

      <span className="pdet-rodape">
        {/* QUALIDADE, não "confiança": a nota diz quão bem feita está a
            marcação, não quão provável é o padrão dar certo. Chamar de
            confiança transformaria curadoria em previsão de mercado. */}
        {estrelas(p.qualidade) && (
          <span className="pdet-qualidade" title="Qualidade da marcação, de 1 a 5">
            ★ {estrelas(p.qualidade)}
          </span>
        )}
        {p.resultado && (
          <span
            className="pdet-resultado"
            style={{ color: p.resultado === "sucesso" ? "var(--up)" : "var(--down)" }}
            title="O que aconteceu depois deste padrão"
          >
            {p.resultado === "sucesso" ? "confirmou" : "falhou"}
          </span>
        )}
      </span>
    </button>
  );
}

export function PadroesDetectados({ abrirAtivo }) {
  const { temAcesso, planoPronto } = useAuth();
  const navigate = useNavigate();
  const faixaRef = useRef(null);
  const [padroes, setPadroes] = useState([]);
  const [buscando, setBuscando] = useState(true);

  useEffect(() => {
    // Espera o plano resolver. Buscar antes manda o pedido sem token, ele
    // volta vazio, e quem paga veria o convite de assinatura.
    if (!planoPronto) return;
    if (!temAcesso) { setPadroes([]); setBuscando(false); return; }
    let vivo = true;
    (async () => {
      try {
        const token = await tokenDaSessao();
        const r = await fetch(`${API}/padroes?limite=12`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const d = await r.json();
        if (vivo) setPadroes(Array.isArray(d?.padroes) ? d.padroes : []);
      } catch {
        if (vivo) setPadroes([]);
      } finally {
        if (vivo) setBuscando(false);
      }
    })();
    return () => { vivo = false; };
  }, [planoPronto, temAcesso]);

  // Roda do mouse rola a faixa de lado. Tem que ser listener nativo com
  // { passive: false }: no React o wheel é passivo e o preventDefault()
  // seria ignorado (a página rolaria junto).
  useEffect(() => {
    const faixa = faixaRef.current;
    if (!faixa) return;
    const naRoda = (evento) => {
      if (!evento.deltaY) return;
      evento.preventDefault();
      faixa.scrollLeft += evento.deltaY;
    };
    faixa.addEventListener("wheel", naRoda, { passive: false });
    return () => faixa.removeEventListener("wheel", naRoda);
  }, [temAcesso]);

  const rolar = (direcao) => {
    const faixa = faixaRef.current;
    if (!faixa) return;
    const card = faixa.querySelector(".pdet-card");
    const passo = card ? card.getBoundingClientRect().width + 16 : 260;
    const quantos = Math.max(1, Math.floor(faixa.clientWidth / passo) - 1);
    faixa.scrollBy({ left: passo * quantos * direcao, behavior: "smooth" });
  };

  return (
    <section className="pdet">
      <div className="pdet-topo-barra">
        <h2 className="pdet-titulo">Padrões Detectados</h2>
        {!temAcesso && <span className="pdet-selo">🔒 Premium</span>}
        {temAcesso && padroes.length > 0 && (
          <span className="pdet-contagem">{padroes.length} marcados</span>
        )}
        {temAcesso && (
          <span className="pdet-setas">
            <button type="button" className="pdet-seta" onClick={() => rolar(-1)} aria-label="Anterior">◀</button>
            <button type="button" className="pdet-seta" onClick={() => rolar(1)} aria-label="Próximo">▶</button>
          </span>
        )}
      </div>

      <div className="pdet-area">
        <div className="pdet-faixa" ref={faixaRef} aria-hidden={temAcesso ? undefined : "true"}>
          {temAcesso
            ? padroes.map((p) => (
                <Cartao key={p.id} p={p} aoAbrir={(t) => abrirAtivo?.({ ticker: t })} />
              ))
            : /* Formas sem texto: nenhum ticker, nenhum número inventado.
                 Ver o comentário no topo do arquivo. */
              [0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="pdet-card pdet-card-vazio">
                  <span className="pdet-barra" style={{ width: "48%" }} />
                  <span className="pdet-barra" style={{ width: "72%" }} />
                  <span className="pdet-barra pdet-barra-alta" />
                  <span className="pdet-barra" style={{ width: "36%" }} />
                </div>
              ))}
        </div>

        {temAcesso && !buscando && padroes.length === 0 && (
          <p className="pdet-vazio">Nenhum padrão marcado ainda.</p>
        )}

        {!temAcesso && (
          <div className="pdet-bloqueio">
            <div className="pdet-convite">
              <span className="pdet-cadeado" aria-hidden="true">🔒</span>
              <strong className="pdet-convite-tit">Veja padrões em tempo real</strong>
              <span className="pdet-convite-sub">Desbloqueie com Premium</span>
              <button type="button" className="pdet-botao" onClick={() => navigate("/pagina-de-vendas")}>
                Ver planos
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default PadroesDetectados;

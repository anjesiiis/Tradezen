import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import heroBg from "../assets/hero-bg.jpg";
import { useAuth } from "../auth/AuthContext.jsx";
import { CSS } from "../styles/appCss.js";

/**
 * TRADEZEN — PÁGINA DE ABERTURA
 * =============================
 *
 * Hero em duas colunas no computador (texto à esquerda, prévia do produto
 * à direita) e empilhado no celular, seguido da faixa de recursos.
 *
 * O QUE NÃO ESTÁ AQUI, E É DE PROPÓSITO
 * Nenhum número de usuário, nenhuma métrica de acerto, nenhum depoimento,
 * nenhuma marca parceira. O pedido desta tela foi explícito nisso, e o
 * produto é educacional para iniciante — número inventado aqui vira
 * expectativa de retorno lá na frente.
 *
 * Por isso o cartão flutuante da prévia NÃO diz "87% de confiança", que o
 * mockup pedia: esse número não existe em lugar nenhum do sistema. O que
 * o TradeZen produz é `qualidade` (0 a 8, ver backend/sql/029), que mede
 * quão bem FEITA está a marcação — não a chance de o padrão dar certo.
 * Uma porcentagem na vitrine seria lida como taxa de acerto do modelo.
 */

// Âncora da seção de recursos, usada pelo menu "Plataforma".
const ID_RECURSOS = "recursos";

const RECURSOS = [
  {
    icone: "cerebro",
    titulo: "Padrões detectados automaticamente",
    texto: "Modelo de ML treinado com milhares de dados históricos identifica setups em formação.",
  },
  {
    icone: "raio",
    titulo: "Alertas em tempo real",
    texto: "Receba avisos no momento exato em que um padrão se confirma no mercado.",
  },
  {
    icone: "grafico",
    titulo: "Múltiplos gráficos e indicadores",
    texto: "Analise vários ativos lado a lado com os principais indicadores técnicos.",
  },
  {
    icone: "globo",
    titulo: "Mercados globais integrados",
    texto: "Bolsas das Américas, Europa, Ásia, criptomoedas e commodities em um só lugar.",
  },
];

// Ícones em SVG, não emoji: emoji muda de desenho em cada sistema e não
// aceita a cor do tema — num hero isso aparece.
function Icone({ nome }) {
  const comum = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" };
  if (nome === "cerebro") {
    return (
      <svg viewBox="0 0 24 24" {...comum}>
        <path d="M12 5.5a3 3 0 0 0-5.7-1.3A2.8 2.8 0 0 0 4 7a2.8 2.8 0 0 0 .6 1.7A3 3 0 0 0 5 14.3V16a3 3 0 0 0 4.5 2.6"/>
        <path d="M12 5.5a3 3 0 0 1 5.7-1.3A2.8 2.8 0 0 1 20 7a2.8 2.8 0 0 1-.6 1.7A3 3 0 0 1 19 14.3V16a3 3 0 0 1-4.5 2.6"/>
        <path d="M12 5.5v14"/>
      </svg>
    );
  }
  if (nome === "raio") return <svg viewBox="0 0 24 24" {...comum}><path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12z"/></svg>;
  if (nome === "grafico") {
    return (
      <svg viewBox="0 0 24 24" {...comum}>
        <path d="M3 21h18M6 17V9M11 17V5M16 17v-6M21 17v-9"/>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...comum}>
      <circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18"/>
    </svg>
  );
}

// ── Prévia do produto, desenhada em HTML/CSS ──────────────────
//
// NÃO é screenshot. Três razões, na ordem que pesou:
//   1. Um PNG do dashboard envelhece sozinho — toda mudança na tela real
//      deixa a vitrine mostrando a versão antiga, e ninguém lembra de
//      tirar foto de novo.
//   2. Captura de tela legível em monitor grande passa dos 200KB que o
//      CLAUDE.md permite por imagem, e entraria no caminho crítico do
//      primeiro carregamento.
//   3. Desenhada em CSS, ela usa os MESMOS tokens do app (--card, --up,
//      --down, --accent): quando o tema muda, a prévia muda junto.
//
// O conteúdo é ILUSTRATIVO e está rotulado como tal na tela. Os números
// são formas, não cotação: a landing não tem acesso ao /mercado (ela
// aparece antes do chunk do Dashboard) e inventar preço com cara de real
// seria pior que não mostrar nada.
function PreviaDoProduto() {
  return (
    <div className="lp-previa" aria-hidden="true">
      <div className="lp-previa-janela">
        <div className="lp-previa-barra">
          <span /><span /><span />
          <small>TradeZen · ilustração</small>
        </div>

        <div className="lp-previa-corpo">
          {/* Gráfico de velas decorativo, em proporções de pregão real */}
          <svg className="lp-previa-grafico" viewBox="0 0 200 92" preserveAspectRatio="none">
            {[
              [8, 46, 70, 40, 62], [20, 40, 66, 36, 44], [32, 34, 58, 30, 52],
              [44, 44, 72, 38, 50], [56, 30, 54, 26, 34], [68, 26, 48, 22, 44],
              [80, 36, 62, 32, 40], [92, 22, 44, 18, 30], [104, 26, 50, 24, 46],
              [116, 40, 64, 34, 44], [128, 20, 46, 16, 26], [140, 24, 42, 20, 38],
              [152, 32, 56, 28, 34], [164, 18, 40, 14, 22], [176, 22, 38, 18, 32],
            ].map(([x, topo, baixo, pavioAlto, corpo2], i) => {
              const sobe = corpo2 < (topo + baixo) / 2;
              const cor = sobe ? "var(--up)" : "var(--down)";
              return (
                <g key={i} stroke={cor} fill={cor}>
                  <line x1={x + 4} y1={pavioAlto} x2={x + 4} y2={baixo} strokeWidth="1" />
                  <rect x={x} y={Math.min(topo, corpo2)} width="8" height={Math.max(3, Math.abs(corpo2 - topo))} />
                </g>
              );
            })}
          </svg>

          {/* Lista de ativos, só como forma: barras, sem ticker nem preço */}
          <div className="lp-previa-lista">
            {[72, 54, 63, 45, 58, 40].map((largura, i) => (
              <div key={i} className="lp-previa-linha">
                <span className="lp-previa-bolinha" />
                <span className="lp-previa-barra-cinza" style={{ width: `${largura}%` }} />
                <span className={`lp-previa-pct ${i % 3 === 1 ? "cai" : "sobe"}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cartão flutuante: o aviso que o produto de fato manda. Diz o
          padrão, o ativo e o tempo gráfico — que é o que existe. Sem
          porcentagem de confiança: ver o comentário no topo do arquivo. */}
      <div className="lp-previa-aviso">
        <span className="lp-previa-sino">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>
          </svg>
        </span>
        <span className="lp-previa-aviso-texto">
          <strong>Padrão detectado</strong>
          <small>Bandeira de alta em PETR4 · diário</small>
        </span>
        <svg className="lp-previa-faisca" viewBox="0 0 48 20" aria-hidden="true">
          <path d="M1 16 8 12l6 4 7-9 6 5 7-11 6 7 6-3" fill="none" stroke="var(--up)" strokeWidth="1.6"
                strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}

function Abertura() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const [recursosAberto, setRecursosAberto] = useState(false);
  const cabecaRef = useRef(null);

  const ir = (rota) => { setMenuAberto(false); navigate(rota); };

  const verRecursos = () => {
    setMenuAberto(false);
    document.getElementById(ID_RECURSOS)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // "Acessar a plataforma": quem já entrou vai direto pro produto; quem
  // não entrou vai pro cadastro. Explorar sem conta continua existindo
  // pelo menu — a promessa de usar de graça é antiga e não se quebra aqui.
  const entrarNaPlataforma = () => ir(user ? "/mercados" : "/cadastro");

  // Clique fora fecha o dropdown de Recursos. Sem isto ele ficaria aberto
  // atrás do resto da página depois do primeiro clique.
  useEffect(() => {
    if (!recursosAberto) return undefined;
    const fora = (e) => { if (!cabecaRef.current?.contains(e.target)) setRecursosAberto(false); };
    document.addEventListener("click", fora);
    return () => document.removeEventListener("click", fora);
  }, [recursosAberto]);

  return (
    <div className="abm lp" style={{ "--hero": `url(${heroBg})` }}>
      <header className="abm-head" ref={cabecaRef}>
        <div className="abm-logo notranslate">
          <svg viewBox="0 0 28 24" aria-hidden="true">
            <path d="M5 2h20l-2.4 5.4H15L10.6 22H4.4L8.8 7.4H2.6z" fill="#2962ff"/>
            <path d="M16.8 10.4H27l-2.2 5.2h-4.1l-2.6 6.4h-5.9z" fill="#4d8bff"/>
          </svg>
          <b>TRADE<span>ZEN</span></b>
        </div>

        {/* Menu do meio: só no computador. No celular ele vira o
            hambúrguer que já existia, com os mesmos destinos. */}
        <nav className="lp-nav" aria-label="Seções">
          <button type="button" onClick={verRecursos}>Plataforma</button>
          <span className="lp-nav-drop">
            <button
              type="button"
              aria-expanded={recursosAberto}
              onClick={() => setRecursosAberto((v) => !v)}
            >
              Recursos
              <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            </button>
            {recursosAberto && (
              <span className="lp-nav-menu" role="note">
                {/* Placeholder honesto. Um dropdown que abre vazio parece
                    defeito; um que diz o que vem não parece. */}
                Em breve: a lista de padrões suportados e os tempos gráficos.
              </span>
            )}
          </span>
          <button type="button" onClick={() => ir("/pagina-de-vendas")}>Planos</button>
          {/* EXPLORAR SEM CONTA CONTINUA EXISTINDO, e precisa continuar.
              O CTA do hero virou único e manda quem não tem conta pro
              cadastro — foi o pedido. Mas a promessa de usar de graça é
              antiga, e sem este item ela sumiria da tela no computador
              (no celular ela está no hambúrguer). Como item de MENU e não
              como botão, não vira o "segundo CTA" que o pedido vetou. */}
          <button type="button" onClick={() => ir("/mercados")}>Explorar</button>
          <button type="button" onClick={verRecursos}>Sobre</button>
        </nav>

        <div className="abm-acoes">
          <button className="lp-btn-ghost" onClick={() => ir("/login")}>Entrar</button>
          <button className="lp-btn-solido" onClick={() => ir("/cadastro")}>Comece grátis</button>
          <button
            className="abm-menu-btn"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            onClick={() => setMenuAberto((v) => !v)}
          >
            <svg viewBox="0 0 24 18"><line x1="1" y1="2" x2="23" y2="2"/><line x1="1" y1="9" x2="23" y2="9"/><line x1="1" y1="16" x2="23" y2="16"/></svg>
          </button>
        </div>

        {menuAberto && (
          <nav className="abm-menu">
            <button onClick={verRecursos}>Plataforma</button>
            <button onClick={() => ir("/pagina-de-vendas")}>Planos</button>
            <button onClick={() => ir("/mercados")}>Explorar mercados</button>
            <button onClick={() => ir("/login")}>Entrar</button>
            <button onClick={() => ir("/cadastro")}>Comece grátis</button>
          </nav>
        )}
      </header>

      <main className="abm-conteudo lp-hero" onClick={() => menuAberto && setMenuAberto(false)}>
        <div className="lp-hero-texto">
          <p className="lp-selo">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12z"/>
            </svg>
            Padrões detectados por machine learning
          </p>

          <h1 className="abm-titulo">Vantagem operacional em <span>análise técnica.</span></h1>

          <p className="abm-sub lp-sub">
            Pare de procurar padrões manualmente. Nosso <b>machine learning</b> foi
            treinado com milhares de dados históricos e identifica <b>em tempo real</b> os
            setups que estão se formando — direto no seu gráfico.
          </p>

          <div className="abm-ctas lp-ctas">
            <button className="abm-cta" onClick={entrarNaPlataforma}>
              Acessar a plataforma
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </button>
          </div>

          {/* No lugar do "+10 mil traders": o que o produto tem de fato.
              Nenhum número, porque nenhum número verdadeiro existe aqui. */}
          <ul className="lp-pills">
            <li><Icone nome="cerebro"/> ML treinado</li>
            <li><Icone nome="raio"/> Tempo real</li>
            <li><Icone nome="globo"/> Mercados globais</li>
          </ul>
        </div>

        <PreviaDoProduto/>
      </main>

      <section className="lp-recursos" id={ID_RECURSOS}>
        <h2 className="lp-recursos-titulo">O que o <span className="notranslate">TradeZen</span> faz</h2>
        <div className="lp-recursos-grade">
          {RECURSOS.map(({ icone, titulo, texto }) => (
            <article key={titulo} className="lp-recurso">
              <span className="lp-recurso-icone"><Icone nome={icone}/></span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

// A landing pode aparecer antes do chunk do Dashboard (que é quem injeta o
// CSS do app) — então ela injeta o mesmo CSS também. Duas <style> iguais
// enquanto as duas telas estão montadas não mudam nada no resultado.
function Landing() {
  return (
    <>
      <style>{CSS}</style>
      <Abertura/>
      {/* Rodapé só com o que a lei pede que fique achável. A porta de
          entrada do site é o lugar onde se procura isso, e é a única tela
          pública que todo visitante vê. */}
      <footer className="priv-rodape lp-rodape">
        <a href="/privacidade">Política de Privacidade</a>
        <a href="/termos">Termos de Uso</a>
      </footer>
    </>
  );
}

export { RECURSOS, ID_RECURSOS, PreviaDoProduto };
export default Landing;

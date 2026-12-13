import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import heroBg from "../assets/hero-bg.jpg";
import { CSS } from "../styles/appCss.js";

// ── PÁGINA DE ABERTURA ────────────────────────────────────────
// Uma tela só pro celular e pro computador: foto de fundo, texto
// centralizado e o botão azul. O que muda entre os dois são só os
// tamanhos, no CSS (.abm* + o bloco @media (min-width:768px)) — antes o
// computador tinha uma landing própria, com malha animada em canvas e
// outro texto.
function Abertura(){
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);
  const cabecalhoRef = useRef(null);
  const menuRef = useRef(null);
  const ir = (rota) => { setMenuAberto(false); navigate(rota); };

  // Fechar clicando fora. Antes só o <main> fechava o menu — tocar no
  // rodapé, na foto de fundo ou em qualquer outro canto deixava o menu
  // aberto por cima da tela.
  //
  // No `click` e não no `mousedown`: no mousedown o próprio toque que
  // ABRE o menu já contaria como clique fora, e o menu nunca abriria.
  useEffect(() => {
    if (!menuAberto) return undefined;
    const fechar = (e) => {
      // O menu sai por portal pro <body>, então ele NÃO está dentro do
      // cabeçalho: sem checar as duas referências, o próprio clique num
      // item contaria como clique fora.
      if (cabecalhoRef.current?.contains(e.target)) return;
      if (menuRef.current?.contains(e.target)) return;
      setMenuAberto(false);
    };
    const pelaTecla = (e) => { if (e.key === "Escape") setMenuAberto(false); };
    document.addEventListener("click", fechar);
    document.addEventListener("keydown", pelaTecla);
    return () => {
      document.removeEventListener("click", fechar);
      document.removeEventListener("keydown", pelaTecla);
    };
  }, [menuAberto]);

  return (
    // A foto entra por variável: o véu que vai por cima dela muda com a
    // largura da tela, e isso é decisão de CSS (ver .abm em appCss).
    <div className="abm" style={{"--hero":`url(${heroBg})`}}>
      <header className="abm-head" ref={cabecalhoRef}>
        <div className="abm-logo notranslate">
          <svg viewBox="0 0 28 24" aria-hidden="true">
            <path d="M5 2h20l-2.4 5.4H15L10.6 22H4.4L8.8 7.4H2.6z" fill="#2962ff"/>
            <path d="M16.8 10.4H27l-2.2 5.2h-4.1l-2.6 6.4h-5.9z" fill="#4d8bff"/>
          </svg>
          <b>TRADE<span>ZEN</span></b>
        </div>
        <div className="abm-acoes">
          <button className="abm-entrar" onClick={()=>ir("/login")}>Entrar</button>
          <button
            className="abm-menu-btn"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            onClick={()=>setMenuAberto(v=>!v)}
          >
            <svg viewBox="0 0 24 18"><line x1="1" y1="2" x2="23" y2="2"/><line x1="1" y1="9" x2="23" y2="9"/><line x1="1" y1="16" x2="23" y2="16"/></svg>
          </button>
        </div>
        {/* POR PORTAL, no <body>, e não aqui dentro do cabeçalho.
            =====================================================
            O menu ficava dentro de .abm-head, que por sua vez está dentro
            de .abm — e .abm é `position:fixed; z-index:1000`, ou seja, um
            contexto de empilhamento próprio. Um z-index 9999 lá dentro não
            vale 9999 na página: vale 9999 DENTRO dos 1000 do .abm. Basta
            qualquer elemento da home (que o Dashboard monta atrás da
            landing, na rota "/") subir acima disso pra que o menu apareça
            atravessado pelo texto de trás, que foi o relato.

            No <body> não há ancestral nenhum entre ele e a raiz: o 9999
            passa a valer de verdade. Mesmo recurso do SheetMercado, pela
            mesma razão. */}
        {menuAberto && createPortal(
          <nav className="abm-menu" aria-label="Menu" ref={menuRef}>
            <button onClick={()=>ir("/mercados")}>Explorar mercados</button>
            <div className="abm-menu-risco"/>
            <button onClick={()=>ir("/login")}>Entrar</button>
            <button className="abm-menu-cta" onClick={()=>ir("/cadastro")}>Criar conta grátis</button>
          </nav>,
          document.body
        )}
      </header>

      <main className="abm-conteudo" onClick={()=>menuAberto && setMenuAberto(false)}>
        <p className="abm-tags">Análise<i>·</i>Gráficos<i>·</i>Mercado</p>
        <h1 className="abm-titulo">Vantagem operacional em <span>análise técnica.</span></h1>
        <p className="abm-sub">
          Receba avisos de padrões se formando em tempo real. Explore ativos, faça
          seus próprios estudos e análises do seu jeito — tudo de forma gratuita.
        </p>
        <div className="abm-ctas">
          {/* Explorar segue sem pedir conta: é o que a frase acima promete.
              Quem quiser os planos tem o segundo botão. */}
          <button className="abm-cta" onClick={()=>ir("/mercados")}>
            Explorar TradeZen
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </button>
          <button className="abm-cta-2" onClick={()=>ir("/pagina-de-vendas")}>Ver planos</button>
        </div>
      </main>
    </div>
  );
}

// A landing pode aparecer antes do chunk do Dashboard (que é quem injeta o
// CSS do app) — então ela injeta o mesmo CSS também. Duas <style> iguais
// enquanto as duas telas estão montadas não mudam nada no resultado.
function Landing(){
  return (
    <>
      <style>{CSS}</style>
      <Abertura/>
      {/* Rodapé só com o que a lei pede que fique achável. A porta de
          entrada do site é o lugar onde se procura isso, e é a única tela
          pública que todo visitante vê. */}
      <footer className="priv-rodape">
        <a href="/privacidade">Política de Privacidade</a>
        <a href="/termos">Termos de Uso</a>
      </footer>
    </>
  );
}

export default Landing;

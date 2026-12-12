import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * TRADEZEN — BOTTOM SHEET DO GLOBO (só no celular)
 * ================================================
 *
 * O card do ponto do globo era posicionado em `absolute` dentro da área do
 * globo. No desktop isso funciona: a área tem 400px e o card cabe. No
 * celular a área tem 280px de altura e o card 340 — ele vazava por baixo e
 * caía POR CIMA da lista de ativos. O que a pessoa via era o card do
 * mercado misturado com o cabeçalho da tabela de trás, e dava a impressão
 * de que o conteúdo estava errado (ver nota sobre o "Criptomoedas" no
 * commit que trouxe este arquivo).
 *
 * Aqui o card sai do fluxo da página inteira: vai pro <body> por portal,
 * ancorado no rodapé da tela. Nada mais pode ficar por cima nem por baixo
 * dele.
 *
 * PORTAL, e não `position: fixed` no lugar: o bloco do globo é um `.card`
 * com `isolation: isolate`, que cria contexto de empilhamento próprio — um
 * `fixed` lá dentro continua preso à ordem de empilhamento do card e podia
 * aparecer atrás da navbar de baixo (z-index 9999).
 *
 * Sem biblioteca: o projeto não usa Radix, Headless UI, Framer nem Vaul, e
 * trazer uma delas pra um painel só seria peso de bundle por nada.
 */

// Quanto se arrasta pra baixo antes do sheet entender que é pra fechar.
export const ARRASTO_PARA_FECHAR = 100;

/** O gesto começou dentro de algo que ainda tem o que rolar pra cima? */
function dentroDeRolagemNoMeio(alvo, raiz) {
  let no = alvo;
  while (no && no !== raiz) {
    if (no.scrollHeight > no.clientHeight + 1 && no.scrollTop > 0) return true;
    no = no.parentElement;
  }
  return false;
}

export default function SheetMercado({ titulo, aoFechar, children }) {
  const sheetRef = useRef(null);
  const arrasto = useRef(null);
  const [desloc, setDesloc] = useState(0);

  // ESC fecha. Vale no celular com teclado e, principalmente, em viewport
  // mobile no desktop — é como o teste alcança o fechamento.
  useEffect(() => {
    const naTecla = (e) => { if (e.key === "Escape") aoFechar(); };
    window.addEventListener("keydown", naTecla);
    return () => window.removeEventListener("keydown", naTecla);
  }, [aoFechar]);

  // Trava a rolagem do que está atrás. Guarda e devolve o valor que havia:
  // sobrescrever com "" apagaria um overflow que outra tela tenha posto.
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = antes; };
  }, []);

  const aoPegar = (e) => {
    if (dentroDeRolagemNoMeio(e.target, sheetRef.current)) return;
    arrasto.current = { y: e.clientY, id: e.pointerId };
  };

  const aoMover = (e) => {
    if (!arrasto.current || e.pointerId !== arrasto.current.id) return;
    // Só pra baixo: arrastar pra cima não estica o sheet.
    setDesloc(Math.max(0, e.clientY - arrasto.current.y));
  };

  const aoSoltar = () => {
    if (!arrasto.current) return;
    arrasto.current = null;
    if (desloc > ARRASTO_PARA_FECHAR) aoFechar();
    else setDesloc(0);
  };

  return createPortal(
    <div className="sheet-fundo" onClick={aoFechar}>
      <div
        className="sheet"
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        style={desloc ? { transform: `translateY(${desloc}px)`, transition: "none" } : undefined}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={aoPegar}
        onPointerMove={aoMover}
        onPointerUp={aoSoltar}
        onPointerCancel={aoSoltar}
      >
        {/* A alça é só o aviso visual de que dá pra arrastar — o gesto vale
            no sheet inteiro, menos onde há lista no meio da rolagem. */}
        <span className="sheet-alca" aria-hidden="true" />
        <button type="button" className="sheet-x" onClick={aoFechar} aria-label="Fechar">✕</button>
        <div className="sheet-corpo">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

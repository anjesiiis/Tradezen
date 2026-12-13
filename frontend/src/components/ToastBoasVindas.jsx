import { useEffect, useRef, useState } from "react";

/**
 * TRADEZEN — TOAST DE BOAS-VINDAS
 * ===============================
 *
 * O aviso que aparece quando a pessoa acabou de confirmar o email e caiu
 * na home já logada.
 *
 * SEM BIBLIOTECA DE TOAST. O projeto não tem sonner nem react-hot-toast, e
 * já resolve isto duas vezes à mão: `.mobile-toast` (ChartPane) e
 * `.cadastro-toast` (Dashboard). Uma terceira lib de 8KB pra um aviso que
 * aparece uma vez na vida do usuário não se paga — e o estilo das duas que
 * já existem é o que esta segue.
 *
 * SOME SOZINHO, MAS SAI DA TELA ANTES DE SAIR DA ÁRVORE: são 4s visíveis e
 * mais 200ms de animação de saída. Desmontar direto faria o aviso
 * desaparecer num piscar, sem o slide-out.
 */

export const TEMPO_VISIVEL_MS = 4000;
export const TEMPO_SAIDA_MS = 200;

export default function ToastBoasVindas({ texto, aoFechar }) {
  const [saindo, setSaindo] = useState(false);
  const caixaRef = useRef(null);
  // Em ref, não em state: usado dentro de efeitos que não devem reiniciar
  // quando o pai redesenha com uma função nova.
  const fecharRef = useRef(aoFechar);
  fecharRef.current = aoFechar;

  useEffect(() => {
    const sair = setTimeout(() => setSaindo(true), TEMPO_VISIVEL_MS);
    const tirar = setTimeout(() => fecharRef.current?.(), TEMPO_VISIVEL_MS + TEMPO_SAIDA_MS);
    return () => { clearTimeout(sair); clearTimeout(tirar); };
  }, []);

  // Clicar fora fecha. No `click` e não no `mousedown`: o clique que ABRIU
  // a tela (o botão do email, por exemplo) ainda pode estar subindo pela
  // árvore quando o toast monta, e no mousedown ele se fecharia sozinho
  // antes de ser lido.
  useEffect(() => {
    const foraDaqui = (e) => {
      if (caixaRef.current && !caixaRef.current.contains(e.target)) fecharRef.current?.();
    };
    document.addEventListener("click", foraDaqui);
    return () => document.removeEventListener("click", foraDaqui);
  }, []);

  return (
    <div
      ref={caixaRef}
      className={`toast-ok${saindo ? " saindo" : ""}`}
      role="status"
      aria-live="polite"
    >
      <span>{texto}</span>
      <button type="button" className="toast-ok-x" onClick={() => aoFechar?.()} aria-label="Fechar">✕</button>
    </div>
  );
}

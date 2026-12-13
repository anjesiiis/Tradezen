import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthShell from "../auth/theme.jsx";

/**
 * TRADEZEN — "EMAIL CONFIRMADO"
 * =============================
 *
 * Onde o link de confirmação do cadastro cai (ver emailRedirectTo em
 * auth/Cadastro.jsx).
 *
 * ELA NÃO É MAIS UMA PARADA, É UMA PASSAGEM.
 * Antes desenhava "Email confirmado!" com um botão "Acessar plataforma", e
 * a pessoa tinha que clicar pra entrar. Agora, assim que a sessão aparece,
 * ela mesma leva pra home logada e manda o aviso de boas-vindas junto (ver
 * ToastBoasVindas) — a confirmação continua existindo, só que como toast
 * em cima do produto, não como tela intermediária.
 *
 * O destino é /mercados, e não /dashboard, de propósito: /dashboard é um
 * apelido que só redireciona pra /mercados (ver App.jsx), e passar por ele
 * PERDERIA o `state` do navigate — é por ali que o aviso viaja.
 *
 * POR QUE ELA AINDA OLHA O FRAGMENTO DA URL ANTES DE COMEMORAR
 * O mesmo link que traz o token traz também o ERRO, quando ele expirou ou
 * já foi usado (#error=access_denied&error_code=otp_expired). Uma página
 * que só desenha "Email confirmado!" mentiria justamente pra quem mais
 * precisa de instrução — alguém que demorou dois dias pra abrir o email e
 * agora não entende por que não consegue entrar.
 *
 * O token em si não é processado aqui: o supabase-js faz isso sozinho ao
 * subir (detectSessionInUrl, ver lib/supabaseClient.js).
 */

// Quanto se espera pela sessão antes de desistir e mandar pro login. O
// caso real: o link foi aberto num navegador, e o token já tinha sido
// consumido em outro — não há erro na URL, e a sessão simplesmente nunca
// chega. Sem este corte a tela ficava em "Preparando seu acesso…" pra
// sempre.
export const ESPERA_MAX_MS = 8000;

export default function EmailConfirmado() {
  const navigate = useNavigate();
  const [erro, setErro] = useState("");
  const [desistiu, setDesistiu] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const descricao = hash.get("error_description");
    if (descricao) {
      setErro(decodeURIComponent(descricao.replace(/\+/g, " ")));
      return undefined;
    }

    let resolvido = false;
    let cancelado = false;
    // Declarado ANTES do uso: o `import()` resolve num microtask, depois
    // desta linha, mas depender dessa ordem é o tipo de coisa que quebra
    // quando alguém mexe no efeito meses depois.
    let desinscrever = () => {};

    const entrar = () => {
      if (resolvido || cancelado) return;
      resolvido = true;
      navigate("/mercados", { replace: true, state: { boasVindas: true } });
    };

    const corte = setTimeout(() => { if (!resolvido && !cancelado) setDesistiu(true); }, ESPERA_MAX_MS);

    // Import dinâmico pelo mesmo motivo das rotas: o client do Supabase é
    // um chunk grande, e esta página é a primeira coisa que alguém vê
    // depois do cadastro.
    import("../lib/supabaseClient.js").then(({ supabase }) => {
      if (cancelado) return;

      supabase.auth.getSession().then(({ data }) => { if (data.session) entrar(); });

      const { data: ouvinte } = supabase.auth.onAuthStateChange((_evento, sessao) => {
        if (sessao) entrar();
      });
      desinscrever = () => ouvinte.subscription.unsubscribe();
      // Desmontou antes do import resolver: cancela agora mesmo, senão o
      // ouvinte ficaria vivo sem ninguém pra desligá-lo.
      if (cancelado) desinscrever();
    });

    return () => { cancelado = true; clearTimeout(corte); desinscrever(); };
  }, [navigate]);

  if (erro) {
    return (
      <AuthShell>
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1>Este link não vale mais</h1>
          <p className="hint">{erro}</p>
          <button className="auth-btn" onClick={() => navigate("/cadastro")}>
            Fazer o cadastro de novo
          </button>
        </div>
      </AuthShell>
    );
  }

  if (desistiu) {
    return (
      <AuthShell>
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1>Seu email está confirmado</h1>
          <p className="hint">
            Só não conseguimos abrir a sessão por aqui — isso costuma acontecer
            quando o link foi aberto num navegador diferente do que você usou
            pra se cadastrar. Entre com seu email e senha.
          </p>
          <button className="auth-btn" onClick={() => navigate("/login")}>Entrar</button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="auth-card" style={{ textAlign: "center" }}>
        {/* Check desenhado em SVG, não emoji: emoji muda de cara em cada
            sistema e não aceita a cor do tema. */}
        <svg
          width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"
          style={{ display: "block", margin: "0 auto 18px" }}
        >
          <circle cx="28" cy="28" r="26" fill="none" stroke="var(--up)" strokeWidth="3" opacity="0.35" />
          <path
            d="M17 29l7.5 7.5L39 22"
            fill="none" stroke="var(--up)" strokeWidth="4"
            strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>

        <h1>Email confirmado!</h1>
        <p className="hint">Abrindo sua conta…</p>
      </div>
    </AuthShell>
  );
}

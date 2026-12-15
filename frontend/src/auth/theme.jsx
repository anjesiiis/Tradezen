import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Mesma paleta de cores do app principal (App.jsx, blocos :root /
// :root[data-theme="light"]) — copiada aqui porque essas páginas são
// montadas fora do AppInner (que é quem injeta o <style> com essas
// variáveis), então precisam da própria folha de estilo pra existir.
const AUTH_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');

html,body,#root{height:100%;width:100%;margin:0;max-width:none!important;border-inline:none!important;text-align:left}

:root{
  --bg:#06080F; --s1:#0D1117; --s2:#161B22; --card:#0D1117; --border:#21262D;
  --up:#00D68F; --down:#FF4560; --accent:#3D7EFF; --gold:#F5A623;
  --text:#E6EDF3; --text2:#5A7299; --text3:#8B949E;
  --font-h:'Bebas Neue',sans-serif; --font-b:'DM Sans',sans-serif; --font-m:'JetBrains Mono',monospace;
  --r:12px;
}
:root[data-theme="light"]{
  --bg:#F3F5F9; --s1:#FFFFFF; --s2:#EBEEF3; --card:#FFFFFF; --border:#DCE2EB;
  --up:#0CA678; --down:#E1354D; --accent:#2F6FEF; --gold:#B8720A;
  --text:#0F1720; --text2:#5B6B84; --text3:#7C8798;
}

.auth-shell{min-height:100vh;width:100%;background:var(--bg);color:var(--text);font-family:var(--font-b);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}
.auth-shell *,.auth-shell *::before,.auth-shell *::after{box-sizing:border-box}

.auth-logo{font-family:var(--font-h);font-size:26px;letter-spacing:2px;color:var(--text);margin-bottom:28px;cursor:pointer;user-select:none}
.auth-logo span{color:var(--accent)}

.auth-card{background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:32px 28px;width:100%;max-width:380px;box-shadow:0 8px 32px rgba(0,0,0,.15)}
.auth-card h1{font-size:19px;font-weight:700;margin:0 0 6px;color:var(--text)}
.auth-card p.hint{color:var(--text2);font-size:13px;margin:0 0 22px;line-height:1.5}

.auth-field{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
.auth-field label{font-size:11px;color:var(--text2);font-weight:600}
.auth-input{background:var(--s2);border:1px solid var(--border);border-radius:8px;padding:11px 13px;color:var(--text);font-size:14px;font-family:var(--font-b);outline:none;transition:border-color .15s;width:100%}
.auth-input:focus{border-color:var(--accent)}
.auth-input::placeholder{color:var(--text3)}
/* Campo de senha com o olho. O input NAO ganha posicionamento: quem e
   relative e o invólucro, senao o olho se ancoraria no card inteiro. */
.auth-senha{position:relative;display:block}
/* Espaco a direita pra senha longa nao passar por baixo do icone. */
.auth-input-senha{padding-right:44px}
.auth-olho{position:absolute;right:12px;top:50%;transform:translateY(-50%);
  display:flex;align-items:center;justify-content:center;padding:4px;
  background:transparent;border:none;cursor:pointer;color:var(--text2);
  transition:color .15s,opacity .15s;opacity:.85}
.auth-olho:hover{opacity:1}
/* Azul quando aberta: diz, sem texto, que a senha esta a mostra. */
.auth-olho.aberto{color:var(--accent);opacity:1}
.auth-olho:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}

.auth-btn{width:100%;background:var(--accent);color:#fff;border:none;border-radius:8px;padding:12px 16px;font-size:14px;font-weight:700;font-family:var(--font-b);cursor:pointer;transition:opacity .15s;margin-top:4px}
.auth-btn:hover{opacity:.9}
.auth-btn:disabled{opacity:.45;cursor:not-allowed}

.auth-msg{font-size:13px;padding:12px 14px;border-radius:8px;border:1px solid;margin-bottom:16px;line-height:1.5}
.auth-msg-ok{background:rgba(0,214,143,.08);border-color:rgba(0,214,143,.25);color:var(--up)}
.auth-msg-err{background:rgba(255,69,96,.08);border-color:rgba(255,69,96,.25);color:var(--down)}
/* Consentimento de marketing e aviso da politica, no cadastro. */
.auth-check{display:flex;align-items:flex-start;gap:9px;margin-top:4px;font:400 13px/1.45 var(--font-b);color:var(--text);cursor:pointer}
.auth-check input{margin:2px 0 0;width:16px;height:16px;flex-shrink:0;accent-color:var(--accent)}
.auth-aviso{margin:10px 0 0;font:400 12px/1.5 var(--font-b);color:var(--text3)}
.auth-aviso a{color:var(--accent)}
/* Força da senha: barra + lista que mudam a cada tecla. As cores são as
   da paleta — vermelho (--down), âmbar (--gold) e verde (--up) — e quem
   escolhe qual é o avaliarSenha, não o CSS. */
.senha-forca{margin-top:8px}
.senha-barra{height:5px;background:var(--s2);border-radius:999px;overflow:hidden}
.senha-barra-preenchida{height:100%;border-radius:999px;transition:width .25s ease,background .25s ease}
.senha-nivel{margin:6px 0 0;font-size:11.5px;font-weight:700}
.senha-criterios{list-style:none;margin:7px 0 0;padding:0;display:flex;flex-direction:column;gap:3px}
.senha-criterios li{display:flex;align-items:center;gap:7px;font-size:11.5px;color:var(--text3)}
.senha-criterios li.ok{color:var(--up)}
/* Conferência das duas senhas. Fica SEMPRE na árvore (ver Cadastro.jsx),
   então sem texto ele não pode ocupar altura — senão o formulário daria um
   pulo a cada tecla. :empty resolve sem JS. */
/* 14px a pedido — maior que os 11.5px dos outros avisos do formulário.
   O alinhamento é flex pra o símbolo e o texto ficarem na mesma linha de
   base; com display:block o ✓ subia um fio em relação à frase. */
.senha-confere{display:flex;align-items:center;gap:6px;margin:6px 0 0;font-size:14px;font-weight:700;color:var(--up);min-height:17px}
.senha-confere:empty{min-height:0;margin:0}
.senha-confere.erro{color:var(--down)}
.senha-criterios li span{width:11px;text-align:center;flex-shrink:0}

.auth-switch{text-align:center;margin-top:20px;font-size:13px;color:var(--text2)}
.auth-switch a{color:var(--accent);cursor:pointer;text-decoration:none;font-weight:600}
.auth-switch a:hover{text-decoration:underline}

/* Mobile <768px — campos e botão já são width:100% por padrão; aqui só
   reduz o padding lateral do card pra caber melhor numa tela de celular. */
@media (max-width:767px){
  .auth-shell{padding:16px}
  .auth-card{padding:24px 16px}
  .auth-btn{min-height:44px}
}

/* Mesma razão da regra do appCss: campo com menos de 16px faz o Safari
   do iPhone ampliar a tela inteira ao ser tocado. Estas telas injetam o
   proprio CSS, entao a regra precisa existir aqui tambem. */
@media (max-width:768px){
  input,select,textarea{font-size:16px !important}
}
`;

export default function AuthShell({ children }) {
  const navigate = useNavigate();

  // Essas páginas não montam o AppInner (onde o toggle de tema normalmente
  // vive), mas devem respeitar a preferência já salva pelo resto do app.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", localStorage.getItem("tradezen-tema") || "dark");
  }, []);

  return (
    <div className="auth-shell">
      <style>{AUTH_CSS}</style>
      <div className="auth-logo" onClick={() => navigate("/")}>TRADE<span>ZEN</span></div>
      {children}
    </div>
  );
}

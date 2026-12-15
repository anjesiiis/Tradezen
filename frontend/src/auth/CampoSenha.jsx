import { useState } from "react";

// ── CAMPO DE SENHA COM OLHO ───────────────────────────────────
// Um componente só, usado nos três campos de senha do site (os dois do
// cadastro e o do login). Cada instância tem o SEU estado: abrir a senha
// não abre a confirmação junto — são duas montagens independentes, e é
// essa independência que a separação em componente garante de graça.
//
// Ícones desenhados à mão em SVG, no traçado do Lucide (Eye / EyeOff),
// e não a biblioteca: lucide-react não está instalado, e o CLAUDE.md
// proíbe acrescentar dependência sem perguntar. Dois caminhos de SVG não
// justificariam um pacote novo no bundle de qualquer forma.
function Olho({ aberto }) {
  return aberto ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.4 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/>
      <path d="M6.61 6.61A18.4 18.4 0 0 0 2 12s3.6 7 10 7a9 9 0 0 0 5.39-1.61"/>
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>
      <line x1="2" y1="2" x2="22" y2="22"/>
    </svg>
  );
}

export default function CampoSenha({ id, value, onChange, placeholder, required,
                                     minLength, ariaDescribedBy, ariaInvalid }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="auth-senha">
      <input
        id={id}
        className="auth-input auth-input-senha"
        type={visivel ? "text" : "password"}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
      />
      {/* type="button" é obrigatório: dentro de um <form>, um botão sem
          type vira submit e o clique no olho mandaria o cadastro. */}
      <button
        type="button"
        className={`auth-olho${visivel ? " aberto" : ""}`}
        aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
        aria-pressed={visivel}
        onClick={() => setVisivel(v => !v)}
      >
        <Olho aberto={visivel}/>
      </button>
    </div>
  );
}

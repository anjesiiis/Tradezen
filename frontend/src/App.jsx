import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext.jsx";
import RequireAuth from "./auth/RequireAuth.jsx";
import { precisaResgatarConfirmacao, precisaResgatarRecuperacao } from "./auth/retornoAuth.js";
import { SkeletonPagina } from "./components/Skeleton.jsx";

// Code splitting: cada página é um chunk próprio, baixado só quando a rota
// abre. O gráfico de candles (pages/Grafico.jsx) é carregado sob demanda
// de dentro do Dashboard, que guarda o estado das multitelas.
const Landing = lazy(() => import("./pages/Landing.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Cadastro = lazy(() => import("./pages/Cadastro.jsx"));
// Página de vendas: pública, sem header nem sidebar do app — quem chega
// por anúncio não precisa da navegação do produto, precisa da oferta.
const PaginaDeVendas = lazy(() => import("./pages/PaginaDeVendas.jsx"));
const Configuracoes = lazy(() => import("./pages/Configuracoes.jsx"));
const Privacidade = lazy(() => import("./pages/Privacidade.jsx"));
const Termos = lazy(() => import("./pages/Termos.jsx"));
const EmailConfirmado = lazy(() => import("./pages/EmailConfirmado.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));
const RecuperarSenha = lazy(() => import("./auth/RecuperarSenha.jsx"));
const PopupCadastro = lazy(() => import("./components/PopupCadastro.jsx"));
const BannerPrivacidade = lazy(() => import("./components/BannerPrivacidade.jsx"));
const RedefinirSenha = lazy(() => import("./auth/RedefinirSenha.jsx"));
const AuthCallback = lazy(() => import("./auth/AuthCallback.jsx"));

// Hash da URL no instante em que o módulo carrega — antes do React
// renderizar e antes do client do Supabase limpar a URL sozinho
// (detectSessionInUrl). É onde chega o token do magic link do admin.
const HASH_INICIAL = typeof window !== "undefined" ? window.location.hash : "";
const QUERY_INICIAL = typeof window !== "undefined" ? window.location.search : "";

// Lê um parâmetro do retorno de autenticação, venha ele no hash
// (#access_token=..., #error=...) ou na query (?code=..., ?error=...).
function paramAuth(nome){
  const hash = new URLSearchParams((HASH_INICIAL || window.location.hash).replace(/^#/, ""));
  const query = new URLSearchParams(QUERY_INICIAL || window.location.search);
  return hash.get(nome) || query.get(nome);
}

// O retorno do magic link do admin pode cair em QUALQUER rota: quando a URL
// que pedimos não está na allow-list do Supabase, ele manda pra "Site URL"
// (a raiz do site). Além do token, entram aqui os retornos de ERRO (link
// expirado ou já usado) e o formato ?code= — antes esses dois caíam na
// landing caladinhos, e o usuário achava que o painel tinha sumido.
function retornoDeAuthAdmin(pathname){
  if (pathname.startsWith("/auth/")) return false;     // callback do usuário comum
  // Confirmação de cadastro tem página própria, e ela PRECISA ganhar do
  // reconhecedor daqui. Motivo: o retorno do Supabase pode vir no formato
  // "?code=...", e a última linha desta função trata qualquer ?code= como
  // retorno de admin. Sem esta linha, o usuário que confirma o email cai
  // no painel administrativo em vez da página de boas-vindas.
  if (pathname === "/email-confirmado") return false;
  if (paramAuth("type") === "recovery") return false;  // troca de senha do usuário
  if (paramAuth("access_token")) return paramAuth("type") === "magiclink";
  return Boolean(paramAuth("error") || paramAuth("error_code") || paramAuth("error_description") || paramAuth("code"));
}

// Redireciona client-side (sem reload) — usado pelas rotas protegidas
// /dashboard e /favoritos, que hoje são só "apelidos" pra telas que já
// existem dentro de /mercados (ver `secao` em pages/Dashboard.jsx).
function Redirecionar({ to }){
  const navigate = useNavigate();
  useEffect(()=>{ navigate(to, { replace:true }); },[to]);
  return null;
}

// Uma vez por carga de página basta: o token de recuperação é de uso
// único. O desvio também não pode repetir — depois de trocar a senha o
// usuário vai pro /mercados, e a marca `type=recovery` continua no
// HASH_INICIAL (constante lida no carregamento do módulo). Sem este
// ferrolho ele seria jogado de volta no formulário de senha, em laço.
let recuperacaoResgatada = false;

// Rede de segurança do link de "esqueci minha senha" que caiu na rota
// errada (ver auth/retornoAuth.js). Leva pro formulário de senha nova
// PRESERVANDO o fragmento: é lá que vem o token, e sem ele a tela de
// destino não tem o que confirmar.
function ResgateRecuperacao({ hash }){
  useEffect(()=>{ recuperacaoResgatada = true; },[]);
  return <Redirecionar to={`/redefinir-senha${hash}`}/>;
}

// Mesmo ferrolho, mesma razão: o desvio da confirmação de cadastro não
// pode repetir. Depois de confirmar, a pessoa vai pra /mercados, e a marca
// `type=signup` continua no HASH_INICIAL — sem isto ela seria jogada de
// volta na tela de confirmação, em laço.
let confirmacaoResgatada = false;

// Rede de segurança do link "Confirmar meu email" que caiu na rota errada
// — a raiz, quando /email-confirmado não está na allow-list do Supabase.
// Era isto que fazia a pessoa clicar no link e ver a landing deslogada.
// Leva pra tela de confirmação PRESERVANDO o fragmento: é lá que vem o
// token, e sem ele a sessão nunca abre.
function ResgateConfirmacao({ hash }){
  useEffect(()=>{ confirmacaoResgatada = true; },[]);
  return <Redirecionar to={`/email-confirmado${hash}`}/>;
}

/**
 * Gestos de zoom que o CSS não cobre.
 *
 * O touch-action do appCss já tira a pinça e o toque duplo da página.
 * Isto aqui é o cinto e suspensório pro Safari, que em algumas versões
 * ainda dispara o gesto mesmo assim — e é SÓ pra fora do gráfico: lá
 * dentro a pinça é a da Lightweight Charts, e bloquear tiraria o zoom
 * dos candles junto.
 *
 * O que de propósito NÃO está aqui: o truque de barrar o segundo
 * "touchend" em 300ms. Ele mata o toque duplo do navegador, mas mata
 * junto o nosso — é com ele que se prolonga uma linha de tendência no
 * celular. E o Ctrl+rolar do desktop fica em paz: lá o zoom do navegador
 * não atrapalha ninguém e é recurso de acessibilidade.
 */
function useSemZoomDeGesto(){
  useEffect(()=>{
    const barrar = (e) => {
      if (e.target?.closest?.(".chart-container")) return;
      e.preventDefault();
    };
    for (const nome of ["gesturestart","gesturechange","gestureend"]) {
      document.addEventListener(nome, barrar, { passive:false });
    }
    return ()=>{
      for (const nome of ["gesturestart","gesturechange","gestureend"]) {
        document.removeEventListener(nome, barrar);
      }
    };
  },[]);
}

function Router(){
  const location = useLocation();
  useSemZoomDeGesto();

  // Tela nova começa do topo. Sem isto, sair de uma página rolada (a de
  // vendas, por exemplo) abria a seguinte no meio dela.
  useEffect(()=>{ window.scrollTo(0,0); },[location.pathname]);
  const naAbertura = location.pathname === "/";

  // Antes de tudo: link de recuperação de senha que não caiu em
  // /redefinir-senha. Vem primeiro porque o token é de uso único — se a
  // raiz renderizar a landing, ele se perde e o usuário acha que o link
  // do email não funcionou.
  const hashVivo = HASH_INICIAL || window.location.hash;
  if (!recuperacaoResgatada
      && precisaResgatarRecuperacao(location.pathname, hashVivo, QUERY_INICIAL || window.location.search)) {
    return <ResgateRecuperacao hash={hashVivo}/>;
  }

  // Depois da recuperação e ANTES do admin: um retorno de cadastro não
  // tem `type=magiclink`, então não seria confundido com o do admin, mas
  // deixar os dois resgates lado a lado é o que mantém óbvio que são a
  // mesma rede de segurança pra dois links diferentes.
  if (!confirmacaoResgatada
      && precisaResgatarConfirmacao(location.pathname, hashVivo, QUERY_INICIAL || window.location.search)) {
    return <ResgateConfirmacao hash={hashVivo}/>;
  }

  // Magic link do admin pode cair em qualquer rota (ver pages/Admin.jsx)
  // startsWith("/admin"): cobre barra no fim (/admin/templates/) e rotas
  // de admin desconhecidas, que antes caíam no 404 do site.
  if (retornoDeAuthAdmin(location.pathname) || location.pathname.startsWith("/admin")) {
    return <Admin hashInicial={HASH_INICIAL} queryInicial={QUERY_INICIAL}/>;
  }

  if (location.pathname === "/login") return <Login/>;
  if (location.pathname === "/cadastro") return <Cadastro/>;
  if (location.pathname === "/pagina-de-vendas") return <PaginaDeVendas/>;
  // Política de Privacidade: rota pública, sem login. Tem que abrir pra
  // quem ainda não tem conta — é justamente antes de criar a conta que a
  // pessoa precisa poder ler o que será coletado.
  if (location.pathname === "/privacidade") return <Privacidade/>;
  // Termos de Uso: pública pelo mesmo motivo da Política — é antes de
  // criar a conta que a pessoa precisa poder ler o que está aceitando.
  if (location.pathname === "/termos") return <Termos/>;
  // Onde o link de confirmação do cadastro cai. Pública de propósito:
  // quem clica nele ainda não entrou na conta nenhuma vez.
  if (location.pathname === "/email-confirmado") return <EmailConfirmado/>;
  // /configuracoes e as sub-abas (segurança, plano, notificações)
  if (location.pathname.startsWith("/configuracoes")) return <Configuracoes/>;
  if (location.pathname === "/recuperar-senha") return <RecuperarSenha/>;
  if (location.pathname === "/redefinir-senha") return <RedefinirSenha/>;
  if (location.pathname === "/auth/callback") return <AuthCallback/>;
  if (location.pathname === "/dashboard") {
    return <RequireAuth><Redirecionar to="/mercados"/></RequireAuth>;
  }
  if (location.pathname === "/favoritos") {
    return <RequireAuth><Redirecionar to="/mercados?secao=favoritos"/></RequireAuth>;
  }

  // Na abertura, o Dashboard monta por baixo pra os dados de mercado já
  // carregarem enquanto o usuário vê a landing. Cada um tem seu Suspense:
  // a landing aparece assim que o chunk dela chega, sem esperar o do
  // Dashboard (que é bem maior).
  return (
    <>
      <Suspense fallback={naAbertura ? null : <SkeletonPagina/>}>
        <Dashboard/>
      </Suspense>
      {naAbertura && (
        <Suspense fallback={<SkeletonPagina/>}>
          <Landing/>
        </Suspense>
      )}
    </>
  );
}

// Componente raiz com o BrowserRouter
export default function App(){
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<SkeletonPagina/>}>
          <Router/>
        </Suspense>
        {/* Fora do Suspense e do Router: o Router devolve cedo em várias
            rotas, e lá dentro o convite só apareceria em algumas telas.
            Ele mesmo decide onde não entra (ver ROTAS_SEM_POPUP). */}
        <Suspense fallback={null}><PopupCadastro/></Suspense>
        {/* Também fora do Router, e pelo mesmo motivo: o aviso vale pro
            site inteiro, inclusive nas rotas em que o Router devolve
            cedo. Ele se esconde sozinho depois do primeiro "Entendi". */}
        <Suspense fallback={null}><BannerPrivacidade/></Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

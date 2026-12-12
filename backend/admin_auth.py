import hashlib
import threading
import time
from typing import Optional

from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, EmailStr
from supabase_auth.errors import AuthApiError

from auditoria import ACOES, registrar
from config import ADMIN_EMAILS, FRONTEND_URL
from logs import ip_do_pedido, seguranca
from rate_limit import limiter
from supabase_client import supabase

router = APIRouter(prefix="/admin/auth", tags=["admin-auth"])


class MagicLinkRequest(BaseModel):
    email: EmailStr
    # De onde o usuário pediu o link (window.location.origin no frontend).
    # Sem isso, o destino do magic link dependia só da env var FRONTEND_URL
    # estar setada certa no Render — se ela ficasse vazia, o Supabase
    # ignorava o redirect pedido (não estava na allow-list dele) e jogava o
    # usuário na Site URL do painel, fora do /admin/callback. Agora o
    # próprio site diz pra onde voltar, e o dev local funciona sozinho.
    origem: Optional[str] = None


# Só estas origens podem ser usadas como destino do magic link. Aceitar o
# valor do cliente sem validar seria open redirect (qualquer site poderia
# pedir um link de acesso que volta pro domínio dele, levando o token
# junto). A allow-list do próprio Supabase é a segunda camada.
_ORIGENS_CALLBACK = {
    "https://tradezen.com.br",
    "https://www.tradezen.com.br",
    "http://localhost:5173",
    "http://localhost:3000",
}


def _url_callback(origem: Optional[str]) -> str:
    if origem and origem.rstrip("/") in _ORIGENS_CALLBACK:
        return f"{origem.rstrip('/')}/admin/callback"
    return f"{FRONTEND_URL}/admin/callback"


# 5/minuto — é o endpoint de login. Sem um limite apertado aqui, alguém
# podia martelar magic-link pra um email várias vezes por minuto (spam de
# email pra vítima, ou tentar esgotar o rate-limit do próprio Supabase).
@router.post("/magic-link")
@limiter.limit("5/minute")
def solicitar_magic_link(request: Request, payload: MagicLinkRequest):
    email = payload.email.strip().lower()

    # RESPOSTA IDÊNTICA PARA EMAIL ADMIN E NÃO-ADMIN, E ISSO É DE PROPÓSITO.
    #
    # Antes, email fora da lista levava 403 "Email não autorizado" e email
    # de admin levava 200 "link enviado". A diferença transformava esta
    # rota num ORÁCULO: bastava chutar endereços e ler o código de status
    # pra descobrir QUEM são os administradores do TradeZen. Combinado com
    # o domínio ainda sem SPF/DMARC (qualquer um consegue mandar email se
    # passando por @tradezen.com.br), isso é a primeira metade de um
    # phishing direcionado — o atacante descobre o alvo aqui e se passa
    # pelo próprio TradeZen na mensagem.
    #
    # O preço é conhecido e aceito: admin que errar o próprio email vê
    # "link enviado" e não recebe nada. É a mesma troca que a tela de
    # recuperação de senha já faz ("Se esse email tiver uma conta..."),
    # e o log abaixo continua registrando a recusa com email e IP — quem
    # investiga enxerga tudo; quem está sondando não enxerga nada.
    RESPOSTA = {"status": "ok", "mensagem": "Link de acesso enviado para o email."}

    if email not in ADMIN_EMAILS:
        # Registrado: é alguém pedindo acesso ao painel com um email que
        # não é admin. Uma vez é engano; repetido, do mesmo IP, é sondagem.
        seguranca.warning(
            "magic-link NEGADO email=%s ip=%s", email, ip_do_pedido(request))
        return RESPOSTA

    try:
        supabase.auth.sign_in_with_otp({
            "email": email,
            "options": {"email_redirect_to": _url_callback(payload.origem)},
        })
    except AuthApiError as e:
        if "rate limit" in e.message.lower():
            raise HTTPException(
                status_code=429,
                detail="Muitos links pedidos em pouco tempo. Aguarde alguns minutos e tente de novo.",
            )
        # O MOTIVO REAL ia pro lixo, e isso custou tempo.
        #
        # A tela mostra "Não foi possível enviar o link agora", que é o que
        # o usuário precisa ler — mas a mensagem do Supabase, que diz SE foi
        # credencial de SMTP, remetente não verificado, provedor fora do ar
        # ou outra coisa, não era registrada em lugar nenhum. Quem
        # investigava via só o 502 e tinha de adivinhar.
        #
        # Agora ela fica no log do Render, onde quem procura acha. O email
        # entra junto porque, sem ele, não dá pra saber de qual tentativa
        # a linha fala quando há mais de um admin.
        seguranca.warning(
            "magic-link FALHOU NO ENVIO email=%s ip=%s erro=%s",
            email, ip_do_pedido(request), str(e.message)[:300])
        raise HTTPException(status_code=502, detail="Não foi possível enviar o link agora. Tente novamente.")

    return RESPOSTA


# ── CACHE DE TOKENS JÁ VALIDADOS ──────────────────────────────
# Abrir uma tela do admin dispara ~10 chamadas de uma vez (a lista do
# padrão aberto + as lâmpadas, que consultam as 9 tabelas de template).
# Sem cache, cada uma dessas chamadas fazia uma ida e volta ao Supabase
# só pra perguntar de quem é o token — dez idas por tela. Bastava UMA
# falhar (timeout, rate limit do Supabase, rede ruim) pra virar 401, e o
# 401 derrubava a sessão inteira: era isso que mandava o admin de volta
# pra tela de email no meio da navegação entre padrões.
#
# Guardamos só o hash do token (nunca o token em si) e o email. TTL curto:
# 5 minutos é tempo de sobra pra cobrir uma navegação e curto o bastante
# pra um acesso revogado não durar na memória do processo.
_TTL_TOKEN = 300
_tokens_validos: dict = {}
_lock_tokens = threading.Lock()


def _chave(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _do_cache(token: str) -> Optional[str]:
    with _lock_tokens:
        guardado = _tokens_validos.get(_chave(token))
    if not guardado:
        return None
    quando, email = guardado
    if time.time() - quando > _TTL_TOKEN:
        return None
    return email


def _guardar(token: str, email: str) -> None:
    with _lock_tokens:
        # limpeza simples: joga fora o que já venceu antes de crescer
        agora = time.time()
        if len(_tokens_validos) > 50:
            for k, (quando, _) in list(_tokens_validos.items()):
                if agora - quando > _TTL_TOKEN:
                    _tokens_validos.pop(k, None)
        _tokens_validos[_chave(token)] = (agora, email)


def require_admin(request: Request, authorization: str = Header(None)) -> str:
    """Valida o token Supabase (Bearer) e garante que o email está em ADMIN_EMAILS.

    Toda recusa daqui é registrada (ver logs.py). O 403 é o evento que
    mais importa: quem chega nele tem uma conta Supabase VÁLIDA e está
    pedindo o painel de admin — é a diferença entre um visitante e uma
    tentativa de escalada de privilégio.
    """
    if not authorization or not authorization.lower().startswith("bearer "):
        seguranca.info(
            "401 sem token rota=%s ip=%s", request.url.path, ip_do_pedido(request))
        raise HTTPException(status_code=401, detail="Token de autenticação ausente.")

    token = authorization.split(" ", 1)[1].strip()

    em_cache = _do_cache(token)
    if em_cache:
        return em_cache

    try:
        resposta = supabase.auth.get_user(token)
    except Exception:
        seguranca.warning(
            "401 token recusado pelo Supabase rota=%s ip=%s",
            request.url.path, ip_do_pedido(request))
        raise HTTPException(status_code=401, detail="Token inválido ou expirado.")

    user = resposta.user if resposta else None
    if not user or not user.email:
        seguranca.warning(
            "401 token sem usuário rota=%s ip=%s", request.url.path, ip_do_pedido(request))
        raise HTTPException(status_code=401, detail="Token inválido ou expirado.")

    email = user.email.strip().lower()
    if email not in ADMIN_EMAILS:
        seguranca.warning(
            "403 NAO-ADMIN email=%s rota=%s ip=%s",
            email, request.url.path, ip_do_pedido(request))
        # O unico 403 que vai pra trilha permanente: quem chega aqui tem
        # conta Supabase VALIDA e esta pedindo o painel de admin. E a
        # diferenca entre um visitante perdido e uma tentativa de escalada
        # de privilegio — e isso precisa durar mais que o log do Render.
        registrar(
            ACOES["ACESSO_ADMIN_NEGADO"],
            usuario_id=str(user.id) if getattr(user, "id", None) else None,
            usuario_email=email,
            recurso="rota_admin",
            recurso_id=request.url.path,
            request=request,
        )
        raise HTTPException(status_code=403, detail="Acesso restrito a administradores.")

    # Só no acerto que passou pelo Supabase (o cache sai antes daqui), pra
    # não escrever uma linha por chamada: abrir uma tela dispara ~10.
    seguranca.info("admin autenticado email=%s ip=%s", email, ip_do_pedido(request))
    _guardar(token, user.email)
    return user.email

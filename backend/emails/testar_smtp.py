"""TradeZen — testa o SMTP por fora do Supabase.

PRA QUE ISTO SERVE
==================
Quando o email de confirmacao nao chega, ha duas explicacoes muito
diferentes e o painel do Supabase nao distingue uma da outra:

  (A) o Supabase NAO CONSEGUE falar com o provedor  -> erro de SMTP
  (B) o Supabase NAO ESTA TENTANDO enviar           -> nada de errado no SMTP

Com "No logs yet" no Resend as duas parecem iguais. Este script decide:
ele conecta no provedor com as MESMAS credenciais e manda um email de
verdade, sem passar pelo Supabase.

  deu certo aqui  -> o SMTP esta bom, o problema esta do lado do Supabase
                     (nao esta tentando, ou a senha que ele salvou esta errada)
  falhou aqui     -> o problema e a credencial/porta/remetente, e a
                     mensagem de erro abaixo diz qual

COMO RODAR
----------
    export SMTP_HOST="smtp.resend.com"
    export SMTP_PORT="465"
    export SMTP_USER="resend"
    export SMTP_PASS="re_..."                       # a API key do Resend
    export SMTP_REMETENTE_EMAIL="nao-responda@tradezen.com.br"
    export SMTP_DESTINO="anjesis@hotmail.com"       # opcional

    python3 backend/emails/testar_smtp.py

Manda UM email. SMTP_PASS nunca e impressa.
"""

from __future__ import annotations

import os
import smtplib
import ssl
import sys
from email.message import EmailMessage
from email.utils import formatdate, make_msgid

DESTINO_PADRAO = "anjesis@hotmail.com"


def precisa(nome: str, padrao: str = "") -> str:
    v = os.environ.get(nome, padrao).strip()
    if not v:
        sys.exit(
            f"Falta {nome}.\n"
            '  export SMTP_HOST="smtp.resend.com"\n'
            '  export SMTP_PORT="465"\n'
            '  export SMTP_USER="resend"\n'
            '  export SMTP_PASS="re_..."\n'
            '  export SMTP_REMETENTE_EMAIL="nao-responda@tradezen.com.br"'
        )
    return v


def passo(n: int, texto: str) -> None:
    print(f"\n[{n}] {texto}", flush=True)


def main() -> None:
    host = precisa("SMTP_HOST", "smtp.resend.com")
    porta = int(precisa("SMTP_PORT", "465"))
    user = precisa("SMTP_USER", "resend")
    senha = precisa("SMTP_PASS")
    remetente = precisa("SMTP_REMETENTE_EMAIL")
    destino = os.environ.get("SMTP_DESTINO", DESTINO_PADRAO).strip()

    print("TradeZen — teste de SMTP (um email, direto no provedor)")
    print(f"  host      : {host}:{porta}")
    print(f"  user      : {user}")
    print(f"  senha     : (oculta, {len(senha)} caracteres)")
    print(f"  remetente : {remetente}")
    print(f"  destino   : {destino}")

    ctx = ssl.create_default_context()

    passo(1, f"Conectando em {host}:{porta}…")
    try:
        # 465 e TLS implicito (SMTP_SSL). 587 e TLS por STARTTLS. Trocar os
        # dois e o erro de configuracao mais comum aqui, e o sintoma e um
        # timeout que parece problema de rede.
        if porta in (465, 2465):
            servidor = smtplib.SMTP_SSL(host, porta, timeout=20, context=ctx)
        else:
            servidor = smtplib.SMTP(host, porta, timeout=20)
            servidor.ehlo()
            servidor.starttls(context=ctx)
        servidor.ehlo()
    except Exception as erro:
        print(f"    FALHOU: {type(erro).__name__}: {erro}")
        print("    -> Nao e credencial: nem chegou a autenticar. Verifique a")
        print("       porta (465 com TLS implicito, 587 com STARTTLS) e se a")
        print("       sua rede nao bloqueia saida nessas portas.")
        sys.exit(1)
    print("    OK, conectou.")
    anuncio = servidor.esmtp_features.get("auth", "")
    print(f"    o servidor aceita AUTH: {anuncio.strip() or '(nao anunciou)'}")

    passo(2, "Autenticando…")
    try:
        servidor.login(user, senha)
    except smtplib.SMTPAuthenticationError as erro:
        print(f"    FALHOU: {erro.smtp_code} {erro.smtp_error}")
        print("    -> A credencial esta errada. No Resend o usuario e")
        print("       literalmente a palavra 'resend' e a senha e a API key")
        print("       inteira, comecando com 're_'. Key revogada ou com")
        print("       permissao so de leitura da o mesmo erro.")
        servidor.quit()
        sys.exit(1)
    except Exception as erro:
        print(f"    FALHOU: {type(erro).__name__}: {erro}")
        servidor.quit()
        sys.exit(1)
    print("    OK, autenticou.")

    passo(3, f"Enviando um email para {destino}…")
    msg = EmailMessage()
    msg["Subject"] = "TradeZen — teste de SMTP"
    msg["From"] = f"TradeZen <{remetente}>"
    msg["To"] = destino
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain=remetente.split("@")[-1])
    msg.set_content(
        "Este email foi enviado pelo script backend/emails/testar_smtp.py,\n"
        "direto no provedor de SMTP, sem passar pelo Supabase.\n\n"
        "Se ele chegou, o SMTP esta funcionando e o problema do email de\n"
        "confirmacao de cadastro esta do lado do Supabase.\n"
    )
    try:
        servidor.send_message(msg)
    except smtplib.SMTPRecipientsRefused as erro:
        print(f"    FALHOU: destinatario recusado: {erro.recipients}")
        print("    -> No Resend isso acontece enquanto a conta esta em modo")
        print("       de teste: ela so entrega pro email do dono da conta.")
        servidor.quit()
        sys.exit(1)
    except smtplib.SMTPSenderRefused as erro:
        print(f"    FALHOU: remetente recusado: {erro.smtp_code} {erro.smtp_error}")
        print(f"    -> O Resend recusou enviar como {remetente}. Confira se o")
        print("       dominio desse endereco esta VERIFIED em")
        print("       https://resend.com/domains")
        servidor.quit()
        sys.exit(1)
    except Exception as erro:
        print(f"    FALHOU: {type(erro).__name__}: {erro}")
        servidor.quit()
        sys.exit(1)
    servidor.quit()
    print("    OK, o provedor aceitou a mensagem.")

    print("\n" + "=" * 62)
    print("SMTP FUNCIONANDO. Agora confira duas coisas, nesta ordem:")
    print("  1. a mensagem chegou na caixa de " + destino + " (veja o spam);")
    print("  2. ela aparece em https://resend.com/emails")
    print()
    print("Se chegou aqui mas o cadastro no site continua sem mandar email,")
    print("o SMTP esta inocente: o Supabase nao esta tentando enviar, ou a")
    print("senha que ELE guardou nao e a mesma que este teste usou.")
    print("=" * 62)


if __name__ == "__main__":
    main()

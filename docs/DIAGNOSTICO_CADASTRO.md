# TradeZen — Diagnóstico do cadastro e do email de confirmação

Medido em 30 de novembro de 2026, contra produção (`www.tradezen.com.br`) e o
projeto Supabase `wxkgcpclxgwlxdmeaigp`.

## Resumo em três linhas

1. O cadastro em si **funciona**: a conta é criada, os gatilhos preenchem `usuarios` e
   `profiles`, e o link de confirmação tem página pronta em `/email-confirmado`.
2. O envio de email **nunca foi testado de verdade** — o único teste feito usou um
   endereço que já tinha conta, e nesse caso o Supabase responde sucesso e não envia
   nada, de propósito.
3. Agora, pela primeira vez, a infraestrutura de envio está completa: os quatro
   registros de DNS do Resend entraram. **Falta rodar um teste válido.**

## Como o cadastro funciona hoje, passo a passo

```
1. A pessoa preenche o formulário em /cadastro
        |
2. O NAVEGADOR fala direto com o Supabase          <- o backend no Render NAO participa
   auth/Cadastro.jsx -> supabase.auth.signUp({ email, senha, options })
        |
3. O Supabase cria a linha em auth.users com email_confirmado vazio
   Dois gatilhos copiam o nome para `usuarios` e para `profiles`
        |
4. O Supabase envia o email de confirmacao pelo SMTP configurado  <- o ponto frágil
        |
5. A pessoa clica no link -> cai em /email-confirmado
        |
6. O supabase-js le o token da URL e cria a sessao
   O Supabase grava a data em email_confirmed_at
        |
7. A partir daí, entrar é signInWithPassword
```

O passo 2 é o que explica várias coisas: **o nosso backend não participa do cadastro**.
Por isso não dá para bloquear email descartável, auditar login nem interceptar erro do
lado do servidor — nada disso passa pelo Render.

## Situação de cada peça

| Peça | Estado | Como foi medido |
|---|---|---|
| Formulário `/cadastro` | Pronto | Responde 200 em produção |
| `signUp()` com `emailRedirectTo` | Correto | Aponta para `/email-confirmado`; erro é logado no console; nenhum `try/catch` engolindo |
| Criação da conta | Funciona | 6 contas existem no projeto |
| Gatilhos de `usuarios` e `profiles` | Funcionam | As duas tabelas têm linha para cada conta |
| Página `/email-confirmado` | Pronta | Responde 200; trata também link expirado |
| Exigência de confirmação | Ligada | `mailer_autoconfirm: false` na config pública do Auth |
| **Envio do email** | **Não verificado** | Ver a seção seguinte |

## O estado do envio de email

### O que já está pronto

Os quatro registros do Resend estão no DNS, medidos hoje:

| Registro | Nome | Estado |
|---|---|---|
| TXT (SPF) | `send` | `v=spf1 ip4:52.3.252.119 ip4:44.222.39.36 ip4:199.249.231.0/24 ~all` |
| TXT (DKIM) | `resend._domainkey` | presente |
| MX | `send` | `send.forge.rmta.net` |
| TXT (DMARC) | `_dmarc` | `v=DMARC1; p=none;` |

O SPF foi o último a entrar — na medição de 27/11 ele ainda não existia. Hoje o
conjunto está completo.

O servidor do Resend também responde: `smtp.resend.com` aceita conexão nas portas
465, 587, 2465 e 2587, todas anunciando `AUTH PLAIN LOGIN`. **A porta 465 da
configuração atual não é o problema.**

### O que ainda não se sabe

Se o Supabase consegue de fato autenticar no Resend com a credencial que foi salva.
Isso **nunca foi exercitado**, porque o único teste de cadastro feito não chegou a
pedir envio nenhum — ver abaixo.

## O engano que atrasou o diagnóstico

O teste foi feito com o seu endereço de administrador (o que já tem conta). Essa conta existe desde **04/07/2026**,
com email **já confirmado** e último acesso em 21/11.

Quando o email já tem conta, o Supabase faz isto:

1. recebe o `signUp`
2. vê que o endereço já está cadastrado
3. **responde sucesso**, sem erro
4. **não envia email nenhum**

É proteção contra enumeração: se respondesse "esse email já existe", qualquer pessoa
descobriria quem é cadastrado no TradeZen chutando endereços. Aba anônima não muda
nada — isso é estado do servidor, não do navegador.

Os três sintomas observados são a assinatura exata disso:

| Sintoma | Explicação |
|---|---|
| Nenhum email chegou | O Supabase não tentou enviar |
| "No logs yet" no Resend | Ninguém pediu nada ao Resend |
| O site não mostrou erro | O Supabase respondeu sucesso |

Conclusão: **aquele teste não testou o SMTP.** A hipótese de que "o Supabase não
consegue conectar no Resend" não tem evidência nenhuma a favor.

## Já existe alguém travado por isso

Das 6 contas do projeto, **5 estão confirmadas e 1 não**. A não confirmada foi criada
em **26/11/2026 às 20:46**, de um endereço de terceiro — não é nenhum dos endereços de
teste conhecidos.

Naquela data o envio ainda não estava configurado. Ou seja: é muito provável que seja
uma pessoa real que se cadastrou, nunca recebeu o email, e está sem conseguir entrar
até hoje.

Depois que o envio estiver funcionando, vale reenviar a confirmação para essa conta
pelo painel do Supabase (Authentication → Users → a conta → Resend confirmation).

## Os testes que resolvem, em ordem

### Teste 1 — recuperação de senha (recomendado começar por aqui)

Na tela de login, use "esqueci minha senha" com o seu endereço de administrador (o que já tem conta).

A conta existe, então o Supabase **vai** tentar enviar de verdade. Isso exercita o
caminho inteiro — Supabase, SMTP, Resend, caixa de entrada — sem criar conta de teste
nenhuma.

- **Chegou** → o envio está funcionando. O problema nunca existiu.
- **Não chegou** → o SMTP está mesmo quebrado; vá para o teste 3.

### Teste 2 — cadastro com endereço novo

Cadastre com `seuendereco+teste1@dominio.com`. O `+algo` cria um endereço **novo para o
sistema** que cai na **mesma caixa de entrada**.

Serve para confirmar o fluxo completo de cadastro, incluindo a página
`/email-confirmado`.

### Teste 3 — só se os dois acima falharem

```bash
export SMTP_HOST="smtp.resend.com"
export SMTP_PORT="465"
export SMTP_USER="resend"
export SMTP_PASS="re_..."
export SMTP_REMETENTE_EMAIL="nao-responda@tradezen.com.br"

python3 backend/emails/testar_smtp.py
```

Esse script conecta no Resend com as mesmas credenciais e manda um email **sem passar
pelo Supabase**. Ele separa as duas causas que o painel não distingue:

- **email chega pelo script, mas não pelo site** → o SMTP está bom; a senha que o
  Supabase guardou não é a mesma, ou ele não está tentando
- **o script também falha** → a mensagem de erro dele diz exatamente o quê:
  credencial, porta, remetente não verificado ou conta do Resend em modo de teste

## Uma falha de interface que vai repetir esse engano com os usuários

O código do cadastro lê o `error` do `signUp`, mas **não lê o `data`**.

Quando o Supabase oculta um email já cadastrado, ele devolve `error: null` e um
`data.user` com `identities: []` — esse array vazio é o sinal documentado de
"já existe". Como o código não olha para ele, a tela mostra "enviamos o link!" nos dois
casos.

O efeito prático: alguém que já tem conta e esqueceu vai tentar se cadastrar de novo,
ver a mensagem de sucesso, esperar um email que nunca vem, e concluir que o site está
quebrado. Foi exatamente o que aconteceu no teste de 26/11.

Correção possível, sem virar oráculo de enumeração — uma mensagem que cobre os dois
casos:

> Se este email ainda não tinha conta, enviamos o link de confirmação. Se já tinha,
> entre com sua senha ou use "esqueci minha senha".

Não revela qual dos dois é, e a pessoa sabe o que fazer. **Ainda não implementado.**

## O que falta, em ordem

1. Rodar o **teste 1** (recuperação de senha). Decide tudo, custa 30 segundos.
2. Conforme o resultado, rodar o teste 2 ou o teste 3.
3. Com o envio confirmado, aplicar os emails com a identidade do TradeZen:
   `python3 backend/emails/aplicar.py` — os modelos estão em `backend/emails/` e nunca
   foram aplicados. Precisa de um token pessoal do Supabase.
4. Reenviar a confirmação para a conta travada de 26/11.
5. Decidir se vai implementar a mensagem que cobre os dois casos no cadastro.

## Observação sobre ambiente local

O arquivo `frontend/.env.local` tem apenas `VITE_API_URL`. Faltam `VITE_SUPABASE_URL` e
`VITE_SUPABASE_ANON_KEY`.

Isso significa que **em `localhost` o cadastro não funciona**: o cliente do Supabase cai
no endereço de placeholder e nenhuma chamada de autenticação chega a lugar nenhum.
Todo teste precisa ser feito em `www.tradezen.com.br`, ou o `.env.local` precisa ser
preenchido primeiro.

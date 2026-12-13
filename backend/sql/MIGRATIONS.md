# Migrations do Supabase — TradeZen

As migrations ficam em `backend/sql/`, numeradas, e **rodam à mão** no SQL
Editor do Supabase, **em ordem**.

**`npx supabase db push` não funciona neste projeto.** Não existe pasta
`supabase/` nem migrations linkadas ao CLI — o comando não acha nada pra
enviar. Se alguma instrução mandar usar o CLI, é porque está descrevendo
outro projeto.

## Como rodar uma

1. [SQL Editor → New query](https://supabase.com/dashboard/project/wxkgcpclxgwlxdmeaigp/sql/new)
2. Cole o arquivo **inteiro**
3. **Run**
4. Mensagens de `raise notice` saem na aba de **mensagens**, não na grade
   de resultados. A grade mostra só o `select` final, quando há um.

Todas são idempotentes: rodar de novo não quebra nada.

## Como saber o que já rodou

**Não confie em lista escrita à mão** — ela desatualiza no primeiro
esquecimento. Pergunte ao banco. Esta consulta diz quais tabelas e colunas
das migrations mais recentes já existem:

```sql
select
  case
    when to_regclass('public.profiles') is null                   then '002/017 FALTA'
    else '002/017 ok' end                                         as perfis,
  case
    when to_regclass('public.graficos_usuario') is null           then '020 FALTA'
    else '020 ok' end                                             as graficos,
  case
    when to_regclass('public.sessao_telas') is null               then '022 FALTA'
    else '022 ok' end                                             as telas,
  case
    when not exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'templates_oco'
        and column_name = 'status_revisao')                       then '025 FALTA'
    else '025 ok' end                                             as status_revisao;
```

A própria **025** termina com uma conferência mais detalhada: lista cada
tabela de marcação como `ok` ou `FALTANDO`, e as contagens por status.

## Rodou e o erro continua? É o cache de schema

O Supabase fala com o banco pelo PostgREST, que guarda um cache do schema.
Depois de um `alter table`, esse cache pode continuar velho por um tempo —
e aí ele responde **"coluna não existe"** para uma coluna que existe. O
sintoma é idêntico a não ter rodado a migration.

```sql
notify pgrst, 'reload schema';
```

Inofensivo se não era o caso. Rode e recarregue a página antes de concluir
que a migration falhou.

## Uma feature funciona e a outra não? Então não é cache

Os endpoints de status (025) e de qualidade (026) são gêmeos: mesma lista
de tabelas, mesma autenticação, mesmo padrão de rota, e leem a MESMA
tabela. Se a qualidade aparece na tela e o status mostra banner, então
deploy, cache e permissão estão todos bons — **falta coluna**.

O backend pede exatamente isto, e um nome errado derruba o select inteiro:

```
select id, status_revisao, status_em, revisto_em, revisto_por
```

O suspeito é `status_em`: as versões "corrigidas" da 025 que circularam
criam `visto_em`. A **027** conserta isso num Run só.

## A lista

| # | Arquivo | O que faz |
|---|---|---|
| 001 | `001_enable_rls.sql` | Liga Row Level Security nas tabelas que já existiam |
| 002 | `002_profiles.sql` | Perfis + trigger que cria a linha no cadastro |
| 003 | `003_criar_usuarios.sql` | Tabela de usuários (magic link) |
| 004 | `004_fechar_tabelas_admin.sql` | Fecha ao público as tabelas que só o backend usa |
| 005 | `005_alertas.sql` | Alertas de padrão |
| 006 | `006_templates_bandeira.sql` | Primeira tabela de marcação (bandeira) |
| 007 | `007_bandeira_6_pontos.sql` | Bandeira em 6 pontos cronológicos |
| 008 | `008_bandeira_alta_8_pontos.sql` | Bandeira de alta em 8 pontos (4 pares) |
| 009 | `009_flamulas_e_bandeira_baixa.sql` | Flâmulas + bandeira de baixa |
| 010 | `010_cunhas_e_data_p1.sql` | Cunhas + coluna `data_p1` |
| 011 | `011_anotacoes_nos_templates.sql` | Etiquetas de texto no template |
| 012 | `012_canais.sql` | Canal de alta e de baixa |
| 013 | `013_data_p1_dos_antigos.sql` | Preenche `data_p1` do que já estava salvo |
| 014 | `014_padroes_reversao_e_consolidacao.sql` | As 8 tabelas dos padrões novos |
| 015 | `015_canal_4_pontos.sql` | Canal passa a ter 4 pontos |
| 016 | `016_fracassos_bandeira.sql` | Fracassos de bandeira (contraexemplos de forma) |
| 017 | `017_profiles_e_planos.sql` | Planos free/premium. **Sem policy de UPDATE em `profiles`, de propósito**: é o que impede o usuário se promover a premium |
| 018 | `018_perfil_do_usuario.sql` | O perfil que o usuário edita |
| 019 | `019_preferencias_desenho.sql` | Preferências de desenho |
| 020 | `020_graficos_do_usuario.sql` | Gráficos salvos do usuário |
| 021 | `021_preferencias_grafico.sql` | Aparência do gráfico por usuário |
| 022 | `022_sessao_telas.sql` | As telas que a pessoa deixou abertas |
| 023 | `023_mover_entre_padrao_e_fracasso.sql` | Mover marcação entre "é o padrão" e "não é" |
| 024 | `024_diagnostico_templates.sql` | **Só leitura.** Diagnóstico: quantos templates estão corrompidos e por quê |
| 025 | `025_status_revisao.sql` | Status de revisão nas **21** tabelas de marcação |
| 026 | `026_qualidade_da_marcacao.sql` | Qualidade da forma, 0–4. Eixo **separado** do `resultado` |
| 027 | `027_consertar_status_revisao.sql` | **Conserto.** Desfaz resquício de versão errada da 025: renomeia `visto_em`→`status_em` preservando as datas, derruba trava CHECK sem `'aberto'` e converte `revisto_por` de uuid pra text. Idempotente; não toca na 026 |
| 028 | `028_consentimento_marketing.sql` | Consentimento de marketing, separado do aceite de uso (LGPD: consentimento tem que ser específico) |
| 029 | `029_meia_estrela.sql` | Qualidade da marcação em meia estrela |
| 030 | `030_modelos_treinados.sql` | Modelo treinado guardado no banco (`modelo_b64`), porque o disco do Render morre a cada deploy |
| 031 | `031_testes_modelo.sql` | Cache do resultado de rodar um modelo sobre o acervo. Depende da 030 |
| 032 | `032_logs_auditoria.sql` | Trilha de auditoria das ações de consequência. **`on delete set null` na FK é obrigatório**: sem ele, a primeira exclusão de conta (`/eu/conta`) passa a falhar por chave estrangeira |
| 033 | `033_rls_fechar_tudo.sql` | **Fecha o furo medido:** `templates_oco` era legível por qualquer anônimo com a chave publicável. Liga RLS em toda tabela de `public` e derruba toda policy `using (true)` / `with check (true)`. Genérica de propósito — varre o catálogo do Postgres, porque há objeto criado à mão no painel que não está em nenhum arquivo. **Não cria policy de admin**: o painel fala com o backend, que usa a chave secreta e ignora RLS |

| 034 | `034_alertas_fechar_escrita.sql` | **Etapa 1 do plano de correção.** Fecha a escrita direta em `alertas` e `notificacoes_alerta`: o navegador não toca nenhuma das duas (medido — ele só fala com `profiles`, `sessao_telas` e `graficos_usuario`), então as cinco policies da 005 eram portas sem uso para a chave publicável. Leva a whitelist de padrões e o teto de 60 por pessoa pro banco, com o teto **atômico** via advisory lock por usuário — a checagem do backend é "ler, decidir, escrever" e deixa passar duas requisições simultâneas |

## Conferir as permissões sem alterar nada

`CONFERIR_PERMISSOES.sql` são sete consultas de leitura que devolvem a
matriz de acesso do banco: tabela sem RLS, policy permissiva, quantas
policies por tabela com veredito, função `security definer` com
`search_path` solto, grants de `anon`/`authenticated`, views em `public` e
funções chamáveis por `rpc`.

Ele não altera nada. É o que responde "o estado publicado bate com o
esperado?", que nenhuma leitura do repositório responde — há objeto criado
à mão no painel que não está em arquivo nenhum.

**O acesso esperado cabe em três linhas:**

1. O navegador (chave publicável) toca **três** tabelas — `profiles`,
   `sessao_telas`, `graficos_usuario` — e só as próprias linhas.
2. Todo o resto (template, modelo, teste, auditoria, alerta, notificação)
   é falado só pelo FastAPI com a chave **secreta**, que ignora RLS. Essas
   tabelas precisam de RLS ligado e **zero policy**.
3. Nenhuma policy pode ser `using (true)` nem `with check (true)`.

`frontend/src/test/permissoesSupabase.test.jsx` trava o que é verificável
daqui: a lista das três tabelas do navegador, a whitelist de padrões
batendo entre `alertas.py` e a 034, o teto igual nos dois lugares e
nenhuma policy permissiva nova.

## Sobre a 025 — três coisas que não se podem mudar nela

Mais de uma vez chegou uma versão "corrigida" da 025 que quebraria a tela.
O que o backend exige, e por quê:

| Na migration | Por que | Se mudar |
|---|---|---|
| CHECK com **5** valores, incluindo `aberto` | `aberto` entra sozinho ao abrir a marcação, e de propósito **não** quer dizer "aprovada" — 3 segundos de tela não são julgamento | Violação de constraint em **toda** abertura de marcação |
| Coluna `status_em` (e não `visto_em`) | É o nome que `admin_status_revisao.py` lê e escreve | Coluna faltando → 503 permanente, que é justo o erro que se queria tirar |
| `revisto_por` é **`text`** | `require_admin` devolve o **email** do admin, não um UUID | Todo clique em "Revisto" falha por tipo |
| Inclui **`templates_niveis`** | Níveis é tela de marcação como as outras: tem `ticker`, `timeframe`, `resultado`, `data_p1` e rota própria em `TABELAS`. Não tem relação com Fibonacci | A tela de Níveis fica sem status de revisão |

A lista das 21 tabelas é a mesma de `TABELAS` em
`backend/admin_status_revisao.py`, e o teste
`frontend/src/test/rotasStatusEmSincronia.test.js` compara os dois
arquivos — se uma lista mudar sem a outra, o teste quebra.

-- ============================================================
-- TRADEZEN — MATRIZ DE ACESSO DO SUPABASE
-- ============================================================
--
-- Etapa 1 do PLANO_DE_CORRECAO, itens 1 e 2: inventariar o que a Data API
-- expõe e conferir o isolamento por usuário.
--
-- NÃO ALTERA NADA. São sete consultas de leitura. Cole o arquivo inteiro
-- no SQL Editor e rode; cada bloco devolve uma grade.
--
-- POR QUE ESTE ARQUIVO EXISTE EM VEZ DE UMA LISTA ESCRITA À MÃO
-- As migrations do projeto criam 27 tabelas, mas há objeto criado direto
-- no painel que não está em arquivo nenhum (a função `usuario_eh_admin`,
-- por exemplo). Lista escrita à mão aqui nasceria incompleta e
-- envelheceria na primeira alteração feita pelo painel. Quem sabe o
-- estado do banco é o banco.
--
-- COMO LER O RESULTADO
-- O acesso esperado neste projeto é curto e cabe em três linhas:
--
--   1. O NAVEGADOR (chave publicável) toca TRÊS tabelas: profiles,
--      sessao_telas e graficos_usuario. Nas três, só as próprias linhas.
--   2. TODO O RESTO — template, modelo, teste, auditoria, alerta,
--      notificação — é falado só pelo FastAPI, com a chave SECRETA, que
--      por definição ignora RLS. Essas tabelas precisam de RLS LIGADO e
--      ZERO POLICY. Policy ali só acrescenta porta.
--   3. Nenhuma policy pode ser `using (true)` ou `with check (true)`.
--
-- Então: o bloco 3 tem que mostrar policy SÓ nas três tabelas do item 1.
-- Os blocos 1, 2 e 4 têm que voltar vazios.

-- ── 1) TABELA SEM RLS — tem que voltar VAZIO ──────────────────
-- Sem RLS a chave publicável lê e escreve a tabela inteira.
select 'SEM RLS' as problema, tablename
from pg_tables
where schemaname = 'public' and rowsecurity = false
order by tablename;

-- ── 2) POLICY QUE LIBERA PRA QUALQUER UM — VAZIO ──────────────
select 'POLICY PERMISSIVA' as problema, tablename, policyname, cmd,
       qual::text as usando, with_check::text as checando
from pg_policies
where schemaname = 'public' and (qual::text = 'true' or with_check::text = 'true')
order by tablename, policyname;

-- ── 3) A MATRIZ: toda tabela, com RLS e quantas policies ──────
-- `esperado` aplica a regra das três linhas acima. Confira a coluna
-- `veredito`: tudo tem que ser 'ok'.
with esperado as (
  select unnest(array['profiles','sessao_telas','graficos_usuario']) as tabela
)
select
  t.tablename                                    as tabela,
  t.rowsecurity                                  as rls,
  count(p.policyname)                            as policies,
  string_agg(distinct p.cmd, ',' order by p.cmd) as comandos,
  case
    when not t.rowsecurity                                   then 'FALHA: RLS desligado'
    when e.tabela is not null and count(p.policyname) = 0    then 'FALHA: o navegador usa e nao ha policy'
    when e.tabela is null     and count(p.policyname) > 0    then 'CONFERIR: policy numa tabela que so o backend usa'
    else 'ok'
  end                                            as veredito
from pg_tables t
left join pg_policies p
       on p.schemaname = t.schemaname and p.tablename = t.tablename
left join esperado e on e.tabela = t.tablename
where t.schemaname = 'public'
group by t.tablename, t.rowsecurity, e.tabela
order by (case when e.tabela is not null then 0 else 1 end), t.tablename;

-- ── 4) SECURITY DEFINER SEM search_path TRAVADO — VAZIO ───────
-- Função que roda como dono com search_path solto é sequestrável por
-- quem puder criar objeto num schema do caminho.
select 'SEARCH_PATH SOLTO' as problema, p.proname, p.proconfig
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef
  and (p.proconfig is null or not exists (
        select 1 from unnest(p.proconfig) c where c like 'search_path=%'))
order by p.proname;

-- ── 5) O QUE A DATA API EXPÕE ─────────────────────────────────
-- Grant em tabela pros papéis que a chave publicável assume. `anon` é
-- quem não entrou; `authenticated` é quem entrou. RLS filtra as LINHAS,
-- mas o grant é quem decide se a tabela aparece na API.
select c.relname as objeto,
       c.relkind as tipo,          -- r=tabela, v=view, m=matview
       g.grantee,
       string_agg(distinct g.privilege_type, ',' order by g.privilege_type) as grants
from information_schema.role_table_grants g
join pg_class c on c.relname = g.table_name
join pg_namespace n on n.oid = c.relnamespace and n.nspname = g.table_schema
where g.table_schema = 'public' and g.grantee in ('anon','authenticated')
group by c.relname, c.relkind, g.grantee
order by c.relname, g.grantee;

-- ── 6) VIEW EM public ─────────────────────────────────────────
-- View NÃO tem RLS própria: ela roda com os direitos de quem a criou.
-- Uma view sobre tabela fechada reabre a tabela. Se alguma aparecer
-- aqui, confira quem é o dono e o que ela lê.
select viewname, viewowner from pg_views where schemaname = 'public'
union all
select matviewname, matviewowner from pg_matviews where schemaname = 'public'
order by 1;

-- ── 7) FUNÇÃO CHAMÁVEL PELA API ───────────────────────────────
-- Toda função em public com grant de EXECUTE pra anon/authenticated é
-- chamável por POST /rest/v1/rpc/<nome> com a chave publicável.
select p.proname,
       p.prosecdef as security_definer,
       g.grantee
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace and n.nspname = 'public'
join information_schema.role_routine_grants g
  on g.routine_name = p.proname and g.routine_schema = 'public'
where g.grantee in ('anon','authenticated') and g.privilege_type = 'EXECUTE'
order by p.proname, g.grantee;

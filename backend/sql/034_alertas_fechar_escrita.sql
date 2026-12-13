-- ============================================================
-- TRADEZEN — 034: FECHAR A ESCRITA DIRETA EM ALERTAS
-- ============================================================
--
-- Etapa 1 do PLANO_DE_CORRECAO, item 3.
--
-- MEDIÇÃO QUE MOTIVOU ISTO
-- O frontend inteiro toca TRÊS tabelas com a chave publicável. Varredura
-- de `.from(...)` e `.table(...)` em frontend/src:
--
--     profiles           6 ocorrências
--     sessao_telas       3
--     graficos_usuario   3
--     alertas            0   <-- nenhuma
--     notificacoes_alerta 0  <-- nenhuma
--
-- Alerta e notificação passam SÓ pelo FastAPI (backend/alertas.py), que
-- usa a chave SECRETA e por definição ignora RLS. Então as cinco policies
-- criadas na 005 não servem a nada legítimo: são cinco portas abertas
-- para a chave publicável, que está no bundle do site.
--
-- O QUE CADA PORTA PERMITE HOJE, com a chave que qualquer visitante tem:
--   alertas: select/insert/update/delete das PRÓPRIAS linhas. Parece
--   inofensivo porque é só o dono — mas é a via que contorna as
--   validações do backend: whitelist de padrões, existência do ticker no
--   catálogo e o teto de 60 por pessoa. Nada disso vive no banco hoje.
--   notificacoes_alerta: update das próprias linhas. `lida` é a única
--   coluna que a interface precisaria mexer, e ela já mexe pela rota
--   /alertas/notificacoes/marcar-lidas. O update direto alcança TODA
--   coluna: ticker, padrao, template_id, template_tabela.
--
-- POR QUE FECHAR EM VEZ DE RESTRINGIR À COLUNA `lida`
-- O plano admitia restringir a coluna "se a interface precisar dessa
-- escrita". Ela não precisa — medido acima, zero ocorrências. Policy de
-- coluna que ninguém usa é manutenção futura sem contrapartida.
--
-- Idempotente. Roda inteiro em transação. SQL Editor do Supabase.

begin;

-- ── 1) FORA AS POLICIES QUE NINGUÉM USA ───────────────────────
-- Com RLS ligado e zero policy, a chave publicável não lê nem escreve
-- nada nestas duas tabelas. O backend, com a chave secreta, não sente.
alter table alertas             enable row level security;
alter table notificacoes_alerta enable row level security;

drop policy if exists "usuario ve os proprios alertas"    on alertas;
drop policy if exists "usuario cria os proprios alertas"  on alertas;
drop policy if exists "usuario edita os proprios alertas" on alertas;
drop policy if exists "usuario apaga os proprios alertas" on alertas;
drop policy if exists "usuario ve as proprias notificacoes" on notificacoes_alerta;
drop policy if exists "usuario marca como lida"             on notificacoes_alerta;

-- ── 2) INTEGRIDADE DO ALERTA, NO BANCO ────────────────────────
-- Até aqui `padroes` era text[] sem restrição nenhuma: a whitelist vivia
-- só em backend/alertas.py (PADROES_VALIDOS). Promessa que mora em um
-- lugar só é promessa que se perde no primeiro script de manutenção
-- rodado à mão no painel.
--
-- ESTA LISTA TEM QUE BATER COM PADROES_VALIDOS em backend/alertas.py.
-- Há um teste travando as duas (test/alertasIntegridade.test.jsx): ele
-- lê os dois arquivos e falha se divergirem.
alter table alertas drop constraint if exists alertas_padroes_conhecidos;
alter table alertas add constraint alertas_padroes_conhecidos check (
  padroes <@ array[
    'oco','topo_duplo','suporte','resistencia',
    'bandeira_alta','bandeira_baixa','flamula_alta','flamula_baixa',
    'cunha_alta','cunha_baixa',
    'canal_alta','canal_baixa'
  ]::text[]
);

-- Alerta sem padrão nenhum nunca dispara: é uma linha que diz à pessoa
-- que ela está sendo avisada quando não está. O backend já recusa; aqui
-- vale pra qualquer caminho.
alter table alertas drop constraint if exists alertas_padroes_nao_vazio;
alter table alertas add constraint alertas_padroes_nao_vazio check (
  array_length(padroes, 1) >= 1
);

alter table alertas drop constraint if exists alertas_ticker_nao_vazio;
alter table alertas add constraint alertas_ticker_nao_vazio check (
  length(btrim(ticker)) > 0
);

-- ── 3) O TETO POR PESSOA, AGORA ATÔMICO ───────────────────────
-- O backend confere o teto com um SELECT e grava com um UPSERT depois
-- (alertas.py, "Teto por pessoa"). Entre as duas coisas cabe outra
-- requisição: duas chamadas simultâneas com 59 alertas gravados passam
-- as duas pela checagem e terminam em 61. Não é hipótese — é o que
-- "ler, decidir, escrever" faz sempre que há concorrência.
--
-- O conserto é no banco, onde dá pra serializar. O advisory lock por
-- usuário faz a segunda inserção esperar a primeira TERMINAR antes de
-- contar, e as duas contam o mesmo número que vão gravar. Lock por
-- usuário, e não global: duas pessoas diferentes criando alerta ao mesmo
-- tempo não têm razão nenhuma pra esperar uma pela outra.
--
-- O teto do backend CONTINUA existindo, e deve continuar: é ele que dá a
-- mensagem explicando o que fazer. Este aqui é a garantia; aquele é a
-- experiência.
create or replace function public.limitar_alertas_por_usuario()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_teto  constant int := 60;   -- = MAX_ALERTAS_POR_USUARIO em backend/alertas.py
  v_total int;
begin
  -- Só o INSERT conta. UPDATE de um alerta que já existe (trocar quais
  -- padrões monitorar) não pode esbarrar no teto.
  perform pg_advisory_xact_lock(hashtext('alertas:' || NEW.usuario_id::text));

  select count(*) into v_total from alertas where usuario_id = NEW.usuario_id;

  if v_total >= v_teto then
    -- 23505 = unique_violation. Escolhido porque o PostgREST e o
    -- supabase-py já traduzem essa família pra 409, que é o mesmo código
    -- que backend/alertas.py devolve nesse caso.
    raise exception 'limite de % alertas por usuario atingido', v_teto
      using errcode = '23505',
            hint = 'Apague um alerta para criar outro.';
  end if;

  return NEW;
end;
$$;

drop trigger if exists ao_criar_alerta_limitar on alertas;
create trigger ao_criar_alerta_limitar
  before insert on alertas
  for each row execute function public.limitar_alertas_por_usuario();

commit;

-- ============================================================
-- CONFERÊNCIA — as duas primeiras têm que voltar VAZIAS
-- ============================================================

-- 1) policy sobrando nas duas tabelas
select tablename, policyname, cmd
from pg_policies
where schemaname = 'public' and tablename in ('alertas','notificacoes_alerta');

-- 2) as duas com RLS ligado (tem que voltar vazio = nenhuma sem RLS)
select tablename from pg_tables
where schemaname = 'public' and tablename in ('alertas','notificacoes_alerta')
  and rowsecurity = false;

-- 3) as constraints e o gatilho existem
select conname from pg_constraint
where conrelid = 'public.alertas'::regclass and conname like 'alertas_%'
order by conname;
select tgname from pg_trigger
where tgrelid = 'public.alertas'::regclass and not tgisinternal;

-- 4) PROVA FINAL. Com a chave PUBLICÁVEL (Settings -> API) e o token de
--    um usuário logado, a leitura tem que voltar vazia — o alerta dele
--    continua chegando pela rota /alertas do backend:
--
--    curl -s -I "https://wxkgcpclxgwlxdmeaigp.supabase.co/rest/v1/alertas?select=id" \
--      -H "apikey: CHAVE" -H "Authorization: Bearer TOKEN_DO_USUARIO" \
--      -H "Prefer: count=exact" -H "Range: 0-0" | grep -i content-range
--
--    ANTES:  content-range: 0-0/1   (o dono lê direto, contornando o backend)
--    DEPOIS: content-range: */0

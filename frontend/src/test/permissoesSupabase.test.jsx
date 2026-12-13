import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * ETAPA 1 DO PLANO DE CORREÇÃO — o que dá pra travar daqui.
 *
 * O estado das permissões vive no Supabase publicado, e nenhum teste
 * alcança isso: quem responde é o banco (ver sql/CONFERIR_PERMISSOES.sql,
 * que o usuário roda no painel).
 *
 * O que ESTES testes travam são as promessas que moram no repositório e
 * que, se quebrarem, fazem a matriz de acesso divergir em silêncio:
 *   - o navegador continuar tocando só as três tabelas de dono;
 *   - a whitelist de padrões do backend e a constraint do banco baterem;
 *   - o teto de alertas ser o mesmo nos dois lugares;
 *   - nenhuma policy nova nascer com `using (true)`.
 */

const ler = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const SQL_DIR = resolve(process.cwd(), '../backend/sql');
const migrations = readdirSync(SQL_DIR).filter((f) => /^\d{3}_.*\.sql$/.test(f)).sort();
const sql = (f) => readFileSync(resolve(SQL_DIR, f), 'utf8');

// As ÚNICAS tabelas que a chave publicável toca. Tudo o mais passa pelo
// FastAPI, que usa a chave secreta e ignora RLS — por isso essas outras
// precisam de RLS ligado e ZERO policy.
const TABELAS_DO_NAVEGADOR = ['profiles', 'sessao_telas', 'graficos_usuario'];

describe('O navegador só toca as tabelas de dono', () => {
  const fontes = [];
  const varrer = (dir) => {
    for (const nome of readdirSync(resolve(process.cwd(), dir), { withFileTypes: true })) {
      const caminho = `${dir}/${nome.name}`;
      if (nome.isDirectory()) varrer(caminho);
      else if (/\.(jsx?|tsx?)$/.test(nome.name) && !caminho.includes('/test/')) fontes.push(caminho);
    }
  };
  varrer('src');

  it('nenhum arquivo do frontend fala com tabela fora da lista', () => {
    const tocadas = new Set();
    for (const f of fontes) {
      for (const m of ler(f).matchAll(/\.(?:from|table)\(\s*["'`]([a-z_0-9]+)["'`]\s*\)/g)) {
        tocadas.add(m[1]);
      }
    }
    // Se esta lista crescer, a matriz de acesso mudou: a tabela nova
    // precisa de policy de dono no banco, ou o acesso tem que passar a
    // ser pelo backend.
    expect([...tocadas].sort()).toEqual([...TABELAS_DO_NAVEGADOR].sort());
  });

  it('alertas e notificações NÃO são tocados pelo navegador', () => {
    // É o que justifica a 034 fechar as cinco policies da 005.
    const todo = fontes.map(ler).join('\n');
    expect(todo).not.toMatch(/\.(?:from|table)\(\s*["'`](alertas|notificacoes_alerta)["'`]/);
  });
});

describe('A whitelist de padrões não pode divergir entre código e banco', () => {
  const ALERTAS_PY = ler('../backend/alertas.py');
  const M034 = sql('034_alertas_fechar_escrita.sql');

  const doPython = () => {
    const bloco = ALERTAS_PY.slice(
      ALERTAS_PY.indexOf('PADROES_VALIDOS = {'),
      ALERTAS_PY.indexOf('}', ALERTAS_PY.indexOf('PADROES_VALIDOS = {')),
    );
    return [...bloco.matchAll(/"([a-z_]+)"/g)].map((m) => m[1]).sort();
  };

  const doSql = () => {
    const bloco = M034.slice(
      M034.indexOf('padroes <@ array['),
      M034.indexOf(']::text[]', M034.indexOf('padroes <@ array[')),
    );
    return [...bloco.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort();
  };

  it('as duas listas são exatamente a mesma', () => {
    // Duas cópias da mesma regra divergem na primeira adição de padrão —
    // e a divergência aparece como alerta que o backend aceita e o banco
    // recusa, ou o contrário.
    expect(doSql()).toEqual(doPython());
  });

  it('tem os 12 padrões que o projeto marca hoje', () => {
    expect(doPython()).toHaveLength(12);
    expect(doPython()).toContain('bandeira_alta');
    expect(doPython()).toContain('canal_baixa');
  });

  it('o teto por usuário é o mesmo nos dois lugares', () => {
    const noPython = ALERTAS_PY.match(/MAX_ALERTAS_POR_USUARIO = (\d+)/)[1];
    const noSql = M034.match(/v_teto\s+constant int := (\d+)/)[1];
    expect(noSql).toBe(noPython);
  });
});

describe('A 034 fecha o que se propôs a fechar', () => {
  const M034 = sql('034_alertas_fechar_escrita.sql');

  it('derruba as cinco policies da 005', () => {
    for (const nome of [
      'usuario ve os proprios alertas',
      'usuario cria os proprios alertas',
      'usuario edita os proprios alertas',
      'usuario apaga os proprios alertas',
      'usuario ve as proprias notificacoes',
      'usuario marca como lida',
    ]) {
      expect(M034, nome).toContain(`drop policy if exists "${nome}"`);
    }
  });

  it('liga RLS nas duas tabelas antes de tirar as policies', () => {
    const ligaAlertas = M034.indexOf('alter table alertas             enable row level security');
    const tiraPolicy = M034.indexOf('drop policy if exists "usuario ve os proprios alertas"');
    expect(ligaAlertas).toBeGreaterThan(-1);
    // Ordem importa: tirar a policy antes de ligar RLS deixaria uma
    // janela com a tabela aberta pra todo mundo.
    expect(ligaAlertas).toBeLessThan(tiraPolicy);
  });

  it('o teto vira atômico com lock POR USUÁRIO, não global', () => {
    expect(M034).toMatch(/pg_advisory_xact_lock\(hashtext\('alertas:' \|\| NEW\.usuario_id::text\)\)/);
    // Lock global faria duas pessoas diferentes esperarem uma pela outra
    // sem razão nenhuma.
    expect(M034).not.toMatch(/pg_advisory_xact_lock\(\s*\d+\s*\)/);
  });

  it('o gatilho é BEFORE INSERT — UPDATE não pode bater no teto', () => {
    // Trocar quais padrões um alerta existente monitora não cria linha.
    expect(M034).toMatch(/before insert on alertas/);
    expect(M034).not.toMatch(/before (insert or )?update on alertas/);
  });

  it('roda em transação, como as outras', () => {
    expect(M034.trimStart().startsWith('--') || M034.includes('begin;')).toBe(true);
    expect(M034).toContain('begin;');
    expect(M034).toContain('commit;');
  });
});

describe('Nenhuma policy nova pode nascer liberando pra todo mundo', () => {
  it('nenhuma migration depois da 004 cria policy `using (true)`', () => {
    // A 001 criou três assim e é justamente o furo que a 033 fecha; a 004
    // existe pra desfazer. Daqui pra frente, nenhuma.
    const depois = migrations.filter((f) => Number(f.slice(0, 3)) > 4);
    for (const f of depois) {
      const corpo = sql(f)
        .split('\n')
        .filter((l) => !l.trimStart().startsWith('--'))
        .join('\n');
      expect(corpo, `${f} cria policy permissiva`)
        .not.toMatch(/create policy[\s\S]{0,200}?(using|with check)\s*\(\s*true\s*\)/i);
    }
  });

  it('toda função SECURITY DEFINER do projeto trava o search_path', () => {
    for (const f of migrations) {
      // Sem tirar os comentários, a varredura casa com a PROSA que fala
      // de search_path (a 033 tem uma consulta que procura exatamente
      // isso) e acusa migration que não declara função nenhuma.
      const corpo = sql(f).split('\n').filter((l) => !l.trimStart().startsWith('--')).join('\n');
      const definers = [...corpo.matchAll(/security definer([^;$]*)/gi)];
      for (const [, resto] of definers) {
        // search_path solto numa função que roda como dono é sequestrável
        // por quem puder criar objeto num schema do caminho.
        expect(resto, `${f}: security definer sem search_path`).toMatch(/set search_path\s*=/i);
      }
    }
  });
});

describe('O script de conferência existe e não altera nada', () => {
  const CONF = readFileSync(resolve(SQL_DIR, 'CONFERIR_PERMISSOES.sql'), 'utf8');

  it('é só leitura: nenhum comando que escreve', () => {
    const corpo = CONF.split('\n').filter((l) => !l.trimStart().startsWith('--')).join('\n');
    expect(corpo).not.toMatch(/\b(alter|drop|create|insert|update|delete|grant|revoke|truncate)\b/i);
  });

  it('cobre as sete perguntas da etapa 1', () => {
    for (const trecho of [
      'rowsecurity = false',            // tabela sem RLS
      "qual::text = 'true'",            // policy permissiva
      'veredito',                       // a matriz
      'p.prosecdef',                    // security definer
      'role_table_grants',              // o que a Data API expõe
      'pg_views',                       // view reabrindo tabela fechada
      'role_routine_grants',            // função chamável por rpc
    ]) {
      expect(CONF, trecho).toContain(trecho);
    }
  });
});

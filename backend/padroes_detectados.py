"""
TRADEZEN — PADRÕES MARCADOS, DE TODOS OS ATIVOS
================================================

Alimenta a faixa "Padrões Detectados" do Dashboard.

TUDO AQUI É DADO REAL. São as marcações feitas à mão no painel de admin —
432 delas no banco hoje. Nenhum número é inventado, e isso importa mais
que o normal: é uma plataforma que mostra preço a trader iniciante, e um
padrão de mentira na home seria indistinguível de um de verdade.

O QUE NÃO EXISTE, E POR ISSO NÃO É DEVOLVIDO
A tela pedia "confiança em %". Não há esse número. O que existe é
`qualidade`, de 0 a 8, que diz quão BEM FEITO está o desenho da marcação —
não quão provável é o padrão dar certo. Chamar isso de confiança seria
transformar uma nota de curadoria numa previsão de mercado. Vai como
`qualidade` e a tela rotula como qualidade.

`resultado` ("sucesso" ou "falha") é o desfecho REAL daquele padrão, e é
a informação mais honesta que temos: diz o que aconteceu depois, não o
que vai acontecer.
"""

from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Header, Query, Request

from planos import plano_do_token, tem_acesso
from rate_limit import limiter
from supabase_client import supabase

router = APIRouter(tags=["padroes-detectados"])

# tabela → (nome que aparece na tela, direção). A direção vem do PADRÃO,
# não de cálculo: bandeira de alta é de alta por definição.
TABELAS = {
    "templates_bandeira_alta":  ("Bandeira de Alta", "alta"),
    "templates_bandeira_baixa": ("Bandeira de Baixa", "baixa"),
    "templates_flamula_alta":   ("Flâmula de Alta", "alta"),
    "templates_flamula_baixa":  ("Flâmula de Baixa", "baixa"),
    "templates_canal_alta":     ("Canal de Alta", "alta"),
    "templates_canal_baixa":    ("Canal de Baixa", "baixa"),
    "templates_topo_duplo":     ("Topo Duplo", "baixa"),
    "templates_oco":            ("Ombro-Cabeça-Ombro", "baixa"),
}

# Colunas LEVES. `candles` e `candles_contexto` ficam de fora de propósito:
# uma linha de bandeira traz 92 candles e 6.709 de contexto, e trazer isso
# de oito tabelas seria megabytes pra desenhar uma faixa de cartões. O
# minigráfico sai de uma segunda consulta, só pros que forem exibidos.
COLUNAS = "id,ticker,timeframe,resultado,qualidade,criado_em"


def _recentes_da_tabela(tabela: str, quantos: int) -> List[Dict[str, Any]]:
    nome, direcao = TABELAS[tabela]
    try:
        resp = (supabase.table(tabela).select(COLUNAS)
                .order("criado_em", desc=True).limit(quantos).execute())
    except Exception as erro:
        # Tabela que ainda não existe no banco é normal (migration não
        # rodada); não pode derrubar a faixa inteira por causa de uma.
        print(f"[padroes] {tabela} indisponível: {str(erro)[:120]}")
        return []
    return [{**linha, "tabela": tabela, "padrao": nome, "direcao": direcao}
            for linha in (resp.data or [])]


def _minigrafico(tabela: str, ids: List[int]) -> Dict[int, List[float]]:
    """Os fechamentos de cada padrão, pro desenho da faixa. Segunda
    consulta, e só pros que vão aparecer."""
    if not ids:
        return {}
    try:
        resp = supabase.table(tabela).select("id,candles").in_("id", ids).execute()
    except Exception:
        return {}
    saida = {}
    for linha in resp.data or []:
        candles = linha.get("candles") or []
        fechamentos = [c.get("fechamento") for c in candles
                       if isinstance(c, dict) and isinstance(c.get("fechamento"), (int, float))]
        if len(fechamentos) >= 2:
            # No máximo 40 pontos: é uma faixa de 120px, mais que isso não
            # acrescenta desenho e só engorda a resposta.
            passo = max(1, len(fechamentos) // 40)
            saida[linha["id"]] = fechamentos[::passo][:40]
    return saida


@router.get("/padroes")
@limiter.limit("30/minute")
def padroes_detectados(
    request: Request,
    limite: int = Query(8, ge=1, le=24),
    authorization: Optional[str] = Header(None),
):
    """Os padrões marcados mais recentes, de todos os ativos.

    SÓ PRA QUEM TEM PLANO. Sem acesso devolve lista vazia e `acesso: false`
    — e não 403, pela mesma razão de /padroes-marcados: erro no console é
    ruído pra quem só não assinou ainda, e o 403 ainda vazaria a
    informação de que existe algo ali. A tela usa o `acesso` pra decidir
    entre mostrar os cartões e mostrar o convite.
    """
    plano = plano_do_token(authorization)
    if not tem_acesso(plano):
        return {"status": "ok", "acesso": False, "plano": plano, "padroes": []}

    # Pega mais de cada tabela do que vai usar, porque o corte final é por
    # data entre todas elas — a mais recente pode estar toda numa só.
    todos: List[Dict[str, Any]] = []
    for tabela in TABELAS:
        todos.extend(_recentes_da_tabela(tabela, limite))

    todos.sort(key=lambda l: l.get("criado_em") or "", reverse=True)
    escolhidos = todos[:limite]

    # Minigráfico dos escolhidos, uma consulta por tabela envolvida.
    por_tabela: Dict[str, List[int]] = {}
    for linha in escolhidos:
        por_tabela.setdefault(linha["tabela"], []).append(linha["id"])
    series: Dict[str, Dict[int, List[float]]] = {
        tabela: _minigrafico(tabela, ids) for tabela, ids in por_tabela.items()
    }

    return {
        "status": "ok",
        "acesso": True,
        "plano": plano,
        "padroes": [{
            "id": f"{l['tabela']}:{l['id']}",
            "ticker": l["ticker"],
            "padrao": l["padrao"],
            "direcao": l["direcao"],
            "timeframe": l.get("timeframe"),
            # 0 a 8 (meia estrela cada), ou None quando ninguém avaliou.
            "qualidade": l.get("qualidade"),
            "resultado": l.get("resultado"),
            "criado_em": l.get("criado_em"),
            "serie": series.get(l["tabela"], {}).get(l["id"], []),
        } for l in escolhidos],
    }

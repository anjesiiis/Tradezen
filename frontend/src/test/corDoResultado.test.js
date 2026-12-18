import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { classeDoResultado, resultadoNormalizado } from "../lib/iconesPadroes.js";
import { classeDaLampada } from "../admin/lampadas.js";

describe("resultadoNormalizado — a coluna é texto livre", () => {
  it("reconhece as variações de sucesso que existem no banco", () => {
    for (const t of ["sucesso", "Sucesso", "SUCESSO",
                     "sucesso no padrao", "Sucesso,porem", "sucesso mas"]) {
      expect(resultadoNormalizado(t)).toBe("sucesso");
    }
  });

  it("o erro de digitação 'sucessso' NÃO é reconhecido — e isso é proposital", () => {
    // O backend também não reconhece (a regra é a mesma: a palavra inteira
    // tem que aparecer). Consertar aqui faria a lâmpada do admin discordar
    // do gráfico do site. O lugar de consertar é a LINHA no banco — está na
    // lista de normalização da coluna `resultado`, ainda pendente.
    expect(resultadoNormalizado("sucessso")).toBeNull();
  });

  it("reconhece as variações de falha", () => {
    for (const t of ["falha", "Falha", "falhou", "FALHA"]) {
      expect(resultadoNormalizado(t)).toBe("falha");
    }
  });

  it("vazio, nulo ou texto fora do padrão não viram desfecho", () => {
    for (const t of [null, undefined, "", "Bandeira", "ambiguo"]) {
      expect(resultadoNormalizado(t)).toBeNull();
    }
  });

  it("concorda com a regra do backend (padroes_marcados.py)", () => {
    const py = fs.readFileSync(
      path.resolve(__dirname, "../../../backend/padroes_marcados.py"), "utf-8");
    const fn = py.match(/def _resultado_normalizado[\s\S]*?\n\n/)[0];
    // Se o backend trocar o critério, este teste quebra e as duas pontas
    // não divergem em silêncio.
    expect(fn).toContain('"sucesso" in t');
    expect(fn).toContain('"falh" in t');
  });
});

describe("classeDoResultado", () => {
  it("devolve a classe do desfecho", () => {
    expect(classeDoResultado("Sucesso")).toBe("res-sucesso");
    expect(classeDoResultado("falhou")).toBe("res-falha");
  });
  it("devolve null sem desfecho — aí quem manda é a direção", () => {
    expect(classeDoResultado(null)).toBeNull();
  });
});

describe("classeDaLampada — cor na tela de marcação", () => {
  it("sucesso pinta de verde, mesmo num padrão de BAIXA", () => {
    expect(classeDaLampada("bandeira_baixa", "sucesso")).toBe("res-sucesso");
  });

  it("falha pinta de vermelho, mesmo num padrão de ALTA", () => {
    expect(classeDaLampada("bandeira_alta", "Falha")).toBe("res-falha");
  });

  it("sem resultado mantém a cor da direção", () => {
    expect(classeDaLampada("bandeira_alta", null)).toBe("cor-alta");
    expect(classeDaLampada("bandeira_baixa", "")).toBe("cor-baixa");
  });

  it("níveis não têm desfecho e seguem neutros", () => {
    expect(classeDaLampada("niveis", null)).toBe("cor-neutro");
  });

  it("preserva a forma: cunha continua pontilhada, OCO invertido espelhado", () => {
    expect(classeDaLampada("cunha_alta", "sucesso")).toBe("res-sucesso cunha");
    expect(classeDaLampada("oco_invertido", "falha")).toBe("res-falha invertido");
  });

  it("nunca deixa duas cores na mesma lâmpada", () => {
    const classes = classeDaLampada("bandeira_baixa", "sucesso").split(" ");
    expect(classes.filter((c) => c.startsWith("cor-") || c.startsWith("res-")).length).toBe(1);
  });
});

describe("o CSS das duas cores", () => {
  const css = fs.readFileSync(path.resolve(__dirname, "../admin/theme.jsx"), "utf-8");

  it("res-sucesso usa o verde do design system", () => {
    expect(css).toMatch(/\.res-sucesso\{[^}]*rgba\(38,166,154/);
  });

  it("res-falha usa o vermelho do design system", () => {
    expect(css).toMatch(/\.res-falha\{[^}]*rgba\(239,83,80/);
  });

  it("é só cor, sem símbolo acrescentado ao ícone", () => {
    const js = fs.readFileSync(path.resolve(__dirname, "../admin/lampadas.js"), "utf-8");
    // A lâmpada de um padrão com desfecho continua sendo o ícone da FORMA.
    expect(js).not.toMatch(/icone:\s*[^\n]*resultado/);
  });
});

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import fs from "node:fs";
import path from "node:path";
import CampoSenha from "../auth/CampoSenha.jsx";

describe("CampoSenha — o olho de mostrar/ocultar", () => {
  it("começa oculto: type=password e o rótulo oferece mostrar", () => {
    const { container } = render(<CampoSenha placeholder="Sua senha" value="" onChange={()=>{}}/>);
    expect(container.querySelector("input").type).toBe("password");
    expect(screen.getByLabelText("Mostrar senha")).toBeTruthy();
  });

  it("clicar alterna para text e de volta", async () => {
    const usuario = userEvent.setup();
    const { container } = render(<CampoSenha value="" onChange={()=>{}}/>);
    await usuario.click(screen.getByLabelText("Mostrar senha"));
    expect(container.querySelector("input").type).toBe("text");
    await usuario.click(screen.getByLabelText("Ocultar senha"));
    expect(container.querySelector("input").type).toBe("password");
  });

  it("o botão é type=button — dentro de um form ele não pode submeter", () => {
    render(<CampoSenha value="" onChange={()=>{}}/>);
    expect(screen.getByLabelText("Mostrar senha").getAttribute("type")).toBe("button");
  });

  it("ganha a classe 'aberto' quando visível, que é o que pinta de azul", async () => {
    const usuario = userEvent.setup();
    render(<CampoSenha value="" onChange={()=>{}}/>);
    const botao = screen.getByLabelText("Mostrar senha");
    expect(botao.className).not.toContain("aberto");
    await usuario.click(botao);
    expect(screen.getByLabelText("Ocultar senha").className).toContain("aberto");
  });

  it("repassa id, aria-describedby e aria-invalid pro input", () => {
    const { container } = render(
      <CampoSenha id="confirmar-senha" value="" onChange={()=>{}}
                  ariaDescribedBy="conferencia-da-senha" ariaInvalid/>
    );
    const input = container.querySelector("input");
    expect(input.id).toBe("confirmar-senha");
    expect(input.getAttribute("aria-describedby")).toBe("conferencia-da-senha");
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });
});

describe("CampoSenha — dois campos são independentes", () => {
  it("abrir a senha não revela a confirmação", async () => {
    const usuario = userEvent.setup();
    const { container } = render(
      <>
        <CampoSenha placeholder="Senha" value="" onChange={()=>{}}/>
        <CampoSenha placeholder="Confirmar" value="" onChange={()=>{}}/>
      </>
    );
    await usuario.click(screen.getAllByLabelText("Mostrar senha")[0]);
    const inputs = container.querySelectorAll("input");
    expect(inputs[0].type).toBe("text");
    expect(inputs[1].type).toBe("password");
  });
});

describe("CampoSenha — o CSS que o sustenta", () => {
  const css = fs.readFileSync(path.resolve(__dirname, "../auth/theme.jsx"), "utf-8");

  it("o invólucro é relative — sem isso o olho se ancora no card inteiro", () => {
    expect(css).toMatch(/\.auth-senha\{[^}]*position:relative/);
  });

  it("o input de senha reserva espaço à direita pro ícone", () => {
    expect(css).toMatch(/\.auth-input-senha\{[^}]*padding-right:44px/);
  });

  it("o olho fica absolute à direita e centrado", () => {
    const regra = css.match(/\.auth-olho\{[^}]*\}/)[0];
    expect(regra).toContain("position:absolute");
    expect(regra).toContain("right:12px");
    expect(regra).toContain("translateY(-50%)");
    expect(regra).toContain("background:transparent");
    expect(regra).toContain("border:none");
  });

  it("aberto usa a cor de destaque do tema, não um azul inventado", () => {
    expect(css).toMatch(/\.auth-olho\.aberto\{[^}]*color:var\(--accent\)/);
  });
});

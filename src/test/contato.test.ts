import { describe, expect, it } from "vitest";
import { CONTATO, LINK_DESENVOLVEDOR, LINK_SUGESTOES, mailto } from "@/lib/contato";

describe("contato do sistema", () => {
  it("usa o e-mail informado pela administradora", () => {
    expect(CONTATO.email).toBe("consultoriaemsaudejn@gmail.com");
  });

  it("abre sugestões e críticas no mesmo e-mail com assunto preenchido", () => {
    expect(LINK_SUGESTOES.startsWith("mailto:consultoriaemsaudejn@gmail.com?subject=")).toBe(true);
    expect(LINK_SUGESTOES).toContain(encodeURIComponent("Sugestões e críticas — NotariSIGTAP-QT"));
  });

  it("abre o contato com o desenvolvedor no mesmo e-mail com assunto preenchido", () => {
    expect(LINK_DESENVOLVEDOR.startsWith("mailto:consultoriaemsaudejn@gmail.com?subject=")).toBe(true);
    expect(LINK_DESENVOLVEDOR).toContain(encodeURIComponent("Contato com o desenvolvedor — NotariSIGTAP-QT"));
  });

  it("monta links de e-mail com assunto e corpo escapados", () => {
    expect(mailto("Assunto & teste", "Corpo com acentuação")).toBe(
      "mailto:consultoriaemsaudejn@gmail.com?subject=Assunto%20%26%20teste&body=Corpo%20com%20acentua%C3%A7%C3%A3o",
    );
  });
});

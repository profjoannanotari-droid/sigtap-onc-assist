import { ASSINATURA } from "@/lib/access";

// Contato único do sistema: sugestões, críticas e contato com o desenvolvedor.
export const CONTATO = {
  email: ASSINATURA.email,
  whatsapp: ASSINATURA.whatsapp,
  whatsappLink: ASSINATURA.whatsappLink,
  desenvolvedor: "FiluszTec — Health Technology",
};

// Monta um link de e-mail com assunto e corpo já preenchidos.
export function mailto(assunto: string, corpo: string, destino: string = CONTATO.email): string {
  return `mailto:${destino}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}

export const LINK_SUGESTOES = mailto(
  "Sugestões e críticas — NotariSIGTAP-QT",
  "Escreva sua sugestão ou crítica abaixo:\n\n",
);

export const LINK_DESENVOLVEDOR = mailto(
  "Contato com o desenvolvedor — NotariSIGTAP-QT",
  "Descreva o assunto do contato:\n\n",
);

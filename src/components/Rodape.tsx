import { Mail, MessageCircle, Wrench } from "lucide-react";
import { CONTATO, LINK_DESENVOLVEDOR, LINK_SUGESTOES } from "@/lib/contato";

// Rodapé fixo do sistema: contato para sugestões, críticas e desenvolvedor.
export function Rodape({ className = "" }: { className?: string }) {
  return (
    <footer className={`border-t border-border bg-card ${className}`}>
      <div className="container mx-auto px-4 py-4 space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs">
          <a
            href={LINK_SUGESTOES}
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            Sugestões e críticas: {CONTATO.email}
          </a>
          <a
            href={LINK_DESENVOLVEDOR}
            className="inline-flex items-center gap-1.5 text-foreground hover:text-primary hover:underline"
          >
            <Wrench className="w-3.5 h-3.5 shrink-0" />
            Fale com o desenvolvedor (mesmo e-mail)
          </a>
          <a
            href={CONTATO.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary hover:underline"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            WhatsApp {CONTATO.whatsapp}
          </a>
        </div>
        <p className="text-center text-[11px] text-muted-foreground">
          NotariSIGTAP-QT · Apoio à decisão clínica em oncologia · Não substitui o julgamento do médico assistente.
        </p>
      </div>
    </footer>
  );
}

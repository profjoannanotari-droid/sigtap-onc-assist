import "@testing-library/jest-dom";
// Tests hydrate the server-only reference explicitly; production starts empty.
import { referencias } from "../../supabase/functions/referencias-sigtap/dados";
import { aplicarReferenciasSigtap, type ReferenciasSigtap } from "@/lib/referenciasSigtap";
beforeEach(() => aplicarReferenciasSigtap(referencias as unknown as ReferenciasSigtap));

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

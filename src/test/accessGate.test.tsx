import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route, Outlet } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const { auth, record, loadBase } = vi.hoisted(() => ({ auth: { user: null as null | { id: string }, loading: false }, record: vi.fn(), loadBase: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth }));
vi.mock("@/lib/utilizacao", () => ({ registrarUso: record }));
vi.mock("@/lib/sincronizacaoSigtap", () => ({ carregarBaseMaisRecente: loadBase }));
vi.mock("@/lib/referenciasSigtap", () => ({ limparReferenciasSigtap: vi.fn(), aplicarReferenciasSigtap: vi.fn() }));
import { AccessGate } from "@/components/AccessGate";
const client = new QueryClient();
function App() { return <QueryClientProvider client={client}><MemoryRouter initialEntries={["/af-onco"]}><Routes><Route path="/auth" element={<p>Entrada</p>} /><Route element={<AccessGate><Outlet /></AccessGate>}><Route path="/af-onco" element={<p>Exigências clínicas</p>} /></Route></Routes></MemoryRouter></QueryClientProvider>; }
describe("Login obrigatório", () => {
  beforeEach(() => { cleanup(); auth.user = null; auth.loading = false; record.mockReset(); record.mockResolvedValue(true); loadBase.mockReset(); loadBase.mockResolvedValue(undefined); });
  it("não exibe AF-Onco para visitante sem conta", async () => { render(<App />); expect(await screen.findByText("Entrada")).toBeVisible(); expect(screen.queryByText("Exigências clínicas")).not.toBeInTheDocument(); expect(record).not.toHaveBeenCalled(); });
  it("aguarda a validação da sessão", () => { auth.loading = true; render(<App />); expect(screen.getByRole("status")).toHaveTextContent("Verificando acesso"); expect(record).not.toHaveBeenCalled(); });
  it("libera a conta e registra apenas um acesso mesmo após renderizar novamente", async () => { auth.user = { id: "conta" }; const { rerender } = render(<App />); expect(await screen.findByText("Exigências clínicas")).toBeVisible(); await waitFor(() => expect(record).toHaveBeenCalledWith("/af-onco", "page")); rerender(<App />); expect(record).toHaveBeenCalledTimes(1); expect(loadBase).toHaveBeenCalledTimes(1); });
  it("não consulta a base antes do login", async () => { render(<App />); await screen.findByText("Entrada"); expect(loadBase).not.toHaveBeenCalled(); });
  it("não libera áreas nem registra uso quando a entrega autenticada falha", async () => { auth.user = { id: "conta" }; loadBase.mockRejectedValue(new Error("Login necessário")); render(<App />); expect(await screen.findByRole("alert")).toBeVisible(); expect(screen.queryByText("Exigências clínicas")).not.toBeInTheDocument(); expect(record).not.toHaveBeenCalled(); });
  it("aguarda a base após o login antes de abrir as áreas", async () => { auth.user = { id: "conta" }; let concluir!: () => void; loadBase.mockReturnValue(new Promise<void>(resolve => { concluir = resolve; })); render(<App />); expect(screen.getByRole("status")).toHaveTextContent("Carregando base SIGTAP"); expect(screen.queryByText("Exigências clínicas")).not.toBeInTheDocument(); expect(record).not.toHaveBeenCalled(); concluir(); expect(await screen.findByText("Exigências clínicas")).toBeVisible(); });
});

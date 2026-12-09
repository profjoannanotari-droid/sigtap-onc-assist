import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route, Outlet } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const { auth, record } = vi.hoisted(() => ({ auth: { user: null as null | { id: string }, loading: false }, record: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth }));
vi.mock("@/lib/utilizacao", () => ({ registrarUso: record }));
import { AccessGate } from "@/components/AccessGate";
const client = new QueryClient();
function App() { return <QueryClientProvider client={client}><MemoryRouter initialEntries={["/af-onco"]}><Routes><Route path="/auth" element={<p>Entrada</p>} /><Route element={<AccessGate><Outlet /></AccessGate>}><Route path="/af-onco" element={<p>Exigências clínicas</p>} /></Route></Routes></MemoryRouter></QueryClientProvider>; }
describe("Login obrigatório", () => {
  beforeEach(() => { cleanup(); auth.user = null; auth.loading = false; record.mockReset(); record.mockResolvedValue(true); });
  it("não exibe AF-Onco para visitante sem conta", async () => { render(<App />); expect(await screen.findByText("Entrada")).toBeVisible(); expect(screen.queryByText("Exigências clínicas")).not.toBeInTheDocument(); expect(record).not.toHaveBeenCalled(); });
  it("aguarda a validação da sessão", () => { auth.loading = true; render(<App />); expect(screen.getByRole("status")).toHaveTextContent("Verificando acesso"); expect(record).not.toHaveBeenCalled(); });
  it("libera a conta e registra apenas um acesso mesmo após renderizar novamente", async () => { auth.user = { id: "conta" }; const { rerender } = render(<App />); expect(screen.getByText("Exigências clínicas")).toBeVisible(); await waitFor(() => expect(record).toHaveBeenCalledWith("/af-onco", "page")); rerender(<App />); expect(record).toHaveBeenCalledTimes(1); });
});

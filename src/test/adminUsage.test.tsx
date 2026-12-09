import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
const { auth, role } = vi.hoisted(() => ({ auth: { user: { id: "conta", email: "conta@example.org" }, loading: false, signOut: vi.fn() }, role: { admin: false } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: role.admin ? { role: "admin" } : null }) }) }) }) }) } }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: {} } }));
import { AdminGate } from "@/components/AdminGate";
describe("Privacidade do painel", () => {
  beforeEach(() => { cleanup(); role.admin = false; });
  it("não mostra identidades ou painel para conta comum", async () => { render(<MemoryRouter><AdminGate><p>Painel privado</p></AdminGate></MemoryRouter>); expect(await screen.findByText("Sua conta não tem permissão de administradora.")).toBeVisible(); expect(screen.queryByText("Painel privado")).not.toBeInTheDocument(); });
  it("libera somente após a confirmação do papel de administradora", async () => { role.admin = true; render(<MemoryRouter><AdminGate><p>Painel privado</p></AdminGate></MemoryRouter>); expect(await screen.findByText("Painel privado")).toBeVisible(); });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
const { signUp, resend } = vi.hoisted(() => ({ signUp: vi.fn(), resend: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signUp, resend } } }));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: {} } }));
import Login from "@/pages/Login";
async function cadastrar() {
 render(<MemoryRouter><Login /></MemoryRouter>);
 fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));
 fireEvent.change(screen.getByLabelText("E-mail", { exact: true }), { target: { value: "medico@example.com" } });
 fireEvent.change(screen.getByLabelText("Senha", { exact: true }), { target: { value: "senha-de-teste" } });
 await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Cadastrar" })); });
}
describe("Cadastro com confirmação mantida", () => {
 beforeEach(() => { cleanup(); vi.clearAllMocks(); signUp.mockResolvedValue({ data: { session: null }, error: null }); resend.mockResolvedValue({ error: null }); });
 it("permite cadastro sem nome e exige confirmação antes de entrar", async () => {
  await cadastrar(); expect(await screen.findByRole("region", { name: "Confirmação de cadastro" })).toBeVisible();
  expect(signUp).toHaveBeenCalledWith(expect.objectContaining({ email: "medico@example.com", options: expect.objectContaining({ data: { display_name: "" }, emailRedirectTo: `${window.location.origin}/auth` }) }));
  expect(screen.queryByRole("button", { name: "Entrar com e-mail" })).not.toBeInTheDocument();
 });
 it("reenvia confirmação para o endereço informado e permite corrigir o e-mail", async () => {
  await cadastrar(); fireEvent.click(await screen.findByRole("button", { name: "Reenviar confirmação" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Se a conta ainda precisar de confirmação");
  expect(resend).toHaveBeenCalledWith({ type: "signup", email: "medico@example.com", options: { emailRedirectTo: `${window.location.origin}/auth` } });
  fireEvent.click(screen.getByRole("button", { name: "Corrigir meu e-mail" }));
  expect(screen.getByLabelText("E-mail", { exact: true })).toHaveValue("medico@example.com"); expect(screen.getByLabelText("Senha", { exact: true })).toHaveValue("");
 });
 it("não mostra confirmação quando o cadastro falha", async () => {
  signUp.mockResolvedValue({ error: new Error("falha") }); await cadastrar(); expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.queryByRole("region", { name: "Confirmação de cadastro" })).not.toBeInTheDocument();
 });
});

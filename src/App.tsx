import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, Outlet } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index.tsx";
import Admin from "./pages/Admin.tsx";
import NotFound from "./pages/NotFound.tsx";
import PesquisarCid from "./pages/PesquisarCid.tsx";
import Estadiamento from "./pages/Estadiamento.tsx";
import AuditoriaCompatibilidades from "./pages/AuditoriaCompatibilidades.tsx";
import Precisao from "./pages/Precisao.tsx";
import Esquemas from "./pages/Esquemas.tsx";
import AnaliseProcedimentos from "./pages/AnaliseProcedimentos.tsx";
import ComparativoCompetencias from "./pages/ComparativoCompetencias.tsx";
import Compatibilidade from "./pages/Compatibilidade.tsx";


import { AccessGate } from "@/components/AccessGate";
import Atualizacoes from "./pages/Atualizacoes";
import AssistenteRelatorio from "./pages/AssistenteRelatorio";
import AfOnco from "./pages/AfOnco";
import { AdminGate } from "@/components/AdminGate";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Utilizacao from "./pages/Utilizacao";
import { Rodape } from "@/components/Rodape";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
            <Routes>
              <Route path="/auth" element={<Login />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route element={<AccessGate><div className="flex min-h-screen flex-col"><Outlet /><Rodape className="mt-auto" /></div></AccessGate>}>
              <Route path="/" element={<Index />} />
              <Route path="/index" element={<Navigate to="/" replace />} />
              <Route path="/expired" element={<Navigate to="/" replace />} />
              <Route path="/bloqueado" element={<Navigate to="/" replace />} />
              <Route path="/admin" element={<AdminGate><Admin /></AdminGate>} />
              <Route path="/utilizacao" element={<AdminGate><Utilizacao /></AdminGate>} />
              <Route path="/cid" element={<PesquisarCid />} />
              <Route path="/estadiamento" element={<Estadiamento />} />
              <Route path="/auditoria" element={<AdminGate><AuditoriaCompatibilidades /></AdminGate>} />
              <Route path="/precisao" element={<Precisao />} />
              <Route path="/esquemas" element={<Esquemas />} />
              <Route path="/af-onco" element={<AfOnco />} />
              <Route path="/analise" element={<AdminGate><AnaliseProcedimentos /></AdminGate>} />
              <Route path="/comparativo" element={<AdminGate><ComparativoCompetencias /></AdminGate>} />
              <Route path="/atualizacoes" element={<AdminGate><Atualizacoes /></AdminGate>} />
              <Route path="/assistente" element={<AdminGate><AssistenteRelatorio /></AdminGate>} />
              <Route path="/compatibilidade" element={<Compatibilidade />} />

              <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

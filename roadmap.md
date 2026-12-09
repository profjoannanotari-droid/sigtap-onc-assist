# Leitura autenticada SIGTAP
- [x] Restringir leitura da base armazenada a contas autenticadas
- [x] Carregar a competência após o login e antes de abrir as áreas
- [x] Validar leitura sem login, leitura autenticada e testes de acesso

# Login e utilização
- [x] Exigir login individual com cadastro e recuperação de senha
- [x] Registrar áreas e PDFs sem pesquisas ou dados de pacientes
- [x] Disponibilizar painel mensal restrito à administradora
- [x] Validar acesso, contagens, privacidade e interface

# Contato
- [x] Exibir e-mail consultoriaemsaudejn@gmail.com para sugestões e críticas em todas as telas
- [x] Oferecer contato com o desenvolvedor pelo mesmo e-mail, com assunto preenchido
- [x] Incluir o contato na tela de entrada e no rodapé dos PDFs
- [x] Validar links e texto do contato

# Compatibilidade

- [x] Auditar todos os procedimentos da competência vigente
- [x] Incluir relações nas quais o procedimento aparece somente como vinculado
- [x] Mostrar procedimentos sem vínculo em nenhuma posição
- [x] Consolidar tela e PDF em uma tabela única
- [x] Incluir subgrupo 0605 com descrições, valores, CIDs, CBOs e compatibilidades oficiais
- [x] Atualizar automaticamente procedimentos e compatibilidades dos subgrupos 0304 e 0605
- [x] Corrigir margens e comportamento em telas estreitas
- [x] Validar contagens, códigos solicitados e relatório
- [x] Sincronização automática SIGTAP via DATASUS (função diária em sa-east-1) com crítica de falha — importação 11/2026 validada

# AF-Onco
- [x] Gerar e validar PDF completo por medicamento e indicação, com informações clínicas e códigos de QT compatíveis
- [x] Incluir todos os procedimentos 0304 compatíveis com 0605, filtros e acesso às fichas completas
- [x] Criar aba pública com os 11 procedimentos 0605 e exigências por indicação, fundamentadas nos PCDTs oficiais vigentes
- [x] Adicionar seleção de indicação/intenção, check-list interativo e PDF no layout padrão, com fontes e data de revisão
- [x] Validar cobertura dos medicamentos, regras e fluxo completo de geração do check-list

# Alerta selecionado: referência SIGTAP protegida
- [x] Retirar procedimentos, compatibilidades e descrições CID da cópia pública
- [x] Entregar referência preservada somente após validar a conta no serviço
- [x] Impedir abertura das áreas se a entrega autenticada falhar
- [x] Validar serviço sem login e com login, testes e atualização do alerta

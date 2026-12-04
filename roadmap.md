## Correção econômica checkout — 04/12/2026
- [ ] Corrigir retorno cancelado, recuperação por referência, resumo com cupom persistido e retomada de modalidade divergente
- [ ] Validar entrada de cobrança, edição aberta e comprovante obrigatório sem alterar preços ou dados
- [ ] Executar mocks financeiros e jornada na prévia; reportar limites de concorrência e implantação sem publicar

## Teste isolado R$1 — segunda conta — 16/11/2026
- [x] Whitelist exata das duas contas confirmadas; 8 testes R$1 e 11 regressões de pagamento passaram; anônimo recebe 401
- [x] Tela, troca de conta e erros de rede atualizados; rota direta e build verificados; funções test-r1-checkout/mp-webhook implantadas
- [ ] Publicar frontend após revisão; conta joao.ladob@hotmail.com: ver status de confirmação

## Revisão final pré-publicação — 16/11/2026
- [x] Atualizar metadados para inscrições abertas, dois retornos para #inscricao e somente assunto do e-mail inicial
- [x] Âncora #inscricao visível a 80px em 390/1280, metadados corretos, zero erros JS/overflow; admin usa proxy; diff contra 6ba3e609 restrito a metadados, redirects, assunto e roadmap; 11 regressões, lint da função e compilação passaram
- [ ] Confirmação real por e-mail/Google não exercitada: rodada sem envio real; frontend aguarda revisão/publicação

## Auditoria checkout/e-mails III — 16/11/2026
- [x] Separar confirmação inicial/pagamento, envio exclusivo interno com trava e reprocessamento
- [x] Proteger reconciliação III, eliminar aprovação simulada e validar integridade Mercado Pago
- [x] Migrações 0013/0014 aplicadas; funções implantadas; 11 mocks + 7 regressões passaram; métodos HTTP e rotas conferidos; duas inscrições pendentes preservadas, zero tentativas de envio
- [ ] Entrega real/domínio e Sandbox: não comprovados; sem envio real autorizado nem credenciais Sandbox confirmadas
- [ ] Concorrência PostgreSQL ponta a ponta: teste isolado passou, não exercitado com registros de produção
- [ ] Publicar ajuste mínimo do chamador admin após revisão: sender interno já protegido, frontend não publicado

## Ajuste mínimo de convites — prioridade atual
- [x] Remover gate GET domains; separar Auth e Resend e preservar privilégio mínimo
- [x] Corrigir retorno do convite, limpar capability e impedir telemetria/referrer
- [x] 27 testes handler/adapters aprovados, função implantada, HTTP OPTIONS 200/visitante 401, página 390/1280 sem erro/telemetria; frontend não publicado
- [ ] Políticas aguardam nome legal, CNPJ, retenção e canal informados pelo proprietário

## Convites seguros — rodada atual
- [x] Auditar RLS/grants reais; domínio de retorno permitido; Resend retorna 401 restricted_api_key na consulta de domínios
- [x] Implementar convites privados, aceitação e proteção serializada do último administrador; migrations 0003/0004/0005/0006 aplicadas; grants públicos removidos explicitamente
- [x] Integrar Configurações e página de aceitação; função admin-invitations implantada
- [x] Testar sem envio real: 14 testes Deno + 11 Bun aprovados; HTTP visitante 401 e usuário comum real 403; OPTIONS implantado 200 com CORS; mobile sem overflow e compilação automática OK
- [x] Remover bloqueio artificial de leitura de domínio; credencial sending-only usada apenas no POST emails; aceite real do provedor ainda não exercitado, nenhum destinatário informado
- [ ] Validar aceitação/autenticação de conta nova e listagem com sessão admin real: sessão --self pertence a usuário comum; nenhum convite real enviado
- [ ] Executar teste transacional/concorrência PostgreSQL: conexão sandbox_exec não possui acesso a auth nem à função privilegiada; modelo isolado passou, transação foi abortada/revertida

# Roadmap — Pré-lançamento e Pré-inscritos

## Configurações administrativas
- [x] Substituir e-mail fixo por campo editável vazio; nenhum convite ou atribuição nesta rodada
- [x] Implementar gestão com autorização atual no servidor, auditoria e proteção do último admin; envio condicionado ao provedor verificado
- [x] Confirmar RLS e privilégios reais: dois administradores preservados; mutação direta de roles e execução pública da função bloqueadas
- [x] Adicionar Configurações protegida e reutilizar alteração de senha
- [x] Validar redirecionamento e recarga de visitante em 390px/1280px, quatro testes de autorização e compilação automática
- [ ] Validar Configurações com sessão administrativa: usuário comum real negado; sessão administrativa não disponível nesta rodada

- [x] Adaptar a página inicial ao pré-lançamento
- [x] Reutilizar os formulários existentes sem alterar integrações
- [x] Preparar vídeo, galeria, piano e contagem regressiva configuráveis
- [x] Atualizar SEO sem data, local ou oferta fictícios
- [ ] Preparar capa provisória em 16:9 sem cortes e atualizar data/CTA/menu público
- [ ] Padronizar a nomenclatura de pré-inscrição preservando o formulário existente
- [ ] Criar e integrar a tela protegida `/admin/pre-inscritos`
- [ ] Validar desktop, mobile, formulário, filtros, CSV e autorização
- [ ] Registrar pendências reais sem publicar

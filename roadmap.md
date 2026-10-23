## Convites seguros — rodada atual
- [ ] Auditar permissões e configuração de envio
- [ ] Implementar convites privados, aceitação e proteção do último administrador
- [ ] Integrar Configurações e página de aceitação
- [ ] Testar sem envio real nem promoção persistente; registrar bloqueios

# Roadmap — Pré-lançamento e Pré-inscritos

## Configurações administrativas
- [x] Preparar e-mail indicado em Configurações sem convite ou atribuição e explicar os passos de desbloqueio seguro
- [ ] Habilitar gestão por gestor existente: consulta e emissão de sessão indisponíveis; autorização, auditoria e proteção do último admin ainda não verificadas
- [ ] Confirmar RLS, privilégios reais e autoridade responsável: bloqueado pela indisponibilidade da conexão de consulta, após duas tentativas
- [x] Adicionar Configurações protegida e reutilizar alteração de senha
- [x] Validar redirecionamento e recarga de visitante em 390px/1280px, quatro testes de autorização e compilação automática
- [ ] Validar Configurações com sessão administrativa e usuário comum reais: emissão da sessão bloqueada pela mesma indisponibilidade; teste visual isolado não concluído

- [x] Adaptar a página inicial ao pré-lançamento
- [x] Reutilizar os formulários existentes sem alterar integrações
- [x] Preparar vídeo, galeria, piano e contagem regressiva configuráveis
- [x] Atualizar SEO sem data, local ou oferta fictícios
- [ ] Preparar capa provisória em 16:9 sem cortes e atualizar data/CTA/menu público
- [ ] Padronizar a nomenclatura de pré-inscrição preservando o formulário existente
- [ ] Criar e integrar a tela protegida `/admin/pre-inscritos`
- [ ] Validar desktop, mobile, formulário, filtros, CSV e autorização
- [ ] Registrar pendências reais sem publicar

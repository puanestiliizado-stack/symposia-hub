# Atualização do pré-lançamento e Pré-inscritos

## Página pública
- Ajustar o topo para exibir a capa horizontal inteira, sem texto ou botões sobre a arte, mantendo o arquivo atual como provisório.
- Inserir abaixo da capa o nome, a data oficial “20 de junho de 2027 • Teresina – PI”, o CTA para a pré-inscrição e, em seguida, a contagem regressiva configurável.
- Padronizar menu, textos de pré-inscrição e FAQ conforme solicitado, preservando todas as seções e o formulário conectado à tabela existente.

## Painel administrativo
- Criar a página protegida `/admin/pre-inscritos`, separada de Leads e Inscritos.
- Exibir indicadores, busca, filtro por canal, atualização e exportação CSV com BOM UTF-8.
- Adicionar “Pré-inscritos” ao menu lateral existente, funcionando também no celular.

## Validação
- Verificar compilação, capa, CTA, data, formulário, página administrativa, busca, filtros, CSV e menus em telas desktop e mobile.
- Não alterar banco, políticas, autenticação, pagamentos, certificados, checkout, cupons ou registros existentes.

## Detalhes técnicos
- Reutilizar `public.prelaunch_interessados`, a autenticação administrativa e as políticas existentes.
- Manter a capa substituível em uma configuração central; usar `object-contain` e proporção 16:9.
- Definir a contagem para 20/06/2027 no fuso de Fortaleza, sem inventar horário público.

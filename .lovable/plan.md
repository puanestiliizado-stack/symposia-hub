# Pré-lançamento do III Simpósio

## Objetivo
Transformar somente a página inicial em uma experiência de pré-lançamento do **III Simpósio Piauiense de TEA e TDAH**, sem publicar e sem alterar ou apagar inscrições, pagamentos, certificados, autenticação, rotas e dados históricos.

## Página pública
- Recriar a página inicial com a estrutura e os textos fornecidos: cabeçalho, apresentação, propósito, públicos, temas em construção, registros anteriores, sugestões, lista de interessados, compromisso social, parcerias, dúvidas e rodapé.
- Manter o status **“Inscrições em breve”** em toda a experiência, sem preços, vendas, reservas, descontos, contagem regressiva, data, local, palestrantes ou métricas não confirmadas.
- Reutilizar o símbolo visual oficial e a marca da Lado B já disponíveis. Usar registros reais existentes e extrair imagens leves do aftermovie oficial somente após inspeção visual; cada foto será identificada como registro de edição anterior.
- Usar azul institucional, fundos claros e acentos compatíveis com a marca, com contraste, foco visível, navegação por teclado e prioridade para celular.
- Não ativar áudio: não há gravação autorizada identificada. Deixar apenas a estrutura configurável desabilitada no código.

## Captação segura
- Criar estruturas novas e independentes no banco para **interessados** e **sugestões**, sem reutilizar ou misturar os registros históricos de leads e inscritos.
- Gravar canal, consentimento, data, versão do texto, cidade/UF, origem UTM e status de comunicação.
- Gravar sugestões privadas com categoria e status: nova, em análise, considerada ou arquivada.
- Aplicar limites de tamanho, normalização, regras de consistência, prevenção de duplicidade e acesso restrito à organização.
- Receber os formulários por funções protegidas com validação no servidor, limite de tentativas e campo-armadilha antispam. O sucesso só aparecerá após confirmação real do banco.
- Preservar o conteúdo digitado em erros e não simular envio de WhatsApp ou e-mail.

## Painel administrativo
- Acrescentar duas áreas ao painel existente: **Interessados** e **Sugestões**.
- Permitir busca, filtros, exportação CSV segura e exclusão com confirmação.
- Permitir cancelamento de comunicações e mudança do status das sugestões.
- Reutilizar a autenticação administrativa atual e reforçar o controle no banco; visitantes não poderão consultar os dados.

## Mensuração e privacidade
- Registrar somente os eventos solicitados: CTA principal, início do cadastro, cadastro salvo, sugestão salva, suporte e parceria.
- Contar conversões apenas depois do salvamento confirmado e evitar eventos duplicados.
- Nunca enviar nomes, contatos, cidades ou textos das sugestões para análise de tráfego.
- Capturar UTMs silenciosamente e armazená-las junto ao registro.
- Atualizar título e descrição social/SEO e remover dados estruturados antigos de data, local e oferta.

## Validação
- Verificar compilação e erros de execução.
- Testar os dois formulários contra o banco real, inclusive validação, duplicidade e preservação após erro.
- Testar acesso administrativo autorizado e bloqueio de visitante.
- Revisar visual e interações em celular e computador, incluindo menu, foco, formulários, mensagens e botão fixo.
- Não publicar. Ao final, listar somente pendências reais, incluindo a ausência de gravação de piano autorizada e os dados administrativos de privacidade ainda não fornecidos.

## Detalhes técnicos
- Novas tabelas com permissões explícitas, RLS e políticas administrativas; sem leitura pública.
- Novas funções de captação com validação Zod e proteção antispam sem CAPTCHA.
- Conteúdo editável centralizado para status, contatos, temas e dados futuros do evento.
- A futura troca para “Inscrições abertas” ficará preparada por configuração, porém desativada.

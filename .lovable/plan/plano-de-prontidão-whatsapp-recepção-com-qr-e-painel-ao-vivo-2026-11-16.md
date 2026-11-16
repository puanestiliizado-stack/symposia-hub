# Plano de prontidão: WhatsApp, recepção com QR e painel ao vivo (III Simpósio)

Auditoria feita somente em leitura. Nenhum código, dado ou mensagem foi alterado.

## O que já existe (conferido)
- Entrada no painel: login com conta da plataforma e checagem de papel "admin" no servidor (`has_role`). Hoje existem 3 administradores. Os convites de novos administradores já são seguros, com histórico registrado.
- Pagamento pelo Mercado Pago: webhook, verificação e conferência de valor e referência ficam no servidor; a aprovação simulada está desligada. Há 108 inscrições aprovadas.
- E-mails pelo Resend, com controles separados para o e-mail de inscrição e o de pagamento e proteção contra envio em dobro.
- Presença: cada inscrição já tem o campo `presente` (hoje 0 presenças) e um código pessoal (`access_token`), que já é usado na validação pública do certificado.
- Ainda não existe: papel de recepção, leitor de QR, registro de check-in com horário e autor, painel ao vivo ou WhatsApp conectado.
- Dados de demonstração: a busca por "teste", "demo" e "example" não achou nenhuma inscrição. Não há nada óbvio para apagar.

## Plano (por etapas, cada uma com sua aprovação)
1. **Inventário antes de qualquer remoção.** Gerar uma lista dos possíveis registros de demonstração (por e-mail, valor zero sem cortesia ou ausência de pagamento verificado) e exportar uma cópia de segurança em planilha. Nenhuma exclusão acontece sem sua confirmação de cada linha.
2. **Papel "recepção".** Criar um novo papel, separado de "admin". As duas contas de recepção recebem o papel pelo mesmo fluxo de convite que já existe, com aceite feito pelo próprio dono do e-mail. A recepção só consegue fazer check-in e ver nome e tipo de ingresso.
3. **Check-in seguro.**
   - Nova tabela `checkins`, com no máximo um check-in por inscrição e por edição.
   - Uma função no servidor valida o código lido, confere se o pagamento foi aprovado e se a inscrição é da III edição, e registra o check-in de forma atômica.
   - A resposta é "liberado", "já entrou às HH:MM" ou "não autorizado", sem mostrar CPF, e-mail ou WhatsApp.
4. **Tela /recepcao.** Leitor de QR pela câmera do celular e busca manual por nome como alternativa. Feita para funcionar bem no celular.
5. **QR individual.** O QR leva o código pessoal da inscrição e entra no e-mail de pagamento aprovado e na Minha Área. Ele só é enviado depois da sua aprovação.
6. **Painel ao vivo exclusivo.**
   - Endereço /admin/checkin-ao-vivo, liberado apenas para irannunes98@gmail.com. A conferência é feita no servidor pelo ID da conta e pelo papel, não só pelo e-mail.
   - Mostra contagens (presentes, faltantes, por tipo de ingresso) e os últimos nomes que entraram.
   - Atualização ao vivo por um aviso privado, sem abrir as tabelas, ou com atualização automática a cada 10 segundos.
7. **WhatsApp Business (+55 86 99504-0587).**
   - Quem conecta é o proprietário, pelo login da Meta. Depois disso, criamos modelos de mensagem e aguardamos a aprovação da Meta (até 48 horas).
   - Nenhum envio acontece sem sua ordem. Este projeto envia mensagens, mas não consegue receber respostas.

## Identidade unificada
- Uma única conta de login por pessoa, a deste projeto.
- Os papéis (admin, recepção) ficam numa tabela protegida, nunca em dados que a própria pessoa pode editar.
- O portal app.simposio-piteaetdah.com.br usa outro sistema e continua em demonstração. Não será indicado nem enviado aos participantes. Juntar os dois sistemas é uma etapa futura e precisa de um plano à parte.

## Riscos
- Exclusão de compradores reais: evitada com inventário, cópia de segurança e confirmação linha por linha.
- QR copiado ou compartilhado: o código só vale uma vez, e o segundo uso aparece como "já entrou".
- Internet fraca no local: a busca manual serve de reserva. Vale fazer um teste no local antes do evento.
- Atualização ao vivo exposta: não abrir as tabelas, usar só o aviso privado.
- WhatsApp: depende da aprovação da Meta e pode limitar o número de mensagens nos primeiros dias.

## Testes
- Teste para cada regra: inscrição não paga é recusada, segundo check-in vira "já entrou", inscrição de outra edição é recusada, recepção não abre o painel de administração, só o dono abre o painel ao vivo.
- Teste no celular com uma inscrição de teste criada e apagada no mesmo teste, sem cobrança e sem e-mail real.

## Decisões pendentes
- Quais são os e-mails das duas contas de recepção.
- Painel ao vivo com aviso instantâneo ou com atualização a cada 10 segundos.

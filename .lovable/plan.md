

## Plano: Atualizar remetente dos e-mails para domínio verificado

### O que será feito

Atualizar o endereço de remetente em duas edge functions que enviam e-mails via Resend, trocando o endereço temporário `onboarding@resend.dev` pelo domínio verificado `contato@simposio-piteaetdah.com.br`.

### Alterações

**1. `supabase/functions/send-confirmation-email/index.ts`**
- Linha ~148: trocar `"II Simpósio TEA & TDAH <onboarding@resend.dev>"` por `"II Simpósio TEA & TDAH <contato@simposio-piteaetdah.com.br>"`
- Remover comentário sobre domínio temporário

Nenhuma outra alteração necessária — a função `resend-emails-batch` já chama `send-confirmation-email` internamente, então herda o remetente automaticamente.


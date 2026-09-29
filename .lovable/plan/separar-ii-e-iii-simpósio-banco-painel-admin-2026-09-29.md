# Separar II e III Simpósio (banco + painel admin)

## Diagnóstico atual (dados reais)
| Tabela | Registros | Período | Classificação proposta |
|---|---|---|---|
| inscritos | 168 | 21/02 a 24/05/2026 | II Simpósio |
| leads | 144 | 21/02 a 24/05/2026 | II Simpósio |
| pagamentos | 94 | 21/02 a 01/06/2026 | II (herdam do inscrito) |
| certificados_emitidos | 120 | ligados a inscritos | II (herdam do inscrito) |
| prelaunch_interessados | 12 | 28 a 29/09/2026 | III Simpósio |
| prelaunch_sugestoes | 4 | 28 a 29/09/2026 | III Simpósio |

Critério seguro, sem suposição: todas as inscrições, leads, pagamentos e certificados existentes são do fluxo da II edição, e todos os pré-inscritos e sugestões vieram só do formulário de pré-lançamento da III. Nenhum registro fica sem classificação.

## Banco (uma migração, só adições, nada é apagado)
1. Nova tabela `event_editions` (id, nome, slug, edicao, ano, status, created_at) com 2 registros:
   - `ii-simposio`: "II Simpósio Piauiense de TEA e TDAH", 2026, status `encerrado`
   - `iii-simposio`: "III Simpósio Piauiense de TEA e TDAH", 2027, status `ativo`
   - RLS: só administradores leem ou alteram. Sem leitura pública.
2. Coluna `edition_id` (chave estrangeira para `event_editions`) em `inscritos`, `leads`, `prelaunch_interessados` e `prelaunch_sugestoes`, preenchida com a classificação acima.
3. Valor padrão da coluna:
   - inscritos/leads: II (o checkout antigo continua funcionando igual)
   - pré-inscrições/sugestões: III (o formulário do site grava III automaticamente, sem mudar a função)
4. Pagamentos e certificados não ganham coluna nova: a edição vem do inscrito, o que evita dado duplicado ou divergente.
5. As regras de acesso atuais continuam: visitantes só enviam formulários pelas funções, sem leitura pública de listas.

## Painel admin
Menu reorganizado em grupos:
```text
Dashboard geral
III Simpósio (Ativa)
  Dashboard · Pré-inscritos · Inscritos · Relatórios
II Simpósio (Histórico / Encerrada)
  Inscritos · Leads · Pagamentos · Certificados · Cupons · Oferta-relâmpago · Relatórios
```
- Novas rotas: `/admin/iii`, `/admin/iii/pre-inscritos`, `/admin/iii/inscritos` (lista vazia com mensagem explicativa), `/admin/iii/relatorios`, `/admin/ii/relatorios`.
- As rotas antigas (`/admin/inscritos` etc.) continuam valendo e passam a mostrar só a II. `/admin/pre-inscritos` redireciona para a III.
- Os contadores filtram por edição. Nenhum soma II com III.
- Relatórios: totais por edição (e por canal e cidade na III; por status de pagamento na II) com exportação CSV.

## Não alterar
Site público, capa, textos, checkout, pagamentos, certificados, cupons e autenticação continuam iguais. Só entra o filtro de edição nas telas do painel.

## Verificação
Conferir as contagens depois da migração (168/144 na II, 12/4 na III, total preservado), o painel de pré-inscritos e o de inscritos antigos, o build e o bloqueio para quem não é administrador.

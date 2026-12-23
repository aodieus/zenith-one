# Zenith One — v1.4.91 (uma só versão, tudo junto)

Pedido do utilizador (12/12/2026). Entregar TUDO numa única versão, testada a fundo (app + web, com os dados dele).

## Rotina
- [ ] Tirar o cartão «🧹 X tarefas repetidas» e o «Tarefas repetidas · N» da Rotina. Deixar só o bloco «O meu dia».
- [ ] Repetidos resolvidos sozinhos, sem aviso: tarefas do dia com código fixo (rotina+data) igual em todos os aparelhos; juntar em silêncio os que já existem.

## Sincronização
- [ ] Web sincroniza sozinha ao abrir e ao voltar ao separador (sem ter de carregar em «Sincronizar agora»).
- [ ] Sincronizar em segundo plano: nunca bloquear a app («A sincronizar…» parado muitos segundos).
- [ ] Remoções vindas da sincronização NÃO mostram «Apagado. Está na Lixeira · Desfazer» (aviso que aparece a toda a hora).
- [ ] Decisões (ex.: Natal) chegam ao outro aparelho antes de perguntar.

## Velocidade
- [ ] App muito lenta: medir arranque e mudança de página (telemóvel lento simulado), cortar o que pesa (vigias na página inteira, camadas repetidas). Mostrar números antes/depois.
- [ ] Guardar dados no armazenamento grande (IndexedDB) — acabar com «armazenamento cheio».

## Bloqueio
- [ ] Bloqueio ao voltar de outra app dispara antes do tempo definido nas Definições. Respeitar exatamente o valor escolhido nas Definições (não um valor fixo).
- [ ] Problema ao voltar entre apps (investigar no vídeo de 12/12 01:21).

## Natal / épocas
- [ ] Natal ligado = decoração visível e bonita (não amadora). Esboço primeiro → aprovação → código.

## Início
- [ ] Início em dashboard (telemóvel e web). Esboço primeiro.
- [ ] «Primeiros passos» só para quem começa.

## Análise
- [ ] «Os teus relatórios»: botões Ver/⚙/PDF alinhados em todas as linhas.
- [ ] Painel do CEO: runway (0 dias) e taxa de poupança (−3141 %) com contas certas.

## Outros
- [ ] Rodapé da web: não dizer «só neste navegador» com sincronização ligada.
- [ ] Definições: dois 🎨 lado a lado; «Épocas e datas … · 2» confuso; «Cor da app» sem resumo.
- [ ] Datas: português = dd/mm/aaaa; inglês = formato inglês (confirmado pelo utilizador).
- [ ] Perguntar: esconder «O meu sistema» / «Os meus princípios» a novos utilizadores?

## Ordem aprovada pelo utilizador
Fase A (estabilidade) → Fase B (design com esboço aprovado: Início dashboard, Natal/épocas, Definições e relatórios) → Fase C (Rotina «O meu dia» afinada). Tudo entregue numa única versão.

## Revisão de duplicados (12/12) — propostas, nada removido sem aval
1. Prioridades: Início «As três prioridades» + Foco «Três prioridades fundamentais» + Matriz «Fazer agora» → um só sítio (Matriz) com resumo no Início.
2. Dia: Início «Hoje (automático)», «O teu dia», «Agora», «A seguir» + Rotina «O meu dia» + Agenda + Calendário → Rotina «O meu dia» é o dia; Início mostra só 1 resumo; Agenda e Calendário juntos.
3. Revisões: Evolução «Revisão Stop/Start/Continue» + Revisão «Revisão e relatório» + Semana «Revisão semanal guiada» + Histórico «Fechos de mês» → uma página «Revisões» (semana / mês).
4. Hábitos/energia/humor: Hábitos + Energia «Registo diário de energia» + Equilíbrio «Check-in diário» + humor/energia no cartão Olá → um só check-in (o do Olá).
5. Valores: Valores «Os meus valores/Não-negociáveis» + Início «Os meus princípios» + «O meu sistema» + Perfil «3 palavras e o teu porquê» → uma página «Eu» com tudo.
6. Previsões de saldo: Outlook (3 cartões) + Planear «Ritmo do mês» + Contas «hoje · fim do mês» + Relatórios «previsão» → um só «Previsão».
7. Subscrições/fixos: Início «Subscrições 30 dias» + Orçamentos «Subscrições e recorrentes» + Planear «Pagamentos repetidos?» + «Subscrições e fixos · por ano» + Planear «Calendário de pagamentos» → uma página «Fixos e subscrições».
8. Gastos frequentes: Orçamentos (3 cartões: Gastos frequentes, Níveis, Compras habituais) + Definições «Gastos frequentes» → um só.
9. Análise de gastos: Estatísticas «Diagnóstico financeiro» + Spending (8 cartões) + Relatórios Painel do CEO + Mensal → Relatórios como centro; Spending vira secções do Mensal.
10. Dívidas: Empréstimos «Estratégia» + «Simular pagamento extra» + Crédito «Próximas prestações» + Planear «Simulador de crédito» → um só «Dívidas».
11. Calendário .ics aparece em Agenda e em Dados → só em Agenda.
12. Definições: «Avisos no telemóvel» + «Sino» + «Avisos e módulos»; «Aparência e idioma» + «Cor da app»; «Juntar repetidos» (a remover); «Opções antigas (escondidas)» → apagar o antigo, juntar avisos num só e aparência num só.
13. Metas: Perfil «Metas (4)» + Orçamentos «Metas de poupança» + Planear «Metas: quando chegas lá» + Evolução «Objetivos» → uma página «Metas».
14. Patrimônio: Networth + Relatórios «Património» + Saldo por conta → um só.
15. Rotina: «Rotina e tarefas» (lista) + «Adicionar tarefa» + «Tarefas repetidas» → só «O meu dia» (decidido).

## Urgente (12/12 01:39) — sincronização
- [ ] «Não consegui sincronizar: GitHub 422» e a app trava. Ficheiro sync/zenith.json.enc > 1 MB: cada sincronização cifra/decifra tudo no ecrã principal (trava) e o envio é recusado (422). Corrigir: enviar só se mudou, cifrar fora do ecrã principal (Worker), ficheiro mais pequeno (sem fotos/base64 grandes), obter sha certo para ficheiros > 1 MB e tentar de novo em conflito.
- O utilizador ficou na 1.4.88 com a sincronização desligada até à 1.4.91.

## 12/12 02:00 — estado
- O utilizador instalou a 1.4.91b (só no AppMint; repositório/web continuam na 1.4.90): guardar voltou a funcionar. Causa: savGoals com histórico repetido (32 MB) por causa da sincronização.
- Corrigir na origem: o merge da sincronização não pode duplicar o histórico das metas (KEYF «name+history»).
- Publicar a 1.4.91b no repositório (envio bloqueado pela verificação de segurança; o utilizador tem de pedir).
- [ ] Definições: a ordem dos quadrados muda de cada vez (ex.: «Sincronizar entre aparelhos» às vezes 1.º, 3.º ou último). Ordem fixa.
- [ ] «Criar cópia agora»: a lista demora a aparecer.

## 12/12 20:05 — decisões novas do utilizador
- A versão web só funciona com a APP instalada. Definições de backup e afins vêm sempre da APP. A web NÃO cria backups.
- Depois da 1.4.92: análise financeira dentro da app (como a que faz com o Claude ao enviar o backup). Esboço + perguntas antes de construir.

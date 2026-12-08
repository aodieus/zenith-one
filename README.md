# Zenith One — dados públicos

Um robô gratuito (GitHub Actions) corre todos os dias e grava `dados/hoje.json` com dados **públicos**:
combustíveis no concelho de Setúbal (DGEG) e previsão da próxima semana, mercados, câmbios e Euribor (BCE),
inflação e dormidas (Eurostat) e títulos de notícias (RSS).

A app Zenith One lê este ficheiro para o cartão «📰 Hoje». **Nenhum dado pessoal é guardado aqui.**

- Correr agora: separador **Actions** → «Dados do dia» → **Run workflow**.
- Mudar o concelho: `CONCELHO` em `.github/workflows/dados.yml`.

## App (atualizações automáticas)
`app/index.html` é a versão mais recente da app e `app/versao.json` diz qual é (com a impressão digital SHA-256 do ficheiro).
A app instalada procura aqui uma vez por dia, descarrega em segundo plano e entra na versão nova na abertura seguinte.
O código da app não tem dados pessoais: os teus dados ficam só no telemóvel.

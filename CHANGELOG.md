# Changelog

## 1.0.0 — 2026-12-12

Primeira versão numerada do SunTimer (o app já existia sem número de versão).

### Novidades
- **Máxima do dia, nascer e pôr do sol** no painel, no horário local da cidade consultada.
- **Gráfico das próximas 12 horas** com barras coloridas por categoria; tocar numa barra mostra aquele horário.
- **Persistência local**: última cidade buscada, perfil de pele e cronômetro (válido por até 12 horas) são retomados ao recarregar. A localização do GPS nunca é salva.
- Cronômetro passa a exibir horas (`1:01:01`) depois dos 60 minutos.
- Favicon, descrição da página e selo de versão no cabeçalho.

### Correções
- Busca só com espaços chamava a API com nome vazio e respondia “Selecione a cidade desejada”; agora valida localmente e avisa sem consultar a rede.

### Qualidade
- Regras puras extraídas para `sun.js` com 8 testes unitários (`node --test`); CI com sintaxe + testes em Node 18/20/22.
- Verificação headless com Open-Meteo mockada: 27 checks (fuso do local, gráfico, persistência, GPS não salvo, falhas de rede, mobile 390px).

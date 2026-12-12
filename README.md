# ☀️ SunTimer

![versão](https://img.shields.io/badge/vers%C3%A3o-1.0.0-e07b39) ![CI](https://github.com/allyxzs/suntimer/actions/workflows/ci.yml/badge.svg) ![testes](https://img.shields.io/badge/testes-8_passando-2e7d32) ![dependências](https://img.shields.io/badge/depend%C3%AAncias-0-blue) ![idioma](https://img.shields.io/badge/idioma-pt--BR-009739)

Monitor solar em português: consulte o **índice UV previsto** de uma cidade (ou da sua localização), veja a **máxima do dia**, o **nascer e o pôr do sol**, o gráfico das **próximas 12 horas** e acompanhe seu tempo de exposição com um cronômetro que **continua de onde parou** se você recarregar a página.

👉 **Usar agora:** https://allyxzs.github.io/suntimer/

![Demonstração do SunTimer](assets/demo.gif)

## Como usar

1. Busque uma cidade e selecione o resultado — ou toque em **Usar localização** (exige HTTPS ou localhost).
2. O painel mostra o UV da hora vigente no **fuso do local consultado**, a categoria (baixo → extremo), a máxima do dia e os horários do sol.
3. Toque numa barra do gráfico das próximas 12 horas (ou use o seletor de horário) para ver a previsão de outro momento.
4. Inicie o **cronômetro de exposição** quando for para o sol; ele sobrevive a recarregamentos por até 12 horas.
5. Informe como sua pele costuma reagir para receber o contexto adequado.

A última cidade buscada e o perfil de pele ficam salvos **só no seu navegador** e são retomados ao abrir a página. A localização do GPS **nunca é salva**.

![Painel do SunTimer](assets/print-painel.png)

![Gráfico das próximas 12 horas](assets/print-grafico.png)

![SunTimer no celular](assets/print-mobile.png)

## Como funciona

- Dados da [Open-Meteo](https://open-meteo.com/) (busca de cidades + previsão horária/diária de UV), sem cadastro e sem chave de API. A consulta envia a cidade ou as coordenadas aproximadas para a Open-Meteo; é preciso internet.
- As categorias seguem a escala da OMS pelo índice arredondado: abaixo de 3 baixo, 3–5 moderado, 6–7 alto, 8–10 muito alto, 11+ extremo. A partir de moderado, o painel recomenda sombra e proteção, como orienta a [OMS](https://www.who.int/news-room/fact-sheets/detail/ultraviolet-radiation).
- As regras puras (categoria, marcador, gráfico, cronômetro, validação) vivem em `sun.js` e são cobertas por testes em `tests/sun.test.js` (`npm test`).

## Limites honestos

- É **previsão**, não medição: o UV real varia com nuvem, altitude, reflexão do solo e até a rua em que você está.
- O aplicativo **não prevê queimaduras individuais, doses de vitamina D nem minutos garantidos de exposição segura** — o cronômetro só registra o tempo decorrido, e o perfil de pele só contextualiza a orientação.
- Sem internet não há consulta nova; a página em si é estática (HTML/CSS/JS, zero dependências).
- A verificação desta versão foi headless com a Open-Meteo mockada (27 checks) + testes unitários; os endpoints reais de busca e previsão foram conferidos separadamente.

## Desenvolvimento

```bash
npm run check   # sintaxe de app.js e sun.js
npm test        # testes das regras puras (node --test)
```

Abra `index.html` num servidor local ou no GitHub Pages. Geolocalização só funciona em HTTPS ou `localhost`.

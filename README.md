# Rio, verão 2027

Site do verão no Rio, em React com Motion. Horários, gastos e passeios feitos ficam salvos só no aparelho.

    npm install
    npm run dev      # desenvolvimento
    npm run build    # gera dist/

- `src/secoes/`: uma seção por arquivo
- `src/dados/roteiro.json`: datas, passeios, lugares para comer, agenda e dicas
- `src/dados/index.ts`: fichas curtas dos passeios e grupos do carrossel
- `src/fotos/`: para trocar uma foto, substitua o arquivo com o mesmo nome e tire o crédito dela de `src/dados/creditos.json`

O envio para a branch publica o site (`.github/workflows/pages.yml`). Na primeira vez: Settings, Pages, Source: GitHub Actions.

Fotos provisórias sob CC BY 2.0. Mapa: © OpenStreetMap contributors (ODbL), via Overture Maps.

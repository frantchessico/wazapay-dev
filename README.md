# wazapay-dev

O site WazaPay Developers: documentação, referência da API e novidades para quem integra.

React 19 + Vite + react-router. Sem backend: a referência e as novidades são geradas no build.

```sh
yarn install
yarn dev      # http://localhost:5186
yarn build    # gera src/generated e compila para dist/
yarn test
```

- `public/wazapay-v1.yaml` — o contrato OpenAPI; `scripts/build-data.mjs` gera dele a referência.
- `content/changelog-publico.md` — as novidades.
- `src/docs/pages/` — os guias; `src/docs/nav.ts` — a barra lateral e a pesquisa.
- `public/sdk/` — os pacotes dos SDKs que os guias mandam descarregar.

Publicação: Vercel, a cada push para `main`.

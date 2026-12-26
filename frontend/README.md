# TechStore - Front-end (Angular)

Interface da loja: catalogo com busca e filtros, detalhe do produto, carrinho,
checkout com cupom, meus pedidos e painel administrativo.

## Como rodar (desenvolvimento)

Requisitos: Node 22+ e o back-end rodando na porta 8080.

```bash
npm install
npm start
```

Abra http://localhost:4200. As chamadas `/api` sao redirecionadas para
`http://localhost:8080` pelo `proxy.conf.json`.

## Build de producao

```bash
npm run build
```

Saida em `dist/techstore-frontend/browser`. No Docker, o nginx serve os
arquivos e faz proxy de `/api` para o servico `backend` (ver `nginx.conf`).

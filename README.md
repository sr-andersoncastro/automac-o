# Agente de conteúdo (Instagram e Facebook)

Planeja a semana de posts a partir do que funcionou nas suas páginas, com aprovação antes de publicar.
Tudo grátis: API oficial da Meta + GitHub Pages para hospedar mídia.

## Fluxo
1. `cp .env.example .env` e preencha `META_ACCESS_TOKEN`, `IG_USER_ID`, `FB_PAGE_ID`, `MEDIA_BASE_URL`
2. `npm run semana` → gera `data/prompt.txt`
3. Cole o pedido no Claude, salve a resposta em `data/resposta.json`, rode `npm run importar`
4. `npm run painel` → revise e aprove em http://localhost:3000
5. Coloque os vídeos/imagens em `midia/`, faça commit e push (o Pages publica a URL)
6. `npm run publicar` (`-- --dry` para simular)

`MEDIA_BASE_URL` = `https://sr-andersoncastro.github.io/automac-o/midia`
(ative em Settings → Pages → Deploy from branch → main / root)

Nunca suba o `.env`. Já está no `.gitignore`.

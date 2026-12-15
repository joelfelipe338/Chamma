# Chamma · site

Site estático (HTML, CSS e JavaScript puros), sem build e sem dependências.

## Estrutura

```
index.html        página inicial (todo o conteúdo e as tags de SEO)
css/style.css     visual, responsivo e animações
js/main.js        menu do celular, animações ao rolar, calculadora, cores dos modelos
img/              logo, ícones e imagem de compartilhamento (og-image.jpg)
favicon.ico       ícone da aba do navegador
robots.txt        libera o site para o Google e aponta o sitemap
sitemap.xml       lista de páginas para o Google
site.webmanifest  ícones para "adicionar à tela inicial" no celular
404.html          página de endereço não encontrado
modelos/          páginas de demonstração dos modelos (vitrine, galeria, boutique)
```

## Antes de publicar

1. **WhatsApp:** em `index.html` e nas páginas de `modelos/` (e na constante `WHATSAPP` de `modelos/demo.js`), o número é `5584999183580` (55 + DDD + número, só dígitos), mostrado como `(84) 99918-3580` no rodapé e `+55 84 99918-3580` nos dados estruturados. Para trocar, substitua essas três formas em todos os arquivos.
2. **E-mail:** `contato.chammasite@gmail.com`.
3. **Logo nova:** se gerar outro ícone, substitua os arquivos em `img/` mantendo os mesmos nomes e tamanhos (16, 32, 180, 192, 512 px, `logo.webp`/`logo.png` com 240 px) e também `favicon.ico`.

## Ver no computador

Dê dois cliques em `index.html`. Tudo funciona direto no navegador.

## Publicar de graça (sugestão: Cloudflare Pages)

1. Crie uma conta em pages.cloudflare.com.
2. "Create a project" › "Direct upload" › arraste a pasta `Chamma` inteira.
3. Em "Custom domains", adicione `chamma.site` e siga as instruções para apontar o domínio (no Registro.br, troque os servidores DNS pelos que a Cloudflare indicar).
4. Netlify e GitHub Pages funcionam igual, se preferir.

## Depois de publicar (SEO)

1. Cadastre o site no Google Search Console (search.google.com/search-console) e envie `https://chamma.site/sitemap.xml`.
2. Crie o Perfil da Empresa no Google para a Chamma, com o link do site.
3. Teste a velocidade em pagespeed.web.dev.

## Prévias para pousadas

Cada prévia fica em `previa/<nome-da-pousada>.html`, com as fotos em `previa/<nome-da-pousada>/`. A pasta `previa/` não é indexada pelo Google (`robots.txt`). Quando um endereço muda, o antigo vira uma página pequena que redireciona para o novo, para não quebrar links já enviados.

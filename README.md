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

1. **WhatsApp:** em `index.html` e nas páginas de `modelos/` (e na constante `WHATSAPP` de `modelos/demo.js`), troque todas as ocorrências de `5584900000000` pelo seu número (55 + DDD + número, só dígitos). Troque também `(84) 90000-0000` no rodapé e `+55 84 90000-0000` no bloco de dados estruturados (perto do topo do arquivo).
2. **E-mail:** confirme se `chamma-site@gmail.com` existe. Se não, troque pelo seu.
3. **Logo nova:** se gerar outro ícone, substitua os arquivos em `img/` mantendo os mesmos nomes e tamanhos (16, 32, 180, 192, 512 px, `logo.webp`/`logo.png` com 240 px) e também `favicon.ico`.

## Ver no computador

Dê dois cliques em `index.html`. Tudo funciona direto no navegador.

## Publicar de graça (sugestão: Cloudflare Pages)

1. Crie uma conta em pages.cloudflare.com.
2. "Create a project" › "Direct upload" › arraste a pasta `Chamma` inteira.
3. Em "Custom domains", adicione `www.chamma.site` e siga as instruções para apontar o domínio (no Registro.br, troque os servidores DNS pelos que a Cloudflare indicar).
4. Netlify e GitHub Pages funcionam igual, se preferir.

## Depois de publicar (SEO)

1. Cadastre o site no Google Search Console (search.google.com/search-console) e envie `https://www.chamma.site/sitemap.xml`.
2. Crie o Perfil da Empresa no Google para a Chamma, com o link do site.
3. Teste a velocidade em pagespeed.web.dev.

# Site Caroline Alaburda

Site de apresentação da autora com venda de **Foi no deserto que eu floresci**, **Escolhidas** e o combo dos dois.
Pagamento pela InfinitePay, frete e etiqueta pelo Melhor Envio, e-mails pelo Resend. Hospedagem na Vercel.

## Como publicar
1. Na Vercel: **Add New › Project**, escolha o repositório `livro-carol` e clique em **Deploy** (sem framework, sem build).
2. Em **Settings › Environment Variables**, cadastre as variáveis do arquivo `.env.example` com os valores reais e faça um **Redeploy**.
3. Em **Settings › Domains**, adicione `carolinealaburda.com.br` e `www.carolinealaburda.com.br` e copie os registros DNS para o registro.br.
4. No **Resend**, verifique o domínio `carolinealaburda.com.br` (sem isso, os e-mails para as clientes não saem).
5. No **Melhor Envio** › Área Dev › aplicativo › Webhooks, cadastre `https://carolinealaburda.com.br/api/rastreio`.
6. Faça uma compra de teste pelo Pix e confira: frete, pagamento, etiqueta no Melhor Envio e os e-mails.

## Onde mudar
- **Preços e medidas dos pacotes:** `lib/produtos.js` **e** no objeto `P` do `index.html` (os dois precisam bater).
- **Textos dos e-mails:** `lib/posvenda.js` e `api/rastreio.js`.
- **Formulário de convite:** `api/convite.js`.

## Rotas
- `POST /api/frete` – calcula PAC/SEDEX para os itens do carrinho.
- `POST /api/checkout` – confere preços e frete no servidor, coloca o envio no carrinho do Melhor Envio e cria o link da InfinitePay.
- `POST /api/webhook` – aviso de pagamento da InfinitePay: paga e gera a etiqueta e envia os e-mails.
- `POST /api/rastreio` – aviso de postagem do Melhor Envio: envia o código de rastreio à cliente.
- `POST /api/convite` – envia o convite para ministrar ao e-mail da Caroline.

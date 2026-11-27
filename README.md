# YouShop Creator Assistant

Protótipo de um assistente que ajuda creators a comparar ofertas e planejar divulgações com base no perfil e no catálogo.

O projeto é demonstrativo. Produtos, preços, comissões e recomendações são simulados. Não há integração com os sistemas da YouShop, dados reais de vendas ou análise de redes sociais.

## Executar

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## IA opcional

Copie `.env.example` para `.env.local` e configure `GEMINI_API_KEY` e/ou `GROQ_API_KEY`. As chaves são usadas apenas no servidor. Sem elas, o assistente usa respostas demonstrativas.

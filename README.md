# YouShop Creator Assistant

Protótipo de um assistente para ajudar creators a avaliar produtos e planejar divulgações com base no perfil e no catálogo.

**Demonstração:** [youshop-six.vercel.app/perfil](https://youshop-six.vercel.app/perfil)

## Rodar localmente

Requisitos: Node.js e npm.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). No PowerShell, o comando `Copy-Item` cria o arquivo local de configuração; também é possível copiar `.env.example` manualmente.

Para usar respostas de um modelo de IA, configure pelo menos uma chave em `.env.local`:

```env
GEMINI_API_KEY=
GEMINI_MODELS=gemini-3.8-flash,gemini-3.5-flash-lite,gemini-3.5-flash
GROQ_API_KEY=
GROQ_MODELS=openai/gpt-oss-120b,openai/gpt-oss-20b,llama-3.3-70b-versatile
```

O servidor tenta os modelos do Gemini primeiro e recorre aos modelos do Groq se necessário. Não coloque chaves em variáveis `NEXT_PUBLIC_*` nem as compartilhe. Sem chaves válidas, o assistente responde com regras locais de demonstração.

Com uma chave configurada, a pergunta, o perfil, o catálogo e as últimas mensagens da conversa são enviados ao provedor de IA escolhido para gerar a resposta. Não use informações pessoais ou sensíveis durante a demonstração.

## Como testar

1. Abra `/perfil` e confira o perfil inicial: nicho Beleza, faixa de até R$ 150,00, público e formatos preenchidos.
2. Altere nicho, interesses, formatos, descrição e limite de preço. As preferências são gravadas no armazenamento local do navegador.
3. Volte ao início (`/`). Veja se as recomendações mudam com o perfil. Com o perfil inicial, os produtos de beleza do catálogo de demonstração devem aparecer; quando não houver encaixe ou o limite ficar abaixo dos preços disponíveis, a tela explica que não encontrou uma combinação.
4. Abra uma recomendação para iniciar o Creator Assistant com o produto em foco. Experimente **Analisar comissão**, **Comparar produtos** e **Guia de divulgação**. Pergunte também pelo **Kit Desafio Pimentados** para verificar a análise de um produto fora das recomendações iniciais.
5. Clique no cartão de produto exibido em uma resposta para ir à vitrine e consultar as marcas disponíveis.
6. Acesse `/vitrine` para buscar marcas e testar os filtros disponíveis.

Para testar como uma pessoa nova, abra a demonstração em uma janela anônima. Para reiniciar o perfil e a conversa no mesmo navegador, limpe os dados locais do site `localhost:3000` ou da URL publicada e recarregue a página. Também é possível executar no console do navegador:

```js
localStorage.removeItem("creator-assistant-profile");
localStorage.removeItem("creator-assistant-conversation");
location.reload();
```

O perfil e o histórico não são compartilhados entre navegadores.

## Dados e limites do protótipo

- O perfil, as ofertas e as respostas de recomendação foram preparados para demonstração. Os três produtos usados nas análises do assistente têm preços e comissões simulados; eles não representam condições atuais das ofertas.
- A recomendação inicial é calculada por regras locais a partir dos campos do perfil e do catálogo de demonstração. Com uma chave configurada, a IA recebe o perfil completo, o produto em foco, o catálogo e o histórico recente para responder às perguntas e montar comparações ou guias.
- O histórico recente da conversa e as preferências ficam no `localStorage` do navegador. Não há autenticação nem armazenamento de perfil em servidor.
- A vitrine reproduz visualmente um recorte de marcas da experiência YouShop. O protótipo não solicita afiliação nem consulta disponibilidade, pedidos, vendas, pagamentos ou comissões reais.
- Não há conexão com Instagram, YouTube ou outras redes sociais. A análise de métricas sociais é uma possibilidade futura, sujeita a autorização e integração com uma fonte de dados apropriada.
- Algumas opções do menu são apenas visuais e não estão implementadas. As áreas funcionais do protótipo são Início, Vitrine de produtos, Meu perfil e Creator Assistant.

## Possível evolução com MCP

Este projeto não implementa diretamente o protocolo MCP. Ele explora um cenário em que essa integração poderia ser útil: a solução poderia evoluir para um servidor MCP que exponha ferramentas para consultar o catálogo, o perfil do creator e as informações das ofertas. Assim, um agente compatível poderia acessar esses dados por ferramentas estruturadas, respeitando as permissões e a origem de cada informação.

## Verificações do projeto

```bash
npm run lint
npm run build
```

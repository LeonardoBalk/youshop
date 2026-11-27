# Possível próxima implementação: análise de redes sociais

## Proposta

Permitir que o creator conecte suas contas sociais e peça ao Creator Assistant uma análise do desempenho dos conteúdos. O assistente poderia resumir padrões observados nas métricas disponíveis e sugerir ajustes para a divulgação de produtos.

Exemplo: identificar que, no período analisado, vídeos tutoriais tiveram mais salvamentos que vídeos de unboxing e sugerir testar esse formato em uma próxima divulgação.

## Fluxo conceitual

1. O creator escolhe uma rede social e autoriza o acesso à conta.
2. A integração consulta apenas os dados permitidos pela plataforma e pelo creator.
3. Ferramentas MCP entregam ao Assistant métricas e conteúdos recentes em um formato comum.
4. O Assistant explica os padrões encontrados, informa o período analisado e sugere ações proporcionais às evidências.

## Dependências e limites

- Cada plataforma exige autenticação, permissões e configuração próprias; as métricas disponíveis variam.
- A integração precisa usar APIs oficiais e respeitar os termos e limites de acesso de cada plataforma.
- Sem conexão autorizada, o protótipo não tem acesso a métricas reais. Dados demonstrativos devem continuar identificados como simulados.
- As sugestões devem se basear nos dados observados, sem prometer alcance, engajamento ou vendas.

## Referências de API

- [Meta Insights](https://developers.facebook.com/docs/insights/)
- [YouTube Analytics API: Channel Reports](https://developers.google.com/youtube/analytics/channel_reports)
- [TikTok Display API](https://developers.tiktok.com/docs/en/display-api-overview)

## Estrutura preparada no protótipo

O agente aceita um snapshot normalizado em `src/lib/agent/types.ts`: rede e identificador da conta, intervalo coberto, totais da conta e métricas por conteúdo. A origem do dado (`platform_api`, `mcp`, `manual` ou `demo`) acompanha o snapshot para o agente distinguir dados reais de demonstrações. No protótipo atual, `socialAnalytics` permanece `null`; não há métricas de Instagram ou de outra rede sendo analisadas.

O endpoint aceita um snapshot social junto com o perfil, o produto ativo, catálogo e conversa recente, mas o protótipo não envia esse snapshot. Não há login OAuth, tokens nem servidor MCP conectados. A chave do Gemini ativa o modelo de linguagem, mas não concede acesso às contas sociais.

Para implementar essa ideia no futuro, será necessário conectar uma rede social com autorização do creator e enviar dados obtidos dessa fonte, preservando a indicação da origem e do período analisado.

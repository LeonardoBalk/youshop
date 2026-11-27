# Mapeamento visual do portal Creator

## Escopo observado

O protótipo reproduz a estrutura da Home, da Vitrine de produtos, do modal de detalhes da marca e do Perfil. O mapeamento foi feito na versão desktop do portal, em um viewport de aproximadamente 1900 × 940 px.

## Shell compartilhado

- Menu lateral fixo de aproximadamente 300 px, branco, com divisor cinza claro.
- Logo YouShop Creators no topo; duas notificações coloridas abaixo.
- Navegação vertical com ícones lineares, rótulos cinza e fundo cinza claro na rota ativa.
- Barra superior com saudação na Home ou título centralizado nas páginas internas.
- Ações de tema, tutorial, ajuda e avatar no canto superior direito.
- O protótipo mantém o menu nas rotas implementadas e indica as demais áreas sem simular telas que não fazem parte do escopo.

## Home

- Conteúdo principal centralizado, com largura aproximada de 1000 px.
- Primeira faixa: quatro atalhos quadrados, bloco de comissão aprovada e banner tutorial à direita.
- Área de marcas em destaque em carrossel horizontal.
- O conceito adiciona “Oportunidades para você” entre o resumo e as marcas. Essa seção é nova; não foi observada no portal.
- O Assistant fica flutuante no canto inferior direito e não ocupa uma nova posição no menu.

## Vitrine

- Recriada a partir do HTML, CSS e JavaScript enviados da página Vitrine.
- Subtítulo “Produtos e lojas disponíveis para afiliações”, campo “Buscar por produtos” e botão “Filtros”.
- Cartões usam os nomes, marcas, categorias, comissões e imagens visíveis na captura fornecida.
- A grade usa uma coluna em telas estreitas, duas a partir de 700 px e três a partir de 1300 px.
- A busca procura nome, empresa e categoria. Os filtros locais cobrem categorias e intervalos de comissão.
- A captura mostra o contador “17 marcas”, mas contém apenas 15 cartões no HTML. O protótipo preserva o contador original quando não há filtros e mostra o total real de resultados quando a lista é filtrada.
- A captura não inclui as páginas/modal de detalhe das marcas nem os dados completos das ofertas. O detalhe local exibe apenas os campos capturados; a solicitação de afiliação é simulada.

## Detalhes da marca e da oferta

- Janela central sobre fundo escurecido, com borda superior verde-lima e rolagem interna.
- Cabeçalho com voltar, identificação da marca, tema e compartilhar.
- Corpo em duas colunas: apresentação da marca à esquerda; comissão e lista de produtos à direita.
- Cada produto pode expandir “Ofertas” e mostrar valor de venda e comissão.
- No protótipo, o botão de afiliação somente exibe uma confirmação simulada.
- O Assistant recebe o produto selecionado como contexto e pode explicar ou comparar apenas os dados fictícios disponíveis.

## Perfil

- Seções observadas: dados de identificação, redes sociais, telefone/apelido e notificações.
- A proposta acrescenta “Perfil para recomendações” com nicho, interesses, formato de conteúdo, faixa de preço e descrição livre.
- Esses novos campos são preferências do conceito, não campos existentes confirmados no portal.

## Linguagem visual

- Fundo branco, texto azul-marinho/cinza e bordas discretas.
- Verde-lima como cor principal dos botões de conversão e percentuais de comissão.
- Azul claro para avisos de redes sociais e laranja claro para alertas de validação.
- Cartões com cantos pequenos, sombras discretas e bastante espaço branco.
- Tipografia sans-serif de sistema, aproximada visualmente. A família exata e os valores CSS internos do portal não estão disponíveis pela inspeção visual.

## Limites da reprodução

A engenharia reversa das outras telas registra aparência e comportamentos visíveis; não acessa regras de negócio privadas ou APIs da plataforma. As medidas e cores são aproximações feitas a partir das capturas de tela.

Para a Vitrine, foi enviado um snapshot HTML/CSS/JavaScript; ele complementa as capturas visuais, mas representa somente o estado e os dados presentes no momento da extração.

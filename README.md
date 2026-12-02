# Portfólio — Luisa Rany

Site de uma página só, feito com HTML, CSS e JavaScript puros. O contador de matérias do Metrópoles se atualiza sozinho uma vez por dia, pelo GitHub Actions.

A estética é de colagem editorial: pinturas clássicas em domínio público (o céu de Brasília pelos estudos de nuvens de John Constable, o Brasil pintado por Frans Post no século XVII, flores de Rachel Ruysch), bordas de papel rasgado, moldura dourada, serifa editorial com itálico e etiquetas em caixa sólida.

```
index.html                     ← textos da página (abertura, sobre, contato, SEO)
css/style.css                  ← visual; variáveis de design (cores, fontes, imagens) no topo
js/config.js                   ← opções: imagens, quantidade, filtro da vitrine, destaques
js/main.js                     ← monta a página a partir dos JSONs (não precisa mexer)
data/metropoles.json           ← contagem e últimas matérias do Metrópoles (o robô atualiza)
data/destaques.json            ← reportagens em destaque (você põe a URL, o robô completa)
data/poder360.json             ← número e seleção de matérias do Poder360 (você edita)
data/curriculo.json            ← experiência, formação e áreas de cobertura (você edita)
data/exemplos/                 ← exemplo do formato do metropoles.json
images/                        ← pinturas, foto, bordas rasgadas, favicon, imagem de compartilhamento
estudos/                       ← caderno de estudos do concurso CONFEF (página à parte, fora do Google)
scripts/update-metropoles.js   ← robô diário que lê o feed RSS
scripts/update-destaques.js    ← completa título, data, foto etc. dos destaques
scripts/backfill-metropoles.js ← tentativa opcional de descobrir o histórico
.github/workflows/update.yml   ← roda o robô todo dia às 10:30 (Brasília)
.github/workflows/pages.yml    ← publica o site no GitHub Pages
```

---

## Ver o site no seu computador

Os dados são carregados via `fetch`, então abrir o `index.html` com duplo clique **não funciona**. Rode um servidor local na pasta do projeto:

```bash
python3 -m http.server 8080
```

ou, se tiver Node:

```bash
npm run dev
```

Depois abra http://localhost:8080.

---

## Editar textos

Tudo está no `index.html`. Os trechos provisórios estão marcados com `<!-- PROVISÓRIO -->`. Procure por "PROVISÓRIO" no editor.

| O quê | Onde |
|---|---|
| Cabeçalho | `index.html`, `<header class="topo">`: logo (`.topo__logo`, na fonte do nome), links das seções e botão `.topo__contato`. Ao rolar mais de 120 px, o `js/main.js` adiciona `.topo--solto` e a barra vira uma pílula flutuante de vidro só com logo e contato. Sobre seções escuras (vinho, citação, carmim, rodapé) o vidro escurece e o texto fica claro (`.topo--escuro`); a lista dessas seções fica em `ESCURAS`, no `js/main.js`. O visual está em CABEÇALHO, no CSS |
| Layout da abertura | `index.html`: com a classe `abertura--lado` na `<section class="abertura">`, o texto fica à esquerda e a foto à direita. Sem a classe, volta ao layout centralizado |
| Selo circular no canto da foto | `index.html`, `<a class="selo">`: o texto do anel fica no `<textPath>` (se mudar o tamanho do texto, ajuste `textLength`) e o link vai para `#metropoles`. Gira devagar; ao passar o mouse, o anel gira, o selo cresce e a estrela fica dourada. Estilo em `.selo` no CSS |
| O que fica em volta da foto (layout lado a lado) | `js/config.js` → `abertura.flutuantes`: `'recortes'` (manchetes dos destaques como recortes de jornal), `'numeros'` (totais e formação), `'editorias'` (áreas de cobertura do currículo), `'fotos'` (fotos dos destaques) ou `'nenhum'` (atual: o selo ocupa esse lugar). `abertura.quantidade` define quantos. No celular, eles ficam numa fileira abaixo da foto |
| Texto de apresentação e botão "Conheça mais" | `index.html`, `.abertura__apresentacao` e `<a class="botao-conheca">` (o link vai para `#trajetoria`). O efeito do botão está em `.botao-conheca` no CSS |
| Tópicos abaixo do nome (Brasília-DF · Editoria de Cidades · Desde nov. 2025) | `index.html`, `.abertura__dados` (um `<li>` por tópico; o ponto entre eles é automático) |
| Foto | `images/foto-luisa.jpg`, em 4:5 (800×1000 px). Para trocar, substitua o arquivo e ajuste o `alt` no `index.html`. Ela aparece dentro da moldura dourada |
| Faixa corrida (não usada no momento) | o componente continua pronto: para usar, cole `<div class="faixa" data-faixa data-texto="item · item ·" aria-hidden="true"></div>` onde quiser |
| Citação (V. E. Schwab) | `index.html`, seção CITAÇÃO, entre o Poder360 e a Trajetória |
| Bio | `index.html`, seção TRAJETÓRIA (`.sobre`) |
| E-mail e links (Instagram, LinkedIn) | `index.html`, seção CONTATO. Para incluir outra rede, copie uma linha `<li>` |
| Título, descrição e URL para Google e redes sociais | `<head>` do `index.html` (`title`, `description`, `canonical`, `og:*`) |
| Imagem de compartilhamento | `images/og-image.jpg` (1200×630 px) |

## Editar cores, fontes e espaçamentos

Abra `css/style.css`. O bloco `:root` no topo concentra **todas** as variáveis:

- `--cor-*`: papel (creme), tinta, vinho (seção Metrópoles e etiquetas), carmim (Trajetória e colchetes), ouro (moldura).
- `--img-*`: as pinturas de fundo de cada seção. Para trocar, coloque o arquivo em `images/` e mude a URL.
- `--fonte-display` (Newsreader em tamanho de título, nomes e títulos), `--fonte-caligrafia` (as palavras em destaque, hoje o itálico da própria display), `--fonte-etiqueta` (Archivo, etiquetas e menu), `--fonte-texto` (Newsreader, textos). Se trocar alguma, troque também o `<link>` do Google Fonts no `<head>` do `index.html`.
- `--fonte-nome` (Gloock): só o nome "Luisa Rany" na abertura, mais encorpado e legível sobre o céu. `--nome-espacamento` controla o espaço entre as letras. Para testar outra fonte no nome, troque a variável e o `<link>` do Google Fonts (boas alternativas: `DM Serif Display`, `Playfair Display` 600).
- `--display-peso` (300 a 700) e `--display-contraste` (o tamanho óptico da Newsreader: 6 a 72; quanto maior, mais contraste) ajustam os títulos.

### Usar a The Silver Editorial

A fonte da referência, [The Silver Editorial](https://silverstagtype.com/products/the-silver-editorial-serif-typeface), é paga. Para usá-la no site, **compre uma licença que cubra uso na web (webfont)**; a licença só para desktop não permite hospedar a fonte num site. Depois:

1. Coloque os arquivos `.woff2` (regular e itálico) numa pasta `fonts/` na raiz do projeto. Se a fundição entregar só `.otf`/`.ttf`, converta para `.woff2` (por exemplo, no Transfonter), se a licença permitir.
2. No `css/style.css`, logo depois do `:root`, tire os comentários dos dois `@font-face` e confira os nomes dos arquivos.
3. No `:root`, troque `--fonte-display` por `"The Silver Editorial", "Newsreader", serif;` e ajuste `--display-peso` para `400`.
4. No `.github/workflows/pages.yml`, inclua a pasta na cópia: `cp -r index.html css js data images fonts _site/`.

Enquanto isso, o site usa a Newsreader Display (gratuita, do Google Fonts), a mesma família dos textos, em tamanho óptico de título. Para voltar a uma caligrafia de verdade nas palavras em destaque, adicione a fonte no `<link>` do Google Fonts (ex.: `Pinyon+Script`), aponte `--fonte-caligrafia` para ela e use `--estilo-caligrafia: normal`.
- `--tam-*`: tamanhos de texto, todos fluidos com `clamp()`.
- `--esp-*`, `--esp-secao`, `--gutter`, `--largura-max`: respiros e larguras.
- `--rasgo-altura`: altura das bordas de papel rasgado.

Peças reutilizáveis no CSS: `.etiqueta` (caixa sólida), `.colchete` (`[ texto ]`), `.caligrafia`, `.moldura` (moldura dourada), `.botao-oval`, `.cartao` (papel com borda tracejada), `.faixa` (faixa corrida) e `.rasgado` (borda de cima rasgada; `.rasgado--b` usa outro desenho).

As bordas rasgadas são máscaras SVG em `images/rasgo-a.svg` e `images/rasgo-b.svg` (o recorte) e `images/rasgo-*-fibra.svg` (a fibra branca que aparece por trás). Você pode redesenhá-las em qualquer editor vetorial: mantenha o preenchimento preto na parte de baixo.

Dica de acessibilidade: ao trocar cores, mantenha um contraste de pelo menos 4,5:1 entre texto e fundo (teste em https://webaim.org/resources/contrastchecker/).

## Animações

Ficam em `js/animacoes.js` (o que anima) e no fim do `css/style.css`, seção ANIMAÇÕES (como anima: tempos, curvas e efeitos).

- **Abertura:** a moldura desce, o nome surge com o espaçamento entre as letras se fechando e o foco entrando, as etiquetas "NO METRÓPOLES" se revelam como marca-texto e os tópicos aparecem em sequência.
- **Títulos das seções:** sobem palavra por palavra, de dentro de uma máscara, quando aparecem na tela.
- **Citação:** as palavras acendem em sequência, como se fossem lidas.
- **Cartões, índice do Poder360, linha do tempo e etiquetas:** entram em cascata.
- **Contador:** odômetro; cada dígito rola para cima até parar no número (duração em `duracaoAnimacaoContador`, no `js/config.js`).

Ajustes rápidos nas variáveis `--anim-*` do CSS (intervalo entre palavras, entre cartões etc.). Quem usa "reduzir movimento" no sistema vê tudo parado, já no lugar; sem JavaScript, nada fica escondido.

## Enfeites (estrelas e brilhos)

São três formas em `images/enfeites/`: `estrela-giz.svg` (estrela de cinco pontas com textura de giz de cera), `estrela-oito.svg` (estrela de oito pontas, borda de carimbo) e `brilho.svg` (brilho de quatro pontas). Elas funcionam como máscara, então a cor vem do CSS.

Cada enfeite é uma linha no `index.html`, no começo de cada seção:

```html
<span class="enfeite enfeite--giz enfeite--carmim enfeite--topo" style="--x:84%; --tam:clamp(3.6rem, 7vw, 7rem); --giro:-8deg; --xm:84%" aria-hidden="true"></span>
```

- **Forma:** `enfeite--giz`, `enfeite--oito` ou `enfeite--brilho`.
- **Cor:** `enfeite--carmim`, `--vermelho`, `--vinho`, `--tinta`, `--ouro` ou `--claro`.
- **Zona:** `enfeite--topo` (no respiro acima do título) ou `enfeite--base` (no respiro abaixo do último conteúdo). Nessas faixas nunca há texto, em qualquer tamanho de tela, e o tamanho do enfeite é limitado à altura delas.
- **Posição horizontal:** `--x` (em % da largura); no celular vale `--xm`, se existir.
- **Tamanho e giro:** `--tam` e `--giro`. Nos brilhos, `--atraso` desencontra o cintilar.
- **Na abertura**, os enfeites ficam dentro da coluna do nome e da área da foto, com `--x` e `--y` em % desses blocos.

Para adicionar, copie uma linha; para tirar, apague. Eles ficam atrás do conteúdo, então nunca bloqueiam cliques. Na animação, entram girando com um pequeno pulo; os brilhos cintilam e a estrela de oito pontas gira bem devagar.

## Traço vivo (bordas ásperas que tremulam)

Os textos grandes (nome, títulos, contador, números, "Vamos conversar", logo) têm o contorno levemente irregular, como tinta em papel, e esse contorno muda algumas vezes por segundo, num tremor sutil.

- **Onde aplicar:** seção TRAÇO VIVO no `css/style.css` (`filter: url(#aspero)` para títulos e `url(#aspero-forte)` para os textos enormes).
- **Intensidade:** no início do `index.html`, nos dois `<filter>`: o `scale` de cada `feDisplacementMap` (maior = mais áspero) e o `baseFrequency` (a "granulação" da borda).
- **Velocidade:** `intervaloTracoVivo` no `js/config.js` (em ms; `0` deixa as bordas ásperas, mas paradas).
- Com "reduzir movimento", o contorno fica áspero e parado.

## Opções do site (`js/config.js`)

- `quantidadeNaVitrine`: quantas matérias recentes aparecem (padrão 6).
- `mostrarImagens`: `true` mostra a foto de cada matéria do Metrópoles; `false` mostra só texto.
- `esconderCategorias` e `esconderPalavrasChave`: **filtro da vitrine**, explicado abaixo.
- `duracaoAnimacaoContador`: duração da contagem animada, em milissegundos.
- `destaques.mostrarImagens`, `destaques.mostrarResumo`, `destaques.capa`: fotos, subtítulos e a matéria de capa emoldurada na seção de destaques.

### Filtro da vitrine (notícias pesadas)

Algumas matérias tratam de crimes e violência. Para tirá-las da lista "Últimas matérias" **sem tirar do total**, preencha:

```js
esconderCategorias: ['Na Mira'],                        // nome exato da categoria no Metrópoles
esconderPalavrasChave: ['estupr', 'homicídio', 'feminicídio', 'abuso'],
```

- Maiúsculas e acentos são ignorados.
- As palavras são procuradas como **trecho** no título e no subtítulo, então `estupr` pega "estupro" e "estuprar".
- O site guarda as 30 matérias mais recentes, para sobrar o suficiente para a vitrine mesmo com o filtro.
- A mudança vale na hora, sem esperar o robô rodar.

## Reportagens em destaque (`data/destaques.json`)

Para adicionar uma matéria, basta colar a URL:

```json
{ "url": "https://www.metropoles.com/distrito-federal/nome-da-materia", "tema": "Meio ambiente" }
```

- O robô diário (ou `npm run destaques` no seu computador) lê a página da matéria e completa `titulo`, `resumo`, `data`, `categoria` e `imagem`. Ele só busca matérias com campos faltando e remove URLs repetidas.
- **O que você escrever à mão nunca é sobrescrito.** Para encurtar um título ou trocar o resumo, edite o campo direto. O registro `_auto` só serve para o script saber o que veio do site.
- `tema` é a etiqueta `[ entre colchetes ]` do cartão. Se ficar vazio, aparece a editoria.
- A **primeira** matéria da lista é a capa (foto grande na moldura dourada). Reordene à vontade.
- As fotos são carregadas do servidor de imagens do Metrópoles (`i.metroimg.com`). Para não usá-las, coloque `mostrarImagens: false` em `js/config.js`. Se alguma foto sair do ar, o cartão aparece só com texto.

## Currículo (`data/curriculo.json`)

- `experiencia`: lista do mais recente para o mais antigo, com `instituicao`, `cargo`, `periodo`, `local` e `descricao`.
- `formacao`: `instituicao`, `curso`, `periodo`.
- `areas`: etiquetas de áreas de cobertura.
- `competencias`: grupos (Jornalismo, Comunicação, Ferramentas), cada um com sua lista de `itens`.
- `curriculoPdf`: caminho do PDF do currículo (hoje `arquivos/curriculo-luisa-rany.pdf`). Para trocar, substitua o arquivo na pasta `arquivos/` mantendo o nome. Atenção: a versão atual traz o telefone, visível para qualquer pessoa que baixar.

## Matérias do Poder360 (`data/poder360.json`)

Para adicionar uma matéria, basta colar o link:

```json
{ "link": "https://www.poder360.com.br/poder-congresso/nome-da-materia/" }
```

- O robô diário (ou `npm run poder360` no seu computador) lê a página e completa `titulo`, `resumo` (a linha fina), `data` e `editoria`. Ele só busca matérias com campos faltando e remove links repetidos.
- **O que você escrever à mão nunca é sobrescrito.** Para encurtar um título ou trocar o resumo, edite o campo direto.
- `tituloProvisorio` aparece no site só enquanto o título real não foi buscado; depois o robô o apaga.
- As matérias aparecem **na ordem do arquivo**, numeradas em algarismos romanos.
- `totalMaterias` (o número grande, hoje 500) e `periodo` (hoje "2025") são editados à mão.
- Cuidado com a sintaxe JSON: aspas duplas e vírgula entre os itens, mas não depois do último. Se a seção sumir do site, cole o arquivo em https://jsonlint.com para achar o erro.

## Como funciona o contador do Metrópoles

O feed RSS (`https://www.metropoles.com/author/luisa-rany/feed`) mostra só as matérias mais recentes e **não informa o total**. Por isso o robô:

1. Lê `data/metropoles.json`.
2. Busca o feed, com **uma requisição por dia**.
3. Guarda a URL de cada matéria nova em `materiasVistas`. A URL é normalizada: sem espaços, sem `?query` e sem `#`, para que a mesma matéria **nunca seja contada duas vezes**.
4. Calcula `total = contagemInicial + quantidade de materiasVistas`.
5. Atualiza `recentes`, a lista exibida no site.
6. Se o feed falhar ou vier vazio, **não altera nada** e sai sem erro.

O arquivo só muda (e o robô só faz commit) quando aparece matéria nova ou um título é editado. Por isso o "Atualizado em" do site mostra a data da última novidade encontrada, não da última verificação.

### `contagemInicial`: ajuste à mão

> `contagemInicial` foi ajustado em 1º/12/2026: a Luisa tinha **1.551** textos publicados e o robô já havia registrado 23, então `contagemInicial = 1.528`. Em 2/12/2026, 50 rascunhos foram descontados (`contagemInicial = 1.478`). Se um dia a contagem real divergir, repita a conta: total real − número de itens em `materiasVistas`.

Na primeira execução, o robô já registrou as 20 matérias que estavam no feed, e elas entraram na conta. Então, se a Luisa souber que tinha, por exemplo, **350 matérias no total em 1º/12/2026**, o valor certo é `350 - 20 = 330`:

```json
"contagemInicial": 330,
```

Edite só `contagemInicial`. O campo `total` é recalculado na próxima execução do robô. Para ver na hora, dispare o workflow manualmente na aba Actions (**Run workflow**).

Uma forma de chegar ao número real: perguntar à própria redação (o sistema interno do site costuma mostrar o total por autora) ou rolar a página de autora clicando em "Ver mais notícias" até o fim.

### Backfill (opcional)

`npm run backfill` tenta descobrir o histórico completo pela página de autora, respeitando o `robots.txt`. Em dezembro de 2026 ele **não consegue**: `/author/luisa-rany/page/N` redireciona para a página 1, `?page=N` é ignorado, e o botão "Ver mais notícias" carrega pelo navegador, usando rotas bloqueadas no `robots.txt` (`/api/`, `/_next/`, `/wp-json/`). O script fica no projeto caso o site mude. Se um dia funcionar, `npm run backfill -- --gravar` salva o valor sugerido.

### Rodar o robô localmente

```bash
npm install
```

```bash
npm run atualizar
```

---

## Caderno de estudos (concurso CONFEF)

Página à parte em **https://luisarany.com.br/estudos/**, com o mesmo visual do site. Não tem link na página principal e pede ao Google para não indexar (`noindex`). Serve para acompanhar o plano de estudos para Analista de Comunicação do CONFEF (prova em 07/03/2027).

| Aba | O que faz |
|---|---|
| Hoje | tarefa do dia, contagem regressiva, cronômetro, revisões do dia, dias atrasados, indicadores (horas, questões, líquido, edital, redações, sequência) e gráfico de horas por semana |
| Cronograma | as 14 semanas dia a dia, com metas da semana; marque cada dia e anote as horas |
| Edital | todos os tópicos do item 18, com a situação de cada um (não vi, teoria, questões, revisado) |
| Revisões | revisões automáticas 1, 7 e 30 dias depois de cada dia de conteúdo novo |
| Questões | registro das baterias Certo/Errado e aproveitamento líquido por disciplina |
| Caderno de erros | regra correta e motivo de cada erro, com os assuntos e motivos mais frequentes |
| Redações | registro dos textos, autoavaliação e temas treinados |
| Simulados | calcula os pontos líquidos por área e confere as notas mínimas |
| Estratégia | resumo do edital, rotina-modelo, dicas para o dia da prova e checklist da véspera |

- **O plano** (tarefas, datas, metas, tópicos) fica em `estudos/plano.js`. Para mudar uma tarefa, edite o texto do dia.
- **O progresso** fica salvo no navegador de quem usa (localStorage), não no GitHub. Use **Exportar backup** no rodapé para guardar uma cópia ou levar para outro aparelho (**Importar backup**). Limpar os dados do navegador apaga o progresso.
- Para ver como a página fica em outra data: `estudos/?hoje=2027-01-15`.

## Créditos das pinturas

Todas em domínio público, baixadas do Wikimedia Commons e tratadas (recorte e compressão):

| Arquivo | Obra |
|---|---|
| `images/ceu.jpg` e `images/ceu-2.jpg` | John Constable, *Cloud Study* (Yale Center for British Art). O `ceu-2` é a mesma obra espelhada e recortada |
| `images/paisagem.jpg` | Frans Post, *A Brazilian Landscape* (século XVII). Recortada para mostrar só o céu e a paisagem: o original tem, no primeiro plano, uma cena de pessoas escravizadas |
| `images/flores.jpg` | Rachel Ruysch, *Flowers* (Museu Nacional de Varsóvia) |

O rodapé do site já traz o crédito.

## Endereço do site

O site está no ar em **https://luisarany.com.br/**, hospedado no GitHub Pages (repositório `niciospsd-dev/Luisa-Rany`). A hospedagem é gratuita; o único custo é a renovação anual do domínio no registro.br.

- **DNS (no registro.br):** registros **A** do domínio para `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`, e **CNAME** de `www` para `niciospsd-dev.github.io`.
- **GitHub:** Settings → Pages → Custom domain = `luisarany.com.br`, com **Enforce HTTPS** marcado.
- Se o endereço mudar um dia, troque também o `canonical`, `og:url`, `og:image` e o `url` do bloco de dados estruturados no `<head>` do `index.html`.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `luisa-rany`). Pode ser público. Contas gratuitas só têm Pages em repositório público.
2. Envie os arquivos. Pela linha de comando, dentro da pasta do projeto:
   ```bash
   git init -b main
   ```
   ```bash
   git add -A
   ```
   ```bash
   git commit -m "Primeira versão do portfólio"
   ```
   ```bash
   git remote add origin https://github.com/SEU-USUARIO/luisa-rany.git
   ```
   ```bash
   git push -u origin main
   ```
   Sem linha de comando: na página do repositório, use **Add file → Upload files** e arraste o conteúdo da pasta. A pasta `.github` precisa ir junto; se o upload pelo navegador não pegar pastas ocultas, use o GitHub Desktop.
3. Em **Settings → Pages**, em "Build and deployment → Source", escolha **GitHub Actions**.
4. Em **Settings → Actions → General → Workflow permissions**, marque **Read and write permissions** e salve. Isso permite que o robô faça commit.
5. Na aba **Actions**, abra "Atualizar matérias do Metrópoles" e clique em **Run workflow** para testar. Depois, "Publicar no GitHub Pages" roda sozinho.
6. O endereço aparece em Settings → Pages. Para usar domínio próprio, veja "Endereço do site" acima.

Domínio próprio (ex.: `luisarany.com.br`): em Settings → Pages → Custom domain. Siga as instruções de DNS do GitHub.

**Observações**
- O GitHub pausa workflows agendados em repositórios sem atividade por 60 dias. Como o robô faz commits sempre que há matéria nova, isso não deve acontecer; se acontecer, basta reativar na aba Actions.
- O horário do cron é aproximado: o GitHub pode atrasar alguns minutos.

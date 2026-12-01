/**
 * CONFIGURAÇÃO DO SITE
 * Edite os valores abaixo e salve. Não precisa mexer em mais nada.
 */
window.SITE_CONFIG = {
  metropoles: {
    // Quantas matérias aparecem na vitrine "Últimas matérias".
    quantidadeNaVitrine: 6,

    // true = mostra a imagem de cada matéria; false = só texto.
    mostrarImagens: false,

    // FILTRO DA VITRINE
    // Matérias que caírem aqui NÃO aparecem na lista, mas CONTINUAM contando
    // no total. A comparação ignora maiúsculas e acentos.
    //
    // Categorias exatas como vêm do Metrópoles. Exemplo: ['Na Mira']
    esconderCategorias: [],

    // Palavras ou trechos procurados no título e no subtítulo.
    // Exemplo: ['estupro', 'homicídio', 'abuso', 'feminicídio']
    esconderPalavrasChave: [],

    paginaAutora: 'https://www.metropoles.com/author/luisa-rany',
  },

  abertura: {
    // O que fica em volta da foto no layout lado a lado:
    // 'recortes' (manchetes dos destaques como recortes de jornal), 'numeros' (totais e formação),
    // 'editorias' (áreas de cobertura), 'fotos' (fotos dos destaques) ou 'nenhum'.
    flutuantes: 'nenhum',
    quantidade: 3,
  },

  destaques: {
    // As matérias ficam em data/destaques.json (a 1ª é a capa).
    mostrarImagens: true,   // fotos das matérias (vêm do site do Metrópoles)
    mostrarResumo: true,    // subtítulo nos cartões
    capa: true,             // false = todas as matérias como cartões iguais
  },

  poder360: {
    paginaAutora: 'https://www.poder360.com.br/author/luisa-rany/',
  },

  // Duração do odômetro do contador (dígitos rolando), em milissegundos.
  // Quem usa "reduzir movimento" no sistema vê o número final direto.
  duracaoAnimacaoContador: 2400,

  // "Traço vivo" dos textos grandes: de quanto em quanto tempo o contorno muda (ms).
  // Menor = tremor mais rápido. 0 = bordas ásperas, mas paradas.
  intervaloTracoVivo: 140,
};

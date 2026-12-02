/**
 * PLANO DE ESTUDOS — Analista de Comunicação (CONFEF)
 * Edital nº 1/2026 · Banca Quadrix · Cargo 402 · Prova em 07/03/2027 (manhã)
 *
 * Este arquivo guarda só o PLANO (o que estudar e quando).
 * O progresso (dias feitos, horas, questões, erros, redações, simulados) fica
 * salvo no navegador. Use "Exportar backup" no rodapé da página para guardar uma cópia.
 *
 * Para mudar uma tarefa, edite o texto do dia. Para mudar as horas de um dia,
 * passe o 4º valor em d(...). Sem ele, vale a rotina-modelo (ROTINA_HORAS).
 */
window.PLANO = (function () {
  const PROVA = '2027-03-07';

  // Disciplinas e tipos de tarefa. "estudo: true" = conteúdo novo que gera revisões (1, 7 e 30 dias).
  const DISC = {
    esp:   { nome: 'Específicos',              curto: 'Esp',   estudo: true },
    compl: { nome: 'Complementares (legislação)', curto: 'Compl', estudo: true },
    port:  { nome: 'Língua Portuguesa',        curto: 'Port',  estudo: true },
    rlm:   { nome: 'Raciocínio Lógico e Matemática', curto: 'RLM', estudo: true },
    info:  { nome: 'Noções de Informática',    curto: 'Info',  estudo: true },
    red:   { nome: 'Redação (discursiva)',     curto: 'Redação' },
    quest: { nome: 'Questões e caderno de erros', curto: 'Questões' },
    rev:   { nome: 'Revisão',                  curto: 'Revisão' },
    sim:   { nome: 'Simulado',                 curto: 'Simulado' },
    adm:   { nome: 'Organização e prazos',     curto: 'Prazo' },
    folga: { nome: 'Folga',                    curto: 'Folga' },
    desc:  { nome: 'Descanso',                 curto: 'Descanso' },
    prova: { nome: 'Prova',                    curto: 'Prova' },
  };

  // Rotina semanal-modelo (cerca de 17 h por semana). Índice: 0 = domingo.
  const ROTINA_HORAS = [1.5, 2.5, 2, 2.5, 2.5, 2, 4];
  const ROTINA = [
    { dia: 'Segunda', horas: '2h30', o: 'Específicos, tópico da semana.' },
    { dia: 'Terça',   horas: '2h',   o: 'Português, com teoria e cerca de 15 questões.' },
    { dia: 'Quarta',  horas: '2h30', o: 'Legislação (complementares).' },
    { dia: 'Quinta',  horas: '2h30', o: 'Específicos, continuação do tópico ou questões.' },
    { dia: 'Sexta',   horas: '2h',   o: 'Raciocínio Lógico/Matemática e Informática, alternando.' },
    { dia: 'Sábado',  horas: '4h',   o: 'Bloco de 60 a 80 questões Certo/Errado dos assuntos da semana e das anteriores, mais caderno de erros e revisão.' },
    { dia: 'Domingo', horas: '1h30', o: '1 texto discursivo manuscrito, revisão leve e descanso.' },
  ];

  const d = (data, disc, texto, horas) => ({ data, disc: disc.split('+'), texto, horas });

  const FASES = [
    { id: 'f0', nome: 'Preparação', periodo: '02 a 06/12', resumo: 'Inscrição, material, caderno de erros e diagnóstico.' },
    { id: 'f1', nome: 'Fase 1 · Primeira passada no edital', periodo: '07/12 a 31/01', resumo: 'Ver todo o conteúdo uma vez, com questões no sábado e 1 redação por semana.' },
    { id: 'f2', nome: 'Fase 2 · Aprofundamento e questões', periodo: '01 a 21/02', resumo: 'Baterias de questões, revisão ativa, 2 redações por semana e Simulado 1.' },
    { id: 'f3', nome: 'Fase 3 · Reta final', periodo: '22/02 a 07/03', resumo: 'Atacar lacunas, Simulado 2 em condições reais, revisão leve e descanso.' },
  ];

  // metaQ = questões na semana; metaRed = redações na semana; reduzida = carga a ~70%.
  const SEMANAS = [
    { n: 0, fase: 'f0', titulo: 'Preparação', periodo: '02 a 06/12', metaQ: 60, metaRed: 1,
      foco: ['Inscrição feita e isenção conferida', 'Edital e leis salvos', 'Caderno de erros montado', 'Diagnóstico de 60 itens corrigido'],
      dias: [
        d('2026-12-02', 'adm', 'Abrir o sistema da Quadrix e fazer a inscrição. Ver se cabe pedir isenção. Salvar edital e leis.', 2),
        d('2026-12-03', 'adm+quest', 'Último dia para pedir isenção (até 18h). Montar o caderno de erros. Diagnóstico, parte 1: 30 itens.', 2),
        d('2026-12-04', 'quest', 'Diagnóstico, parte 2: mais 30 itens. Corrigir e anotar onde errou mais.', 2),
        d('2026-12-05', 'adm', 'Ler o edital inteiro com marca-texto. Ajustar o peso das disciplinas ao diagnóstico.', 3),
        d('2026-12-06', 'red', 'Redação diagnóstica, tema livre dos blocos 1 a 3. Descanso.', 1.5),
      ] },
    { n: 1, fase: 'f1', titulo: 'Semana 1', periodo: '07 a 13/12', metaQ: 60, metaRed: 1,
      foco: ['Bloco 1: comunicação pública e institucional', 'Ética e princípios do art. 37 da CF', 'Interpretação de textos', 'Informática: conceitos, Microsoft 365, Google Workspace, Windows 11'],
      dias: [
        d('2026-12-07', 'esp', 'Bloco 1: conceitos de comunicação pública e institucional, interesse público, art. 37 §1º da CF, comunicação interna, externa e integrada.'),
        d('2026-12-08', 'port', 'Interpretação de textos, tipos textuais, figuras de linguagem, denotação e conotação.'),
        d('2026-12-09', 'compl', 'Ética no serviço público e princípios do art. 37 da CF.'),
        d('2026-12-10', 'esp', 'Bloco 1: planejamento da comunicação, identidade, imagem e reputação.'),
        d('2026-12-11', 'info', 'Hardware, software, Microsoft 365, Google Workspace, Windows 11.'),
        d('2026-12-12', 'quest', 'Questões dos blocos e temas da semana. Atualizar o caderno de erros.'),
        d('2026-12-13', 'red', 'Redação: comunicação pública e transparência.'),
      ] },
    { n: 2, fase: 'f1', titulo: 'Semana 2', periodo: '14 a 20/12', metaQ: 60, metaRed: 1,
      foco: ['Bloco 2 (parte 1): conteúdo digital e linguagem simples', 'Improbidade administrativa (Lei 8.429/1992)', 'Ortografia, classes de palavras, pronomes', 'RLM: conjuntos, razão, porcentagem, regra de três'],
      dias: [
        d('2026-12-14', 'esp', 'Bloco 2: conteúdo para site, redes e boletins; linguagem simples (Lei 15.263/2025).'),
        d('2026-12-15', 'port', 'Ortografia, classes de palavras, colocação pronominal, significado de palavras.'),
        d('2026-12-16', 'compl', 'Improbidade administrativa, Lei 8.429/1992: atos e sanções.'),
        d('2026-12-17', 'esp', 'Bloco 2: planejamento editorial, comunidades digitais, atendimento nos canais.'),
        d('2026-12-18', 'rlm', 'Conjuntos, razão, proporção, porcentagem, regra de três.'),
        d('2026-12-19', 'quest', 'Questões da semana. Atualizar o caderno de erros.'),
        d('2026-12-20', 'red', 'Redação: linguagem simples.'),
      ] },
    { n: 3, fase: 'f1', titulo: 'Semana 3', periodo: '21 a 27/12', reduzida: 'Natal', metaQ: 40, metaRed: 1,
      foco: ['Bloco 2 (parte 2): indicadores, monitoramento e crise', 'Processo administrativo (Lei 9.784/1999)', 'Coesão, coerência e conectores'],
      dias: [
        d('2026-12-21', 'esp', 'Bloco 2: indicadores (alcance, engajamento, cliques, percepção) e relatórios.'),
        d('2026-12-22', 'port', 'Coesão, coerência, conectores.'),
        d('2026-12-23', 'compl', 'Lei 9.784/1999: princípios, direitos e deveres dos administrados.'),
        d('2026-12-24', 'esp', 'Bloco 2: monitoramento de menções, riscos de imagem, crise (leve).'),
        d('2026-12-25', 'folga', 'Natal, folga.', 0),
        d('2026-12-26', 'quest', 'Questões da semana (40 itens).'),
        d('2026-12-27', 'red', 'Redação: comunicação em situação de crise.'),
      ] },
    { n: 4, fase: 'f1', titulo: 'Semana 4', periodo: '28/12 a 03/01', reduzida: 'virada de ano', metaQ: 40, metaRed: 1,
      foco: ['Bloco 3 (parte 1): responsabilidade editorial e direitos autorais', 'LAI (Lei 12.527/2011), com calma: cai duas vezes', 'Verbos, sintaxe, coordenação e subordinação'],
      dias: [
        d('2026-12-28', 'esp', 'Bloco 3: responsabilidade editorial, verificação de informações, direito de imagem.'),
        d('2026-12-29', 'port', 'Tempos e modos verbais, sintaxe, coordenação e subordinação.'),
        d('2026-12-30', 'compl', 'LAI, Lei 12.527/2011: transparência ativa e passiva, pedidos e prazos.'),
        d('2026-12-31', 'esp', 'Bloco 3: direitos autorais e licenças, Lei 9.610/1998 (leve).'),
        d('2027-01-01', 'folga', 'Ano-Novo, folga.', 0),
        d('2027-01-02', 'quest', 'Questões da semana (40 itens).'),
        d('2027-01-03', 'red', 'Redação: acessibilidade nos conteúdos digitais.'),
      ] },
    { n: 5, fase: 'f1', titulo: 'Semana 5', periodo: '04 a 10/01', metaQ: 60, metaRed: 1,
      foco: ['Bloco 3 (parte 2): LGPD e acessibilidade', 'LGPD completa (Lei 13.709/2018)', 'Concordância, regência e crase', 'Inscrição paga até 12/01'],
      dias: [
        d('2027-01-04', 'esp', 'Bloco 3: LGPD em cadastros, campanhas e canais digitais.'),
        d('2027-01-05', 'port', 'Concordância, regência, crase.'),
        d('2027-01-06', 'compl', 'LGPD, Lei 13.709/2018: princípios, bases legais, direitos dos titulares.'),
        d('2027-01-07', 'esp', 'Bloco 3: acessibilidade, Lei 13.146/2015, eMAG 3.1, WCAG 2.2, texto alternativo, legendas, audiodescrição.'),
        d('2027-01-08', 'info', 'Segurança, senhas, autenticação em dois fatores, nuvem, backup, IA generativa.'),
        d('2027-01-09', 'adm+quest', 'Conferir se a inscrição está paga (inscrição até 11/01, pagamento até 12/01). Depois, questões da semana.'),
        d('2027-01-10', 'red', 'Redação: LGPD em campanhas e cadastros.'),
      ] },
    { n: 6, fase: 'f1', titulo: 'Semana 6', periodo: '11 a 17/01', metaQ: 60, metaRed: 1,
      foco: ['Bloco 4 (área forte, ritmo mais rápido)', 'Lei 9.696/1998 e Lei 14.386/2022 (sistema CONFEF/CREFs)', 'Pontuação e reescrita', 'Análise combinatória e probabilidade'],
      dias: [
        d('2027-01-11', 'esp+adm', 'Último dia de inscrição. Bloco 4: pautas, apuração, fontes, checagem.'),
        d('2027-01-12', 'port+adm', 'Último dia para pagar a inscrição. Pontuação, reescrita, adequação de linguagem.'),
        d('2027-01-13', 'compl', 'Lei 9.696/1998 e alterações da Lei 14.386/2022.'),
        d('2027-01-14', 'esp', 'Bloco 4: notícia, nota, release, artigo, entrevista, roteiro audiovisual, titulação.'),
        d('2027-01-15', 'rlm', 'Análise combinatória e probabilidade.'),
        d('2027-01-16', 'quest', 'Questões da semana. Atualizar o caderno de erros.'),
        d('2027-01-17', 'red', 'Redação: indicadores e tomada de decisão.'),
      ] },
    { n: 7, fase: 'f1', titulo: 'Semana 7', periodo: '18 a 24/01', metaQ: 60, metaRed: 1,
      foco: ['Bloco 5: CMS, SEO, boletins e fluxos', 'Regimento Interno do CONFEF (Resolução 448/2022)', 'Textos multimodais, gráficos e tabelas', 'RLM: proposições e diagramas lógicos'],
      dias: [
        d('2027-01-18', 'esp', 'Bloco 5: CMS e SEO (títulos, descrições, estrutura, links internos).'),
        d('2027-01-19', 'port', 'Textos digitais e multimodais, gráficos e tabelas.'),
        d('2027-01-20', 'compl', 'Regimento Interno, Resolução CONFEF 448/2022, finalidades e estrutura.'),
        d('2027-01-21', 'esp', 'Bloco 5: boletins eletrônicos, testes de versões, fluxos de aprovação, acervos.'),
        d('2027-01-22', 'rlm', 'Proposições, conectivos, diagramas lógicos.'),
        d('2027-01-23', 'quest', 'Questões da semana. Atualizar o caderno de erros.'),
        d('2027-01-24', 'red', 'Redação: verificação de informações e ética editorial.'),
      ] },
    { n: 8, fase: 'f1', titulo: 'Semana 8', periodo: '25 a 31/01', metaQ: 60, metaRed: 1,
      foco: ['Bloco 6: assessoria, imprensa e porta-vozes', 'Revisão corrida de toda a legislação', 'Estatística e matemática financeira', 'Fechar a 1ª passada: lista dos 10 assuntos com mais erros'],
      dias: [
        d('2027-01-25', 'esp', 'Bloco 6: imprensa, porta-vozes, mensagens-chave, perguntas e respostas.'),
        d('2027-01-26', 'port', 'Revisão geral com questões. Hoje sai o resultado preliminar das inscrições.'),
        d('2027-01-27', 'compl', 'Revisão corrida da legislação.'),
        d('2027-01-28', 'esp', 'Bloco 6: projetos, programas, eventos, comunicação interna, campanhas.'),
        d('2027-01-29', 'rlm', 'Estatística, gráficos, tabelas, matemática financeira.'),
        d('2027-01-30', 'quest+rev', 'Fim da primeira passada. Listar os 10 assuntos em que mais errou.'),
        d('2027-01-31', 'red', 'Redação: planejamento da comunicação institucional.'),
      ] },
    { n: 9, fase: 'f2', titulo: 'Semana 9', periodo: '01 a 07/02', metaQ: 120, metaRed: 2,
      foco: ['Baterias Certo/Errado dos Blocos 1, 2 e 3, com resumo de uma página por bloco', 'Questões de improbidade, processo administrativo, LAI e LGPD', 'Pontos fracos do diagnóstico', 'Redação: 2 textos por semana a partir de agora'],
      dias: [
        d('2027-02-01', 'esp', 'Questões dos Blocos 1 e 2 e resumo de uma página.'),
        d('2027-02-02', 'port', '2 blocos de questões.'),
        d('2027-02-03', 'compl', 'Questões de improbidade e processo administrativo.'),
        d('2027-02-04', 'esp+red', 'Questões do Bloco 3 e uma redação extra (50 min).'),
        d('2027-02-05', 'rlm', 'RLM no ponto mais fraco do diagnóstico.'),
        d('2027-02-06', 'quest', 'Questões mistas, 80 itens.'),
        d('2027-02-07', 'red', 'Redação: comunicação pública e transparência.'),
      ] },
    { n: 10, fase: 'f2', titulo: 'Semana 10', periodo: '08 a 14/02', reduzida: 'Carnaval', metaQ: 80, metaRed: 1,
      foco: ['Questões dos Blocos 4, 5 e 6', 'LAI, LGPD e legislação do CONFEF em questões', 'Revisão ativa (flashcards e resumos)'],
      dias: [
        d('2027-02-08', 'folga', 'Carnaval, folga.', 0),
        d('2027-02-09', 'folga', 'Carnaval, folga.', 0),
        d('2027-02-10', 'compl', 'LAI e LGPD em questões.'),
        d('2027-02-11', 'esp', 'Questões dos Blocos 4, 5 e 6.'),
        d('2027-02-12', 'info', 'Informática em questões.'),
        d('2027-02-13', 'rev+quest', 'Revisão ativa com flashcards e resumos, mais 60 itens.'),
        d('2027-02-14', 'red', 'Redação: linguagem simples.'),
      ] },
    { n: 11, fase: 'f2', titulo: 'Semana 11', periodo: '15 a 21/02', metaQ: 200, metaRed: 2,
      foco: ['Revisão do edital inteiro, bloco por bloco, com questões', 'Atenção às pegadinhas Certo/Errado', 'Simulado 1 no sábado (120 itens + redação, 4 h)'],
      dias: [
        d('2027-02-15', 'esp', 'Revisão dos Blocos 1 a 3 com questões.'),
        d('2027-02-16', 'port', 'Questões de nível Quadrix.'),
        d('2027-02-17', 'compl', 'Leis 9.696/1998 e 14.386/2022 e Resolução 448/2022 em questões.'),
        d('2027-02-18', 'esp+red', 'Revisão dos Blocos 4 a 6 e uma redação extra (50 min).'),
        d('2027-02-19', 'rlm+info', 'RLM e Info em questões. Descanso à noite.'),
        d('2027-02-20', 'sim', 'Simulado 1: 120 itens e uma redação, em 4 horas.', 4),
        d('2027-02-21', 'rev', 'Corrigir o simulado e montar a lista de lacunas.'),
      ] },
    { n: 12, fase: 'f3', titulo: 'Semana 12', periodo: '22 a 28/02', metaQ: 200, metaRed: 2,
      foco: ['Atacar as lacunas do Simulado 1 (teoria + questões)', 'Simulado 2 em condições reais', 'Meta: 70% líquido nos específicos'],
      dias: [
        d('2027-02-22', 'esp', 'Lacunas de Específicos (teoria e questões).'),
        d('2027-02-23', 'port', 'Lacunas de Português.'),
        d('2027-02-24', 'compl', 'Lacunas de Complementares.'),
        d('2027-02-25', 'rlm+info+red', 'Lacunas de RLM e Info e uma redação extra (50 min).'),
        d('2027-02-26', 'rev', 'Descanso leve, só revisão do caderno de erros.', 1),
        d('2027-02-27', 'sim', 'Simulado 2, de manhã, em condições reais (4 horas, caneta transparente, folha de respostas, redação manuscrita).', 4),
        d('2027-02-28', 'rev', 'Análise detalhada dos erros do Simulado 2.'),
      ] },
    { n: 13, fase: 'f3', titulo: 'Semana 13 e prova', periodo: '01 a 07/03', metaQ: 0, metaRed: 1,
      foco: ['Revisão leve: resumos, flashcards, caderno de erros, legislação', 'Nada de matéria nova', 'Conferir local de prova (02/03)', 'Descansar e dormir bem'],
      dias: [
        d('2027-03-01', 'rev', 'Revisão de Específicos com resumos e flashcards.', 2),
        d('2027-03-02', 'adm+rev', 'Saem os locais de prova. Conferir o seu e o trajeto. Revisão de Complementares.', 2),
        d('2027-03-03', 'rev+red', 'Revisão de Português, RLM e Informática. 1 redação.', 2.5),
        d('2027-03-04', 'rev', 'Última passada na legislação e nos resumos. Sem matéria nova.', 2),
        d('2027-03-05', 'desc', 'Descanso. Separar documento, caneta transparente e lanche.', 0),
        d('2027-03-06', 'desc', 'Descanso total. Dormir cedo.', 0),
        d('2027-03-07', 'prova', 'PROVA, no turno da manhã. Você estudou para isto.', 0),
      ] },
  ];

  // Horas padrão: rotina-modelo; semanas reduzidas a ~70%.
  SEMANAS.forEach((s) => s.dias.forEach((dia) => {
    if (dia.horas == null) {
      const base = ROTINA_HORAS[new Date(dia.data + 'T12:00:00').getDay()];
      dia.horas = s.reduzida ? Math.round(base * 0.7 * 2) / 2 : base;
    }
    dia.semana = s.n;
  }));

  const DATAS = [
    { data: '2026-12-02', fim: '2026-12-03', texto: 'Pedido de isenção da taxa (até 18h do dia 03)' },
    { data: '2026-12-02', fim: '2027-01-11', texto: 'Inscrições' },
    { data: '2027-01-12', texto: 'Último dia para pagar a inscrição' },
    { data: '2027-01-26', texto: 'Resultado preliminar das inscrições homologadas' },
    { data: '2027-03-02', texto: 'Divulgação dos locais e horários de prova' },
    { data: '2027-03-07', texto: 'Aplicação das provas (Analista de Comunicação: manhã)', destaque: true },
    { data: '2027-03-08', texto: 'Gabarito preliminar' },
    { data: '2027-03-09', fim: '2027-03-10', texto: 'Recursos contra o gabarito' },
    { data: '2027-03-31', texto: 'Gabarito definitivo e resultado preliminar da objetiva' },
    { data: '2027-04-09', texto: 'Relação dos aprovados para correção da discursiva' },
    { data: '2027-04-20', texto: 'Resultado preliminar da discursiva' },
    { data: '2027-04-29', texto: 'Resultado definitivo da discursiva' },
  ];

  // Conteúdo programático (item 18 do edital). area: bas = básicos, comp = complementares, esp = específicos.
  const EDITAL = [
    { id: 'port', area: 'bas', disc: 'port', nome: 'Língua Portuguesa', topicos: [
      'Compreensão e interpretação de textos variados, digitais (e-mails, redes) e multimodais (gráficos, tabelas)',
      'Tipos textuais, figuras de linguagem, denotação e conotação',
      'Ortografia oficial; significado de palavras (sinônimos, antônimos)',
      'Classes de palavras e colocação de pronomes',
      'Coesão, coerência e conectores',
      'Tempos e modos verbais',
      'Estrutura de orações e períodos; coordenação e subordinação',
      'Concordância verbal e nominal',
      'Regência verbal e nominal e crase',
      'Pontuação',
      'Reescrita de frases e textos; adequação da linguagem a diferentes contextos',
    ] },
    { id: 'rlm', area: 'bas', disc: 'rlm', nome: 'Raciocínio Lógico e Matemática', topicos: [
      'Conjuntos numéricos; razão, proporção, porcentagem',
      'Regra de três simples e composta',
      'Funções e equações de 1º e 2º graus',
      'Progressões aritmética e geométrica',
      'Análise combinatória (arranjos, combinações, permutações)',
      'Noções de probabilidade',
      'Estruturas lógicas e argumentação (dedução, indução)',
      'Diagramas lógicos; proposições e conectivos',
      'Estatística básica (média, moda, mediana); gráficos e tabelas',
      'Matemática financeira: juros simples e compostos; descontos e taxas',
    ] },
    { id: 'info', area: 'bas', disc: 'info', nome: 'Noções de Informática', topicos: [
      'Hardware, software e periféricos',
      'Editores de texto, planilhas e apresentações (Microsoft 365 e Google Workspace)',
      'Noções de Windows 11',
      'Redes, internet e intranet; navegadores (Chrome, Firefox, Edge); e-mail e busca',
      'Organização de arquivos e pastas; nuvem (OneDrive e Google Drive)',
      'Vírus, golpes, antivírus e firewall; senhas e autenticação em dois fatores; backup',
      'IA generativa: conceitos, aplicações e uso responsável',
    ] },
    { id: 'compl', area: 'comp', disc: 'compl', nome: 'Legislação e Ética na Administração Pública', topicos: [
      'Ética no setor público e conduta profissional; princípios do art. 37 da CF',
      'Improbidade administrativa (Lei 8.429/1992): atos e sanções',
      'Processo administrativo (Lei 9.784/1999): princípios, direitos e deveres, instrução, motivação, decisão e recursos',
      'LAI (Lei 12.527/2011): transparência ativa e passiva, pedidos, prazos, recursos, restrições',
      'LGPD (Lei 13.709/2018): conceitos, princípios, bases legais, direitos, poder público, segurança',
      'Lei 9.696/1998 e Lei 14.386/2022: profissão, registro, fiscalização, CONFEF e CREFs',
      'Regimento Interno do CONFEF (Resolução 448/2022): finalidades, estrutura e órgãos',
    ] },
    { id: 'b1', area: 'esp', disc: 'esp', nome: 'Bloco 1 · Comunicação pública e institucional', topicos: [
      'Conceitos, finalidades e interesse público; princípio da publicidade (CF, art. 37, caput e §1º)',
      'Comunicação interna, externa e integrada',
      'Planejamento: diagnóstico, objetivos, públicos, mensagens, canais, cronogramas e indicadores',
      'Identidade, imagem e reputação; posicionamento e identidade visual',
    ] },
    { id: 'b2', area: 'esp', disc: 'esp', nome: 'Bloco 2 · Comunicação digital e monitoramento', topicos: [
      'Conteúdo para sites, redes e boletins; linguagem simples (Lei 15.263/2025)',
      'Planejamento editorial, comunidades digitais e atendimento nos canais',
      'Indicadores (alcance, engajamento, cliques, percepção); relatórios e recomendações',
      'Monitoramento de menções, riscos de imagem e comunicação em crise',
    ] },
    { id: 'b3', area: 'esp', disc: 'esp', nome: 'Bloco 3 · Ética, direitos e acessibilidade', topicos: [
      'Responsabilidade editorial, verificação de informações e direito de imagem',
      'Direitos autorais e licenças (Lei 9.610/1998)',
      'Proteção de dados em cadastros, campanhas e canais (LGPD)',
      'Comunicação acessível (Lei 13.146/2015); eMAG 3.1 e WCAG 2.2',
      'Transparência ativa e acesso à informação (LAI)',
    ] },
    { id: 'b4', area: 'esp', disc: 'esp', nome: 'Bloco 4 · Produção e edição de conteúdo', forte: true, topicos: [
      'Pautas, apuração, seleção de fontes e checagem',
      'Notícias, notas, releases, artigos, entrevistas e roteiros audiovisuais',
      'Titulação, organização, revisão e adaptação para formatos e canais',
    ] },
    { id: 'b5', area: 'esp', disc: 'esp', nome: 'Bloco 5 · Gestão editorial e publicação digital', topicos: [
      'CMS: organização, atualização e publicação',
      'SEO: títulos, descrições, estrutura e links internos',
      'Boletins: segmentação, testes de versões, leitura e engajamento',
      'Fluxos de produção, revisão e aprovação; versões e acervos',
    ] },
    { id: 'b6', area: 'esp', disc: 'esp', nome: 'Bloco 6 · Assessoria de comunicação', topicos: [
      'Atendimento à imprensa e porta-vozes: mensagens-chave, perguntas e respostas, entrevistas',
      'Comunicação de projetos, programas e eventos',
      'Comunicação interna, campanhas, guias e orientação de equipes',
    ] },
  ];

  // Prova objetiva: Certo/Errado, +1 certo, −1 errado, 0 branco.
  const PROVA_AREAS = [
    { id: 'bas',  nome: 'Conhecimentos básicos',        itens: 40, minimo: 10 },
    { id: 'comp', nome: 'Conhecimentos complementares', itens: 30, minimo: 8 },
    { id: 'esp',  nome: 'Conhecimentos específicos',    itens: 50, minimo: 12 },
  ];
  const MINIMO_TOTAL = 34;
  const META_ESP = 0.7; // 70% líquido nos específicos até o Simulado 2 (sugestão do plano)

  const TEMAS_REDACAO = [
    'Comunicação pública e transparência',
    'Linguagem simples',
    'Comunicação em situação de crise',
    'Acessibilidade nos conteúdos digitais',
    'LGPD em campanhas e cadastros',
    'Indicadores e tomada de decisão',
    'Verificação de informações e ética editorial',
    'Planejamento da comunicação institucional',
  ];

  const CHECKLIST_PROVA = [
    'Conferi o local e o horário da prova (sai em 02/03)',
    'Planejei o trajeto e o horário de saída',
    'Documento oficial com foto separado',
    'Caneta esferográfica azul ou preta, de material transparente (levar 2)',
    'Lanche e água em embalagem transparente',
    'Roupa confortável e agasalho separados',
    'Dormi bem na sexta e no sábado',
  ];

  return { PROVA, DISC, ROTINA, FASES, SEMANAS, DATAS, EDITAL, PROVA_AREAS, MINIMO_TOTAL, META_ESP, TEMAS_REDACAO, CHECKLIST_PROVA };
})();

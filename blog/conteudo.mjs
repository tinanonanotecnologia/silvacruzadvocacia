const civil = "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm";
const processoCivil = "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105compilada.htm";
const cartorios = "https://atos.cnj.jus.br/atos/detalhar/179";
const tjpa = "https://consultas.tjpa.jus.br/consultaunificada/consulta/principal";
const balcao = "https://apps.tjpa.jus.br/bv/balcao.php";

export const areas = {
  familia: { nome: "Direito de Família", icone: "people" },
  trabalho: { nome: "Direito do Trabalho", icone: "scale" },
  civel: { nome: "Direito Civil", icone: "document" },
  criminal: { nome: "Direito Criminal", icone: "shield" },
  consumidor: { nome: "Direito do Consumidor", icone: "cart" },
  imobiliario: { nome: "Direito Imobiliário", icone: "house" },
  empresarial: { nome: "Direito Empresarial", icone: "briefcase" },
  previdenciario: { nome: "Direito Previdenciário", icone: "people" },
};

export const artigos = [
  {
    slug: "divorcio-em-belem",
    imagemAlt: "Duas alianças de prata e uma caneta sobre documentos para divórcio em cartório.",
    tituloBusca: "Como fazer o divórcio em cartório em Belém",
    area: "familia",
    titulo: "Como fazer o divórcio em Belém e o que levar ao cartório",
    resumo: "Entenda quando o divórcio pode ser feito em cartório, como tratar guarda e partilha e quais documentos reunir em Belém ou Ananindeua.",
    abertura: "Se você está organizando um divórcio em Belém ou Ananindeua, comece conferindo se há acordo, se existem filhos menores ou incapazes e se há bens a partilhar. As respostas ajudam a definir o caminho e a reunir os documentos desde o início.",
    secoes: [
      ["Quando o divórcio pode ser feito em cartório?", `
        <p>O divórcio consensual pode ser formalizado em escritura pública com assistência de advogada ou advogado, desde que os requisitos sejam atendidos. A regra do Conselho Nacional de Justiça permite a livre escolha do tabelionato de notas. Por isso, o critério territorial do processo judicial não determina em qual tabelionato lavrar a escritura.</p>
        <p>Se houver filhos menores ou incapazes, a escritura pode ser feita quando guarda, convivência e alimentos desses filhos já estiverem resolvidos judicialmente, desde que os demais requisitos sejam cumpridos. O tabelionato precisa receber a comprovação da solução judicial.</p>`],
      ["Quando o processo judicial é necessário?", `
        <p>Se uma pessoa discorda das condições, ou se há questões sobre filhos menores ainda pendentes, o caminho judicial pode ser necessário. Em um mesmo caso, a dissolução do casamento e a discussão sobre patrimônio podem seguir momentos diferentes. O Código Civil admite o divórcio sem partilha prévia dos bens.</p>
        <p>Para confirmar a unidade judicial, consulte os canais do TJPA. No processo judicial, a competência depende das circunstâncias previstas no Código de Processo Civil. Belém e Ananindeua têm unidades próprias, e a escolha depende do caso.</p>`],
      ["Quais documentos vale reunir primeiro?", `
        <ul><li>Certidão de casamento e documentos de identificação das partes.</li><li>Certidões de nascimento dos filhos e decisões ou acordos homologados sobre guarda, convivência e pensão, quando existirem.</li><li>Pacto antenupcial, se houver, e relação de bens e dívidas com comprovantes, matrículas e dados de financiamentos.</li></ul>
        <p>Para cada bem, anote a data de aquisição, quem aparece no registro e como ocorreu o pagamento. Essa organização ajuda a aplicar o regime de bens ao patrimônio concreto. Depois da escritura ou decisão, confira a averbação no registro civil e a atualização dos registros patrimoniais cabíveis.</p>`],
    ],
    perguntas: [
      ["Preciso esperar um ano para me divorciar?", "A Constituição permite o divórcio independentemente de prazo mínimo de casamento ou de separação prévia."],
      ["O divórcio encerra automaticamente a pensão dos filhos?", "A pensão tem tratamento próprio. A obrigação segue o que foi decidido ou formalizado e pode ser discutida em procedimento próprio se as circunstâncias mudarem."],
    ],
    fontes: [["Resolução CNJ nº 35/2007, texto compilado", cartorios], ["Código Civil, arts. 1.571 e 1.581", civil], ["Emenda Constitucional nº 66/2010", "https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc66.htm"], ["Balcão Virtual do TJPA", balcao]],
    relacionados: ["pensao-alimenticia-em-belem", "inventario-em-belem"],
  },
  {
    slug: "usucapiao-em-belem",
    imagemAlt: "Chaves de um imóvel sobre uma planta, em referência aos documentos de usucapião.",
    tituloBusca: "Como funciona a usucapião em Belém",
    area: "imobiliario",
    titulo: "Quando a usucapião pode regularizar um imóvel em Belém",
    resumo: "Veja quando a usucapião pode regularizar a propriedade em Belém, quais provas de posse reunir e como funcionam a via judicial e a extrajudicial.",
    abertura: "Quem mora há anos em um imóvel em Belém e tem contas em seu nome pode ter boas provas de ocupação. A usucapião, porém, depende da modalidade aplicável, da natureza do imóvel e de como a posse foi exercida. O primeiro passo é identificar o imóvel e reconstruir a história dessa posse.",
    secoes: [
      ["Prazo e requisitos dependem da modalidade", `
        <p>Na usucapião extraordinária, o art. 1.238 do Código Civil prevê, em regra, 15 anos de posse como dono, contínua e sem oposição. O prazo pode cair para 10 anos quando a pessoa estabelece moradia habitual no imóvel ou realiza obras ou serviços de caráter produtivo, observados os requisitos legais.</p>
        <p>A usucapião especial urbana tem critérios próprios. O art. 1.240 prevê cinco anos, área urbana de até 250 m², uso para moradia e ausência de outro imóvel urbano ou rural em nome da pessoa, entre outras condições. O mesmo direito não pode ser reconhecido mais de uma vez ao mesmo possuidor por essa modalidade. Bens públicos não podem ser adquiridos por usucapião.</p>`],
      ["Como montar um histórico da posse", `
        <p>Comece com documentos que indiquem <strong>quem ocupou, desde quando e em quais condições</strong>. Contas antigas, carnês de IPTU, recibos de obras, fotos datadas e documentos de transmissões da posse podem ajudar. Identifique vizinhos ou outras pessoas com conhecimento direto da ocupação.</p>
        <p>Peça a matrícula ou a informação registral disponível e compare a área efetivamente ocupada com a descrição. Cadastro municipal, matrícula e propriedade são coisas distintas. Também importa saber se a posse começou com aluguel, comodato ou mera permissão, pois a ocupação nessas condições, por si só, não preenche os requisitos da usucapião.</p>`],
      ["Onde regularizar imóvel em Belém ou Ananindeua", `
        <p>Na via extrajudicial, o pedido é apresentado, com representação por advogado, ao Registro de Imóveis responsável pela área. A Lei de Registros Públicos prevê ata notarial, planta, memorial descritivo e documentos sobre a posse, além das demais exigências aplicáveis. O imóvel em Belém ou em Ananindeua deve ser identificado pela circunscrição registral competente.</p>
        <p>Se houver controvérsia, impugnação ou inadequação do caminho registral, cabe avaliar a via judicial. Se existir contrato de compra e venda quitado, também vale investigar se a transferência ou a adjudicação compulsória é mais adequada à origem do problema.</p>`],
    ],
    perguntas: [
      ["Pagar IPTU torna a pessoa proprietária?", "O pagamento pode integrar o conjunto de provas. O reconhecimento da propriedade depende da modalidade, dos demais requisitos e do procedimento adequado."],
      ["A ata notarial reconhece a propriedade?", "A ata documenta fatos e elementos de prova. O reconhecimento da usucapião ocorre no procedimento registral ou judicial."],
    ],
    fontes: [["Código Civil, arts. 1.238 a 1.244", civil], ["Lei de Registros Públicos, art. 216-A", "https://www.planalto.gov.br/ccivil_03/leis/l6015compilada.htm"], ["Constituição Federal, art. 183, § 3º", "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm"]],
    relacionados: ["inventario-em-belem", "cobranca-de-divida-em-belem"],
  },
  {
    slug: "rescisao-trabalhista-em-belem",
    imagemAlt: "Calculadora, caneta e folhas usadas para conferir verbas da rescisão trabalhista.",
    tituloBusca: "Como conferir a rescisão trabalhista em Belém",
    area: "trabalho",
    titulo: "Como conferir as verbas da rescisão trabalhista em Belém",
    resumo: "Saiba como conferir a rescisão trabalhista, quais verbas variam conforme o desligamento e o que comparar no termo de rescisão e no FGTS.",
    abertura: "A data do fim do contrato e o motivo do desligamento são os primeiros dados a conferir em uma rescisão trabalhista. Para quem trabalha em Belém ou em outro município da região, as regras gerais são federais, mas a convenção coletiva aplicável pode prever direitos específicos da categoria.",
    secoes: [
      ["Quais valores dependem do tipo de desligamento?", `
        <p>Na dispensa sem justa causa, podem entrar no cálculo o saldo de salário, o aviso-prévio, o décimo terceiro proporcional, férias adquiridas e proporcionais com adicional de um terço e indenização de 40% do FGTS. O saque do FGTS e o seguro-desemprego seguem as regras e requisitos próprios de cada benefício.</p>
        <p>No pedido de demissão, a multa de 40% e o seguro-desemprego não se aplicam pelo simples desligamento. A ausência de cumprimento do aviso pode gerar desconto quando cabível. Na rescisão por acordo prevista no art. 484-A da CLT, há redução do aviso, se indenizado, e da indenização do FGTS, de acordo com a lei. A modalidade escolhida altera o resultado da conferência.</p>`],
      ["Quanto tempo a empresa tem para pagar?", `
        <p>O art. 477, § 6º, da CLT estabelece até dez dias contados do término do contrato para o pagamento dos valores do termo de rescisão e a entrega dos documentos pertinentes. Confira a data indicada no termo e a data em que o valor entrou na conta. Situações como divergência sobre o término contratual exigem análise dos documentos.</p>
        <p>O termo deve discriminar cada parcela. Vale comparar a remuneração usada no cálculo com contracheques, comissões, adicionais e registros de ponto. Sempre que possível, guarde também o extrato analítico do FGTS e o comprovante do depósito da rescisão.</p>`],
      ["O que levar para conferir uma rescisão no Pará?", `
        <ul><li>Termo de Rescisão do Contrato de Trabalho, comunicação de desligamento e aviso-prévio.</li><li>Carteira de Trabalho Digital, contracheques, ponto, recibos de férias e extrato do FGTS.</li><li>Convenção ou acordo coletivo, se disponível, e comprovantes de pagamento.</li></ul>
        <p>Se já houver processo na Justiça do Trabalho do Pará, use os canais do TRT da 8ª Região para localizar o andamento. Para entender uma divergência, descreva o item do termo que está em discussão, o mês e o documento que demonstra a diferença.</p>`],
    ],
    perguntas: [
      ["Assinar o termo impede a revisão das verbas?", "A CLT limita a quitação do termo às parcelas discriminadas. O efeito de eventual acordo específico depende de sua forma e de seu conteúdo."],
      ["Qual é o prazo para apresentar uma reclamação trabalhista?", "A regra geral é de até dois anos após a extinção do vínculo, podendo a pretensão alcançar, em regra, os cinco anos anteriores ao ajuizamento. Há situações específicas que merecem avaliação."],
    ],
    fontes: [["CLT, arts. 11, 477, 484-A e 487", "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm"], ["Lei do FGTS, art. 18", "https://www.planalto.gov.br/ccivil_03/leis/l8036compilada.htm"], ["Tribunal Regional do Trabalho da 8ª Região", "https://www.trt8.jus.br/"]],
    relacionados: ["auxilio-acidente-em-belem", "cobranca-de-divida-em-belem"],
  },
  {
    slug: "pensao-alimenticia-em-belem",
    imagemAlt: "Mãos organizam recibos de despesas da criança junto a um calendário para calcular a pensão alimentícia.",
    tituloBusca: "Como pedir pensão alimentícia em Belém",
    area: "familia",
    titulo: "Como pedir, revisar ou cobrar pensão alimentícia em Belém",
    resumo: "Entenda como se define a pensão alimentícia, quais provas ajudam e quando cabe pedido inicial, revisão ou cobrança de parcelas em atraso.",
    abertura: "Um pedido de pensão alimentícia em Belém costuma começar pela organização das despesas de quem precisa receber e dos elementos sobre a renda de quem pode contribuir. Quando já existe uma decisão ou um acordo formalizado, vale identificar se a situação pede revisão do valor ou cobrança de parcelas vencidas.",
    secoes: [
      ["Como é definido o valor da pensão?", `
        <p>O Código Civil orienta que os alimentos sejam fixados de forma proporcional às necessidades de quem pede e aos recursos de quem deve pagar. A lei não prevê um percentual universal. Despesas ordinárias, frequência dos gastos e condições de contribuição das pessoas responsáveis ajudam a contextualizar o pedido.</p>
        <p>Monte uma tabela breve com alimentação, moradia, educação, transporte, saúde e demais despesas pertinentes. Separe valores mensais de gastos ocasionais e guarde recibos. Quando houver renda informal, elementos legítimos sobre atividade profissional e rendimentos conhecidos podem servir para instruir a discussão.</p>`],
      ["Pedido inicial, revisão ou cobrança?", `
        <ul><li><strong>Pedido inicial.</strong> Serve para fixar uma obrigação. A Lei de Alimentos permite a fixação de alimentos provisórios, conforme a situação apresentada ao juízo.</li><li><strong>Revisão.</strong> Cabe avaliar quando a necessidade de quem recebe ou a condição financeira de quem paga mudou de forma relevante. Reúna documentos que permitam comparar o antes e o depois.</li><li><strong>Cobrança.</strong> Se já existe título e há atraso, liste as parcelas com datas, valores e pagamentos parciais. A forma de execução varia conforme o título e as parcelas cobradas.</li></ul>
        <p>Enquanto não houver decisão ou formalização válida de uma mudança, a obrigação existente segue como referência. Em especial, alteração de renda ou desemprego precisa ser examinada no procedimento adequado.</p>`],
      ["Qual unidade consultar em Belém ou Ananindeua?", `
        <p>Na ação em que se pedem alimentos, o CPC prevê, como regra, o foro de domicílio ou residência de quem os pede. Guarde o comprovante de residência e confira a unidade do TJPA que corresponde à situação. Se já houver processo, use o número dos autos para consultar a unidade responsável, observadas as restrições do segredo de justiça.</p>`],
    ],
    perguntas: [
      ["A pensão termina automaticamente aos 18 anos?", "O cancelamento da pensão de filho que atingiu a maioridade depende de decisão judicial com contraditório, conforme a Súmula 358 do STJ."],
      ["Guarda compartilhada elimina a pensão?", "A guarda trata das responsabilidades e da convivência. O dever de contribuir para o sustento pode permanecer, conforme as necessidades e os recursos envolvidos."],
    ],
    fontes: [["Código Civil, arts. 1.694 a 1.699", civil], ["Lei 5.478/1968, art. 4º", "https://www.planalto.gov.br/ccivil_03/leis/l5478.htm"], ["Código de Processo Civil, arts. 53 e 528 a 533", processoCivil], ["Pesquisa de súmulas do STJ — Súmula 358", "https://scon.stj.jus.br/SCON/sumstj/"]],
    relacionados: ["divorcio-em-belem", "inventario-em-belem"],
  },
  {
    slug: "intimacao-para-depor-em-belem",
    imagemAlt: "Envelope aberto com uma folha e um celular ilustram a conferência de uma intimação para depor.",
    tituloBusca: "O que fazer após uma intimação em Belém",
    area: "criminal",
    titulo: "O que fazer ao receber uma intimação para depor em Belém",
    resumo: "Entenda como verificar uma intimação em Belém, quais dados guardar e as diferenças entre comparecer como testemunha, vítima ou investigado.",
    abertura: "Receber uma intimação para depor em Belém exige identificar quem convocou, quando será o ato e em que condição você foi chamado. Esses dados permitem confirmar a autenticidade da comunicação e entender quais deveres e garantias se aplicam.",
    secoes: [
      ["Confirme a origem e os dados do ato", `
        <p>Guarde a comunicação completa e procure nome do órgão, unidade ou autoridade responsável, data, horário, local ou link oficial e número de referência, quando informado. Verifique os dados por canal oficial encontrado de forma independente. Uma comunicação que menciona um tribunal ou delegacia pode ser falsa mesmo quando contém nomes e brasões.</p>
        <p>Se a comunicação for judicial, a consulta do TJPA pode ajudar quando houver processo público. Investigações e processos sob sigilo podem não aparecer na pesquisa aberta. Nesses casos, a ausência de resultado na internet não resolve a dúvida sobre a autenticidade.</p>`],
      ["O que muda conforme a condição de quem depõe?", `
        <p>A testemunha tem, em regra, dever de comparecer quando regularmente intimada e de dizer a verdade sobre o que sabe. O Código de Processo Penal prevê exceções e restrições, como hipóteses de parentesco e dever de sigilo profissional. A vítima pode ser ouvida para explicar as circunstâncias do fato e indicar informações relevantes.</p>
        <p>A pessoa investigada ou acusada tem direito ao silêncio e a assistência jurídica. A definição do papel importa quando a comunicação usa termos genéricos como “prestar esclarecimentos”, porque as obrigações de uma testemunha são diferentes das garantias de uma pessoa investigada.</p>`],
      ["Como organizar as informações para o depoimento", `
        <p>Leve a intimação e o documento de identificação solicitado pela unidade. Separe os registros legítimos relacionados aos fatos, como mensagens ou documentos recebidos, mantendo os originais. Ao recordar o ocorrido, distinga o que viu ou ouviu diretamente daquilo que foi contado por outra pessoa.</p>
        <p>Se você estiver impossibilitado de comparecer, comunique a unidade responsável pelo canal oficial assim que possível e pergunte como justificar. A simples troca de mensagens com um intermediário não substitui a confirmação oficial de eventual remarcação.</p>`],
    ],
    perguntas: [
      ["Intimação por mensagem significa golpe?", "O formato, por si só, não confirma nem invalida a comunicação. Confirme com a unidade indicada usando um canal oficial consultado separadamente."],
      ["Posso falar com um advogado antes do depoimento?", "A orientação jurídica pode esclarecer sua condição no ato e os direitos aplicáveis. Para a pessoa investigada ou acusada, a assistência jurídica é uma garantia relevante."],
    ],
    fontes: [["Código de Processo Penal, arts. 186, 201, 203 e 206 a 218", "https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689compilado.htm"], ["Consulta Processual do TJPA", tjpa], ["Balcão Virtual do TJPA", balcao]],
    relacionados: ["cobranca-de-divida-em-belem", "compra-online-em-belem"],
  },
  {
    slug: "auxilio-acidente-em-belem",
    imagemAlt: "Trabalhador com uma órtese no punho junto a documentos médicos, em referência ao auxílio-acidente.",
    tituloBusca: "Como pedir auxílio-acidente em Belém",
    area: "previdenciario",
    titulo: "Quem pode receber auxílio-acidente em Belém e como pedir",
    resumo: "Veja os requisitos do auxílio-acidente do INSS, quais documentos ajudam a demonstrar a sequela e como acompanhar o pedido no Pará.",
    abertura: "O auxílio-acidente é um benefício indenizatório do INSS. Ele pode ser devido quando, depois da consolidação das lesões de um acidente, fica uma sequela que reduz a capacidade para a atividade que o segurado exercia habitualmente. Para quem vive em Belém, os requisitos são os mesmos do restante do país.",
    secoes: [
      ["Quem está coberto pelo auxílio-acidente?", `
        <p>O INSS considera a categoria e a qualidade de segurado na época do acidente. A cobertura alcança empregados urbanos e rurais, trabalhadores avulsos, segurados especiais e empregados domésticos nas hipóteses legais. Contribuinte individual e segurado facultativo, nessa condição, ficam fora das categorias abrangidas. O benefício dispensa carência.</p>
        <p>O acidente pode ocorrer no trabalho ou fora dele. O ponto central é a ligação entre o acidente, a sequela consolidada e a redução funcional para o trabalho habitual. Uma lesão com recuperação integral e uma lesão que deixa limitações permanentes têm efeitos previdenciários diferentes.</p>`],
      ["Como documentar a redução da capacidade", `
        <ul><li>Reúna exames, laudos, prontuários e relatórios que indiquem datas e evolução da lesão.</li><li>Descreva as tarefas realizadas antes do acidente e quais ficaram mais difíceis após a recuperação.</li><li>Guarde registros do vínculo, comunicações sobre o acidente e decisões anteriores do INSS, se houver.</li></ul>
        <p>Por exemplo, em uma ocupação com movimentação frequente de carga, um relatório que descreve perda de força ou limitação de movimento ajuda a relacionar a sequela às tarefas. A avaliação do INSS analisa o conjunto de informações e a perícia médica.</p>`],
      ["Onde pedir e acompanhar em Belém ou Ananindeua", `
        <p>Consulte a ficha oficial do serviço para iniciar o pedido pelo canal informado pelo INSS. A Central 135 orienta sobre a solicitação. Guarde o protocolo e acompanhe as exigências, a perícia e a decisão em “Consultar Pedidos”, no Meu INSS. Quando houver ato presencial, siga a data e a unidade indicadas na convocação.</p>
        <p>Se o pedido for negado, leia o motivo registrado. Uma decisão sobre categoria ou qualidade de segurado demanda documentos diferentes de uma negativa baseada na avaliação da sequela.</p>`],
    ],
    perguntas: [
      ["Quem recebe auxílio-acidente pode continuar trabalhando?", "Sim. De natureza indenizatória, o benefício admite a continuidade do trabalho e segue regras próprias de acumulação, inclusive a vedação de cumular com aposentadoria."],
      ["É o mesmo que auxílio por incapacidade temporária?", "O auxílio por incapacidade temporária trata de período de incapacidade. O auxílio-acidente trata da redução da capacidade habitual que permanece após a consolidação da lesão."],
    ],
    fontes: [["Lei 8.213/1991, arts. 18, 26 e 86", "https://www.planalto.gov.br/ccivil_03/leis/l8213compilado.htm"], ["INSS — requisitos do auxílio-acidente", "https://www.gov.br/inss/pt-br/direitos-e-deveres/beneficios-por-incapacidade/auxilio-acidente"], ["Portal Gov.br — Solicitar Auxílio-Acidente", "https://www.gov.br/pt-br/servicos/solicitar-auxilio-acidente"]],
    relacionados: ["rescisao-trabalhista-em-belem", "cobranca-de-divida-em-belem"],
  },
  {
    slug: "compra-online-em-belem",
    imagemAlt: "Embalagem de uma compra online aberta ao lado de um celular com ícone de sacola.",
    tituloBusca: "Direitos na compra online em Belém",
    area: "consumidor",
    titulo: "Como resolver atraso ou devolução de compra online em Belém",
    resumo: "Saiba como agir diante de atraso, defeito ou arrependimento em compras pela internet e onde registrar uma reclamação no Pará.",
    abertura: "O primeiro passo diante de um problema com compra pela internet é identificar se houve desistência, atraso de entrega ou produto com defeito. Cada situação aciona regras diferentes do Código de Defesa do Consumidor. Em Belém e Ananindeua, o Procon Pará também oferece canais para registrar reclamações.",
    secoes: [
      ["Quando valem os sete dias de arrependimento?", `
        <p>Nas contratações feitas fora do estabelecimento, como compras pela internet, o art. 49 do CDC permite desistir em até sete dias contados da assinatura ou do recebimento do produto ou serviço, conforme o caso. Em compras de produtos entregues em casa, o recebimento é a referência usual. A desistência dentro do prazo pode ocorrer mesmo sem defeito.</p>
        <p>Envie o pedido pelo canal oficial do vendedor, anote o protocolo e mantenha a confirmação. O reembolso do arrependimento inclui os valores pagos e a devolução deve ocorrer sem custo para o consumidor. Guarde o comprovante de postagem ou de coleta.</p>`],
      ["Atraso e produto com vício seguem regras próprias", `
        <p>Se o vendedor descumprir a oferta, o art. 35 permite escolher entre exigir o cumprimento, aceitar produto ou serviço equivalente ou rescindir o contrato com restituição do que foi pago, nos termos da lei. Preserve o anúncio e a data de entrega prometida.</p>
        <p>Quando o problema é um vício do produto, os prazos gerais para reclamar são 30 dias para produtos não duráveis e 90 para duráveis. Em vício oculto, a contagem começa quando o defeito se evidencia. O prazo para o fornecedor sanar o vício é outra regra, em geral de até 30 dias, com exceções previstas no art. 18, como a do produto essencial.</p>`],
      ["Como registrar a reclamação em Belém ou Ananindeua", `
        <p>Organize número do pedido, nota fiscal, comprovante do pagamento, prazo prometido, fotos e protocolos em ordem cronológica. Na reclamação, descreva o problema e indique a solução escolhida. O Procon Pará lista unidades nos dois municípios. O Consumidor.gov.br permite registrar reclamações contra empresas participantes.</p>`],
    ],
    perguntas: [
      ["Comprei em marketplace. A quem comunico?", "Registre a ocorrência pelos canais do vendedor e da plataforma quando ela participou da compra. Guarde os dois protocolos. A responsabilidade de cada participante depende de como a operação foi realizada."],
      ["Uma política interna de troca elimina direitos legais?", "A política comercial pode oferecer condições adicionais. As garantias previstas no CDC seguem aplicáveis às relações de consumo abrangidas pela lei."],
    ],
    fontes: [["Código de Defesa do Consumidor, arts. 18, 26, 35 e 49", "https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm"], ["Decreto 7.962/2013 — comércio eletrônico", "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm"], ["Procon Pará — locais de atendimento", "https://procon.pa.gov.br/locaisdeatendimento"], ["Consumidor.gov.br", "https://www.consumidor.gov.br/"]],
    relacionados: ["cobranca-de-divida-em-belem", "contratos-empresariais-em-belem"],
  },
  {
    slug: "inventario-em-belem",
    imagemAlt: "Fotografias de família, pastas e uma chave representam os documentos e bens de um inventário.",
    tituloBusca: "Prazo e documentos para inventário em Belém",
    area: "familia",
    titulo: "Como abrir inventário em Belém e preparar a partilha",
    resumo: "Entenda quando abrir inventário, quais documentos reunir e o que muda entre a via judicial e a escritura pública no Pará.",
    abertura: "O inventário organiza quem tem direito à herança, quais bens e dívidas integram o patrimônio da pessoa falecida e como será feita a partilha. Para uma família em Belém ou Ananindeua, reunir certidões e registros cedo ajuda a decidir entre cartório e processo judicial.",
    secoes: [
      ["Qual é o prazo para iniciar o inventário?", `
        <p>O art. 611 do Código de Processo Civil prevê a abertura do inventário em até dois meses da abertura da sucessão, que ocorre com a morte. Esse prazo processual e os prazos tributários estaduais têm fundamentos distintos. Atrasos podem produzir consequências fiscais conforme a legislação aplicável. Reunir os documentos é uma medida inicial mesmo quando há divergência entre familiares.</p>
        <p>Antes de calcular as partes da herança, identifique eventual meação do cônjuge ou companheiro sobrevivente. A meação decorre do regime patrimonial e precisa ser distinguida da parcela recebida por sucessão.</p>`],
      ["Quando o inventário pode ser feito em cartório?", `
        <p>A escritura pública é uma opção quando existe consenso e os requisitos do CNJ são cumpridos, com assistência de advogado. A presença de menor ou incapaz pode admitir a via extrajudicial em hipóteses regulamentadas, com a preservação de sua parte ideal em cada bem e manifestação favorável do Ministério Público. A existência de testamento também tem requisitos próprios, incluindo, nas hipóteses previstas, autorização judicial.</p>
        <p>Se há disputa sobre quem é herdeiro, bens omitidos ou divisão contestada, a via judicial pode ser necessária. Para o inventário judicial, o último domicílio da pessoa falecida é uma referência de competência, com regras subsidiárias previstas no CPC.</p>`],
      ["O que reunir para uma partilha no Pará", `
        <ul><li>Certidão de óbito, identificações e certidões que comprovem parentesco e estado civil.</li><li>Matrículas de imóveis, documentos de veículos, extratos e documentos sobre participações societárias.</li><li>Informações sobre dívidas, financiamentos e eventual testamento.</li></ul>
        <p>Faça uma lista com os dados e a localização de cada bem. Verifique o imposto estadual sobre a transmissão por herança e os documentos exigidos para a apuração, que podem variar segundo a natureza e a localização do patrimônio.</p>`],
    ],
    perguntas: [
      ["Existe um único cartório para todas as famílias de Belém?", "A regra geral da escritura é a livre escolha do tabelião de notas. Depois, os bens sujeitos a registro são atualizados nos órgãos responsáveis, como o Registro de Imóveis da circunscrição do bem."],
      ["Assinar a partilha já atualiza a matrícula de um imóvel?", "A escritura ou o título judicial serve para levar a partilha ao Registro de Imóveis. Confira a nova matrícula após o registro."],
    ],
    fontes: [["Código de Processo Civil, arts. 48, 610 e 611", processoCivil], ["Código Civil, art. 1.784", civil], ["Resolução CNJ nº 35/2007, texto compilado", cartorios]],
    relacionados: ["usucapiao-em-belem", "divorcio-em-belem"],
  },
  {
    slug: "cobranca-de-divida-em-belem",
    imagemAlt: "Mão confere uma fatura ao lado de outros comprovantes para a cobrança de dívida.",
    tituloBusca: "Como funciona a cobrança de dívida em Belém",
    area: "civel",
    titulo: "Como cobrar uma dívida em Belém e escolher o procedimento",
    resumo: "Saiba como documentar uma dívida, avaliar um acordo e distinguir ação de cobrança, ação monitória e execução no Direito Civil.",
    abertura: "Para avaliar uma cobrança de dívida em Belém, comece pelo documento que explica por que o dinheiro é devido. Um contrato assinado, uma conversa sobre o empréstimo e um título formal podem levar a caminhos processuais diferentes, mesmo quando o valor e o vencimento são iguais.",
    secoes: [
      ["Organize a origem, o valor e o vencimento", `
        <p>Guarde o contrato ou a negociação, o comprovante do pagamento originalmente realizado, os registros de entrega ou prestação e as mensagens sobre o vencimento. Se houve pagamento parcial, faça uma planilha que mostre a evolução do saldo. Em um empréstimo pessoal, um Pix isolado mostra a transferência, mas a conversa ou o recibo podem esclarecer se a quantia era empréstimo, reembolso ou outra operação.</p>
        <p>Em uma proposta de composição, registre valor, vencimentos, forma de pagamento e efeito de cada parcela. Encargos e multa precisam ser conferidos conforme o contrato, a lei e a natureza da relação. A taxa legal mudou com a Lei 14.905/2024 e sua aplicação depende da situação.</p>`],
      ["Qual procedimento pode ser usado?", `
        <ul><li><strong>Ação de cobrança.</strong> Permite discutir a existência e o valor da obrigação a partir das provas do caso.</li><li><strong>Ação monitória.</strong> Pode caber quando há prova escrita da obrigação sem força de título executivo.</li><li><strong>Execução.</strong> Depende de título executivo e de obrigação certa, líquida e exigível, conforme o CPC.</li></ul>
        <p>A forma de assinatura e, em documentos eletrônicos, a possibilidade de verificar integridade também podem influenciar a via processual. A classificação depende do conjunto de documentos.</p>`],
      ["Quais informações locais consultar?", `
        <p>Consulte os canais do TJPA para identificar unidades e verificar se existe processo cadastrado. Competência territorial, valor e matéria ajudam a definir a unidade. Em uma conversa sobre acordo, a conciliação pode facilitar a negociação, desde que as condições sejam claras para as duas partes.</p>`],
    ],
    perguntas: [
      ["Toda dívida prescreve em cinco anos?", "O prazo depende da pretensão e do documento. O Código Civil prevê cinco anos para cobrança de dívidas líquidas constantes de instrumento público ou particular, além de prazos diferentes para outras situações."],
      ["Posso cobrar só com mensagens?", "As mensagens podem integrar a prova. Preserve a conversa completa, o contexto e os comprovantes associados. A suficiência e o procedimento dependem dos elementos disponíveis."],
    ],
    fontes: [["Código Civil, arts. 189, 205, 206, 389 e 406", civil], ["Código de Processo Civil, arts. 700, 783 e 784", processoCivil], ["Lei 14.905/2024 — atualização monetária e juros", "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14905.htm"], ["Balcão Virtual do TJPA", balcao]],
    relacionados: ["contratos-empresariais-em-belem", "compra-online-em-belem"],
  },
  {
    slug: "contratos-empresariais-em-belem",
    imagemAlt: "Duas pessoas revisam as cláusulas de um contrato empresarial antes de assinar.",
    tituloBusca: "Como revisar contratos empresariais em Belém",
    area: "empresarial",
    titulo: "Quais cláusulas revisar em contratos empresariais em Belém",
    resumo: "Confira pontos de um contrato entre empresas em Belém, do escopo e pagamento à responsabilidade, assinatura e encerramento.",
    abertura: "Um contrato empresarial precisa dizer como o negócio funcionará na prática. Se duas empresas em Belém negociam fornecimento ou prestação de serviços, a minuta deve permitir que quem executa, aprova e paga saiba o que acontece desde o pedido até a entrega e o encerramento.",
    secoes: [
      ["Transforme a proposta em obrigações verificáveis", `
        <p>Identifique as empresas e confira quem pode representá-las. Defina entregáveis, etapas, prazos e critérios de aceite. Se o valor muda com quantidade ou reajuste, registre a fórmula, a data de referência e a forma de aprovação das alterações. Junte a proposta ou o cronograma como anexo e estabeleça qual texto prevalece em caso de divergência.</p>
        <p>Em um fornecimento com retirada em Ananindeua e entrega em Belém, por exemplo, defina quem contrata o transporte, como registrar avarias e em que ponto ocorre a entrega prevista. Esse grau de detalhe reduz dúvidas durante a operação.</p>`],
      ["Revise saída, responsabilidade e dados", `
        <ul><li><strong>Encerramento.</strong> Especifique avisos, prazo para corrigir descumprimentos e regras para o pagamento do que já foi entregue.</li><li><strong>Responsabilidade.</strong> Identifique quem assume cada risco e como são tratados prejuízos e multas, dentro dos limites legais.</li><li><strong>Informação.</strong> Defina confidencialidade, acesso a dados e devolução de materiais. Se houver dados pessoais, avalie também as obrigações da LGPD.</li></ul>
        <p>O Código Civil prevê a observância da boa-fé e, nos contratos civis e empresariais, disciplina a alocação de riscos. Relações de consumo, trabalhistas e outros regimes especiais podem seguir regras específicas.</p>`],
      ["Guarde a versão assinada e os anexos", `
        <p>Conserve o contrato final, anexos, aditivos e comprovantes de assinatura. Se o contrato for eletrônico, preserve os elementos que permitem verificar autoria e integridade. O CPC tem regramento próprio para a força executiva de determinados documentos particulares e títulos eletrônicos.</p>`],
    ],
    perguntas: [
      ["Uma cláusula de foro pode escolher qualquer cidade?", "O CPC estabelece requisitos para a eleição de foro, inclusive relação com o domicílio ou residência de uma das partes ou com o local da obrigação, com ressalva em relações de consumo quando a escolha for favorável ao consumidor."],
      ["Posso usar a mesma minuta para clientes e fornecedores?", "Os documentos podem compartilhar uma estrutura. Escopo, forma de aceite e distribuição de riscos devem refletir o papel das partes em cada operação."],
    ],
    fontes: [["Código Civil, arts. 104, 421, 421-A e 422", civil], ["Código de Processo Civil, arts. 63 e 784", processoCivil], ["Lei Geral de Proteção de Dados", "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm"]],
    relacionados: ["cobranca-de-divida-em-belem", "compra-online-em-belem"],
  },
];

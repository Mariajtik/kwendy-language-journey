/**
 * Textos legais — Termos de Uso e Política de Privacidade da Kwendi.
 * Renderizados por LegalPage (páginas públicas) e LegalModal (dentro da app).
 *
 * Regras de escrita:
 * - frases curtas, voz ativa, sem juridiquês desnecessário;
 * - cada secção tem um título curto e um parágrafo de abertura;
 * - listas (`itens`) só quando ajudam a ler.
 */

export type LegalSection = {
  titulo: string;
  paragrafos: string[];
  /** Lista opcional, apresentada depois dos parágrafos. */
  itens?: string[];
};

export type LegalDoc = {
  titulo: string;
  /** Uma linha que diz para que serve o documento. */
  descricao: string;
  versao: string;
  atualizado: string;
  intro: string;
  /** Três a cinco pontos que resumem o documento. */
  resumo: string[];
  seccoes: LegalSection[];
};

export const TERMOS: LegalDoc = {
  titulo: "Termos de Uso",
  descricao: "As regras de utilização da Kwendi, escritas de forma simples.",
  versao: "2.0",
  atualizado: "Dezembro de 2026",
  intro:
    "Estes termos explicam o que podes esperar da Kwendi e o que esperamos de ti. Ao criar uma conta ou ao usar a app, aceitas estas regras. Se não concordares, não uses o serviço.",
  resumo: [
    "A Kwendi é uma app educativa para aprender Umbundu. O conteúdo é para aprender, não substitui a escola.",
    "Trata as outras pessoas com respeito na Comunidade. Não publiques conteúdo ofensivo nem ilegal.",
    "Os teus dados e o teu progresso são teus. Podes exportar as estatísticas e apagar a conta quando quiseres.",
    "Diamantes, chamas e outros itens virtuais não valem dinheiro e não são reembolsáveis, salvo se a lei obrigar.",
  ],
  seccoes: [
    {
      titulo: "1. Quem somos",
      paragrafos: [
        "A Kwendi é uma aplicação educativa criada em Angola para ensinar Umbundu e dar a conhecer a cultura angolana. A app é gratuita; algumas funções e itens são pagos.",
        "A equipa da Kwendi é responsável pelo conteúdo das lições, pelo funcionamento da app e pelo apoio aos utilizadores.",
      ],
    },
    {
      titulo: "2. A tua conta",
      paragrafos: [
        "Podes usar a Kwendi com uma conta ou em Modo Furtivo. O Modo Furtivo dá acesso temporário de 7 dias, sem conta; o progresso fica guardado no dispositivo.",
        "Para criar uma conta precisas de ter pelo menos 13 anos. Se tiveres menos, pede a um pai, mãe ou tutor para criar a conta e acompanhar o uso.",
        "Uma conta pertence a uma pessoa. Não partilhes a palavra-passe. Se suspeitares de acesso indevido, muda a palavra-passe e contacta-nos.",
        "Antes de terminar o Modo Furtivo, podes associar o dispositivo a uma conta para guardar o progresso.",
      ],
    },
    {
      titulo: "3. Como deves usar a app",
      paragrafos: [
        "Usa a Kwendi para aprender e para conhecer a cultura. Não uses a app para prejudicar outras pessoas ou o serviço.",
      ],
      itens: [
        "Não tentes aceder a contas ou dados de outras pessoas.",
        "Não copies, vendas ou redistribuas as lições, os áudios ou as imagens sem autorização.",
        "Não uses robôs, scripts ou ferramentas automáticas para ganhar XP, diamantes ou posições no ranking.",
        "Não sobrecarregues os servidores nem tentes contornar limites técnicos ou de segurança.",
        "Não uses a app para fins ilegais em Angola ou no país onde estiveres.",
      ],
    },
    {
      titulo: "4. Comunidade",
      paragrafos: [
        "A Comunidade serve para praticar, tirar dúvidas e partilhar a cultura. Mantém o tom respeitoso, mesmo quando discordares.",
      ],
      itens: [
        "Não publiques discurso de ódio, ameaças, assédio, conteúdo sexual, violência ou discriminação.",
        "Não publiques spam, publicidade ou links perigosos.",
        "Não publiques dados pessoais de outras pessoas sem autorização.",
        "Ao publicar, dás à Kwendi autorização para mostrar o teu conteúdo dentro da app. Continuas a ser o dono do que escreveste.",
      ],
    },
    {
      titulo: "5. Moderação",
      paragrafos: [
        "As publicações passam por filtros automáticos. Podemos esconder ou remover conteúdo que viole estes termos, mesmo sem aviso prévio.",
        "Em casos graves ou repetidos, podemos suspender ou encerrar a conta. Quando for possível, explicamos o motivo.",
        "Se vires conteúdo que viola estas regras, usa a opção de denúncia ou envia feedback nas Definições.",
      ],
    },
    {
      titulo: "6. Conteúdo e propriedade intelectual",
      paragrafos: [
        "As lições, os áudios, as imagens, os personagens, o nome Kwendi e o desenho da app pertencem à Kwendi ou são usados com autorização.",
        "Damos-te uma licença pessoal, gratuita e não exclusiva para usar a app e aprender. Esta licença não permite vender, copiar em massa nem criar um serviço concorrente com o nosso conteúdo.",
        "O conteúdo que publicares na Comunidade continua teu. Ao publicá-lo, autorizas a Kwendi a mostrá-lo e a guardá-lo dentro da app.",
        "Se enviares sugestões ou correções, podes usá-las livremente; a Kwendi pode aplicá-las sem te pagar.",
      ],
    },
    {
      titulo: "7. Compras, diamantes e Premium",
      paragrafos: [
        "Diamantes, chamas, vidas e outros itens virtuais servem apenas dentro da app. Não têm valor monetário e não podem ser trocados por dinheiro.",
        "As compras são finais, salvo quando a lei aplicável obrigar a reembolso. Se uma compra falhar, contacta-nos para corrigirmos.",
        "Podemos mudar preços, itens e vantagens do Premium. Antes de uma mudança que afete uma compra ativa, avisamos na app.",
        "O Premium pode estar em período de teste. No fim do período, as vantagens terminam sem cobrança automática, salvo se a app disser o contrário no momento da compra.",
      ],
    },
    {
      titulo: "8. Disponibilidade e alterações do serviço",
      paragrafos: [
        "A Kwendi está em desenvolvimento. Podemos adicionar, alterar ou retirar funções para melhorar a app.",
        "Fazemos o possível para manter o serviço disponível, mas pode haver manutenção, falhas de rede ou problemas fora do nosso controlo.",
        "Se uma alteração afetar gravemente o teu progresso, avisamos na app e damos uma forma de exportar os teus dados.",
      ],
    },
    {
      titulo: "9. Limitação de responsabilidade",
      paragrafos: [
        "A app é fornecida tal como está. Não garantimos que aprendas uma língua num prazo certo nem que o conteúdo substitua um curso oficial.",
        "Na medida máxima permitida pela lei, a Kwendi não responde por perdas indiretas, como perda de oportunidades ou de dados causada por falhas técnicas, uso indevido da conta ou força maior.",
        "Nada nestes termos retira os direitos que a lei angolana te dá como consumidor.",
      ],
    },
    {
      titulo: "10. Fim do acesso",
      paragrafos: [
        "Podes parar de usar a app e apagar a conta em Definições > Conta. A app remove o perfil, o progresso e as publicações associadas.",
        "Podemos suspender ou encerrar contas que violem estes termos, que sejam usadas para fraude ou que coloquem outras pessoas em risco.",
      ],
    },
    {
      titulo: "11. Alterações a estes termos",
      paragrafos: [
        "Podemos atualizar estes termos quando a app mudar. A versão nova mostra a data no topo.",
        "Se a mudança for importante, avisamos na app antes de ela valer. Ao continuar a usar a Kwendi depois do aviso, aceitas a versão nova.",
      ],
    },
    {
      titulo: "12. Lei aplicável e contacto",
      paragrafos: [
        "Estes termos seguem a lei da República de Angola. Se houver conflito, vale a lei angolana e o tribunal competente em Angola.",
        "Para dúvidas sobre estes termos, usa Enviar feedback em Definições > Sobre ou a página de contacto na app.",
      ],
    },
  ],
};

export const PRIVACIDADE: LegalDoc = {
  titulo: "Política de Privacidade",
  descricao: "Que dados a Kwendi recolhe, para quê, e como podes controlá-los.",
  versao: "2.0",
  atualizado: "Dezembro de 2026",
  intro:
    "Esta política explica que dados a Kwendi recolhe, porque precisamos deles e que escolhas tens. Escrevemos em linguagem simples. Se algo não estiver claro, contacta-nos.",
  resumo: [
    "Recolhemos o mínimo para a app funcionar: conta, progresso e o que publicas na Comunidade.",
    "Não vendemos os teus dados e não usamos rastreadores de publicidade.",
    "Podes ver, corrigir, exportar e apagar os teus dados. Apagar a conta remove o perfil e o progresso.",
    "A app é para maiores de 13 anos. Guardamos os dados só pelo tempo necessário.",
  ],
  seccoes: [
    {
      titulo: "1. Quem trata os teus dados",
      paragrafos: [
        "A equipa da Kwendi é responsável pelo tratamento dos dados pessoais descritos nesta política.",
        "Para exercer direitos ou tirar dúvidas, usa Enviar feedback em Definições > Sobre.",
      ],
    },
    {
      titulo: "2. Dados que recolhemos",
      paragrafos: [
        "Recolhemos apenas o que precisamos para a app funcionar e melhorar. Não pedimos dados sensíveis.",
      ],
      itens: [
        "Conta: email, nome e, se escolheres, foto de perfil. Se entrares com Google, recebemos o email, o nome e a foto pública.",
        "Progresso: XP, nível, diamantes, chamas, sequência diária, lições e exercícios concluídos.",
        "Comunidade: publicações, comentários, reações e denúncias que criares.",
        "Preferências: idioma da interface, som, notificações e acessibilidade.",
        "Suporte: mensagens que nos enviares pelo feedback.",
        "Técnicos: versão da app, tipo de dispositivo, idioma e um identificador anónimo para o Modo Furtivo.",
        "Estatísticas de uso: contagens agregadas de lições e erros, para corrigir o conteúdo.",
      ],
    },
    {
      titulo: "3. Para que usamos os dados",
      paragrafos: [
        "Usamos os dados para cumprir o serviço que pediste e para manter a app segura. Não usamos os teus dados para publicidade.",
      ],
      itens: [
        "Criar e proteger a tua conta e guardar o progresso entre dispositivos.",
        "Mostrar as tuas estatísticas, missões, conquistas e ranking.",
        "Mostrar a Comunidade e moderar conteúdo.",
        "Enviar avisos importantes sobre a conta ou a app.",
        "Corrigir erros, medir desempenho e melhorar as lições.",
        "Cumprir obrigações legais e responder a pedidos válidos de autoridades.",
      ],
    },
    {
      titulo: "4. O que não fazemos",
      paragrafos: [
        "Não vendemos dados pessoais. Não partilhamos dados com redes de publicidade. Não usamos os teus dados para treinar modelos públicos sem te informar.",
      ],
    },
    {
      titulo: "5. Com quem partilhamos",
      paragrafos: [
        "Partilhamos dados apenas com prestadores que nos ajudam a operar a app, e só o necessário.",
      ],
      itens: [
        "Alojamento, base de dados e autenticação: o fornecedor guarda a conta e o progresso em servidores seguros.",
        "Início de sessão com Google: se escolheres esta opção, o Google confirma a tua identidade.",
        "Serviços de envio de email: para verificar a conta e recuperar a palavra-passe.",
        "Autoridades: apenas quando a lei obrigar e o pedido for válido.",
      ],
    },
    {
      titulo: "6. Durante quanto tempo guardamos",
      paragrafos: [
        "Guardamos os dados da conta enquanto a conta existir. Quando apagas a conta, o perfil, o progresso e as publicações são removidos dos sistemas ativos.",
        "Cópias de segurança podem manter os dados por um período curto até serem substituídas.",
        "Podemos guardar registos técnicos e de segurança por mais tempo, sem ligação à tua identidade, para investigar abusos e cumprir a lei.",
      ],
    },
    {
      titulo: "7. Segurança",
      paragrafos: [
        "Aplicamos medidas técnicas e organizativas para proteger os dados: ligação cifrada, regras de acesso por linha na base de dados e acesso restrito da equipa.",
        "As palavras-passe são geridas pelo serviço de autenticação e não são visíveis para a equipa.",
        "Nenhum sistema é totalmente seguro. Se soubermos de um incidente que te afete, avisamos na app e, quando a lei exigir, às autoridades.",
      ],
    },
    {
      titulo: "8. Os teus direitos",
      paragrafos: [
        "A lei angolana de proteção de dados (Lei n.º 22/11) e, quando aplicável, o RGPD dão-te direitos sobre os teus dados.",
      ],
      itens: [
        "Aceder aos dados que temos sobre ti.",
        "Corrigir dados incompletos ou errados no perfil.",
        "Apagar a conta e os dados associados em Definições > Conta.",
        "Exportar as tuas estatísticas em CSV na página de Estatísticas.",
        "Opor-te a um tratamento ou pedir a limitação, quando a lei o permitir.",
        "Retirar o consentimento que deste, sem afetar o uso anterior.",
      ],
    },
    {
      titulo: "9. Cookies e armazenamento local",
      paragrafos: [
        "A Kwendi usa armazenamento local para manter a sessão, lembrar preferências e guardar o progresso do Modo Furtivo.",
        "Não usamos cookies de publicidade nem rastreadores de terceiros para criar perfis de comportamento.",
        "Podes limpar o armazenamento local nas definições do navegador. Isso termina a sessão e pode apagar o progresso do Modo Furtivo.",
      ],
    },
    {
      titulo: "10. Menores",
      paragrafos: [
        "A Kwendi é feita para maiores de 13 anos. Não recolhemos dados de crianças com menos de 13 anos de forma consciente.",
        "Se soubermos que uma conta pertence a uma criança com menos de 13 anos, removemos a conta e os dados. Pais e tutores podem contactar-nos para pedir a remoção.",
      ],
    },
    {
      titulo: "11. Transferências internacionais",
      paragrafos: [
        "Os fornecedores de alojamento podem processar dados fora de Angola. Quando isso acontece, exigimos proteções contratuais adequadas e limitamos os dados ao necessário.",
      ],
    },
    {
      titulo: "12. Alterações a esta política",
      paragrafos: [
        "Podemos atualizar esta política quando a app mudar. A data no topo mostra a versão em vigor.",
        "Se a mudança for importante, avisamos na app antes de ela valer.",
      ],
    },
    {
      titulo: "13. Contacto e reclamações",
      paragrafos: [
        "Para exercer os teus direitos ou falar sobre privacidade, usa Enviar feedback em Definições > Sobre.",
        "Se não ficares satisfeito com a resposta, podes reclamar à autoridade angolana de proteção de dados.",
      ],
    },
  ],
};

export type Developer = {
  nome: string;
  papel: string;
  bio: string;
};

export const DEVELOPERS: Developer[] = [
  {
    nome: "Alessandra Pinto",
    papel: "UI/UX Designer & Front-end Developer",
    bio: "Instituto Politécnico Privado Lucrécio dos Santos · 13.ª Classe · GSI.",
  },
  {
    nome: "Maria Baptista",
    papel: "Back-end Developer & DB Integration",
    bio: "Instituto Politécnico Privado Lucrécio dos Santos · 13.ª Classe · GSI.",
  },
  {
    nome: "Josemar Treia",
    papel: "Database Architect & Data Modeler",
    bio: "Instituto Politécnico Privado Lucrécio dos Santos · 13.ª Classe · GSI.",
  },
];

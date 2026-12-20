import { FaqItem, TransparencyItem } from './types';

export const NEEDS_LIST = [
  { icon: 'soup', text: 'Alimentação: cestas básicas e refeições para crianças em situação de vulnerabilidade' },
  { icon: 'home', text: 'Apoio a orfanatos e centros de acolhimento: abrigo, cuidados e despesas do dia a dia' },
  { icon: 'health', text: 'Saúde e higiene: medicamentos, consultas, sabão e material de higiene' },
  { icon: 'gift', text: 'Natal: brinquedos, roupa e material escolar para que nenhuma criança fique sem presente' },
];

export const TRANSPARENCY_ITEMS: TransparencyItem[] = [
  {
    id: 't-1',
    icon: 'verified',
    title: 'Orfanatos verificados',
    text: 'Só recebem doações instituições cujo cadastro foi analisado e aprovado antes.',
  },
  {
    id: 't-2',
    icon: 'child',
    title: '100% para crianças',
    text: 'Cada doação tem um objetivo infantil: alimentação, saúde, educação, Natal ou apoio a orfanatos.',
  },
  {
    id: 't-3',
    icon: 'chart',
    title: 'Prestação de contas',
    text: 'Cada doação fica registada com o seu objetivo e o orfanato escolhido, para poder ser auditada.',
  },
  {
    id: 't-4',
    icon: 'lock',
    title: 'Conta de doador',
    text: 'É preciso criar conta para doar, o que permite acompanhar e confirmar cada contribuição.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Como será utilizada a minha doação?',
    answer: [
      {
        type: 'p',
        text: 'A sua doação será convertida em bens essenciais e apoio direto para os orfanatos cadastrados em Moçambique. O valor será utilizado para:',
      },
      {
        type: 'ul',
        items: [
          { label: 'Alimentação', text: 'Cestas básicas e refeições nutritivas para o Natal e para os meses seguintes.' },
          { label: 'Vestuário e Calçado', text: 'Roupas novas e adequadas para as crianças.' },
          { label: 'Brinquedos e Materiais', text: 'Presentes de Natal, material escolar e itens de higiene.' },
          { label: 'Infraestrutura', text: 'Pequenas melhorias urgentes nos orfanatos (como reparação de telhados, camas ou sistemas de água).' },
          {
            label: 'Transferência direta',
            text: 'Seguimos as evidências científicas: sempre que possível, entregamos o valor diretamente aos responsáveis para que comprem o que é mais urgente, respeitando a dignidade e a escolha local.',
          },
        ],
      },
    ],
  },
  {
    id: 'faq-2',
    question: 'Quem pode receber o apoio?',
    answer: [
      {
        type: 'p',
        text: 'Crianças carentes, famílias em situação de extrema pobreza e orfanatos legalmente reconhecidos ou comunitariamente estabelecidos em Moçambique. Damos prioridade a instituições que acolhem crianças em situação de vulnerabilidade, órfãos e crianças que vivem abaixo da linha da pobreza.',
      },
    ],
  },
  {
    id: 'faq-3',
    question: 'O que é preciso para cadastrar um orfanato?',
    answer: [
      { type: 'p', text: 'Para garantir transparência e segurança, o orfanato deve:' },
      {
        type: 'ol',
        items: [
          'Estar localizado em Moçambique.',
          'Ter um responsável legal ou uma liderança comunitária reconhecida.',
          'Fornecer uma lista das crianças acolhidas (respeitando a privacidade).',
          'Apresentar as necessidades mais urgentes (alimentação, roupa, material escolar, etc.).',
          'Comprometer-se a partilhar fotos e recibos da entrega dos bens, para que os doadores vejam o impacto real.',
        ],
      },
    ],
  },
  {
    id: 'faq-4',
    question: 'Posso escolher o orfanato que recebe a minha doação?',
    answer: [
      { type: 'p', text: 'Sim.', strong: true },
      {
        type: 'p',
        text: 'Você pode indicar um orfanato específico da nossa lista (ou sugerir um que conheça). Se não tiver preferência, a nossa equipa distribui a sua doação de forma equilibrada pelos orfanatos com maiores necessidades.',
      },
    ],
  },
  {
    id: 'faq-5',
    question: 'Isto é uma campanha real?',
    answer: [
      { type: 'p', text: 'Sim.', strong: true },
      {
        type: 'p',
        text: 'Esta é uma campanha solidária real e transparente. Todos os fundos angariados serão aplicados integralmente no apoio às crianças. Publicaremos relatórios, fotos e recibos das entregas. A transparência é um dos nossos valores fundamentais: você saberá exatamente para onde foi o seu dinheiro.',
      },
    ],
  },
];

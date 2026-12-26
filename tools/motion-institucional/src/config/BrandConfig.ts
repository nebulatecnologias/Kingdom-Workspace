// Fonte de verdade do vídeo: textos e dados tirados de www.kingdomcompany.co.za
// e de docs/regras-de-negocio.md (R04 áreas, R35 contactos). Editar aqui, não nas cenas.

export const MARCA = {
  nome: 'Kingdom Company',
  slogan: ['Um único lugar.', 'Tudo o que precisa para desenvolver o seu negócio.'],
  descritor: 'Desenvolvimento Empresarial, Educação e Tecnologia',
  website: 'www.kingdomcompany.co.za',
  email: 'contact@kingdomcompany.co.za',
  telefones: ['+258 87 664 1836', '+258 85 1877 115'],
  cidade: 'Maputo, Moçambique',
} as const;

// Paleta C do manual de marca v2.
export const COR = {
  marfim: '#FAF9F5',
  indigo: '#2B2850',
  noite: '#0E0C1F',
  tinta: '#1C1A30',
  cinza: '#6A6682',
  linha: '#E8E4DC',
  laranja: '#FF521A',
  brasa: '#D63E12',
  lavanda: '#B9B3F2',
  luz: '#6F67D6',
  violeta: '#5B52C9',
  realce: '#EFEDFB',
} as const;

export const LETRA = "'Google Sans', 'Helvetica Neue', Arial, sans-serif";

// Cena 02: os problemas, na linguagem do site («decisões com base em dados, não em palpites»,
// «vender e gerir com sistemas, não com memória», «apresentar-se ao nível do que já entrega»).
export const PROBLEMAS = {
  pergunta: { antes: 'O que impede a sua empresa de ', destaque: 'crescer', depois: '?' },
  lista: [
    { id: 'direcao', texto: 'Decisões por palpite.' },
    { id: 'processos', texto: 'Vendas geridas de memória.' },
    { id: 'clareza', texto: 'Uma imagem abaixo do que entrega.' },
    { id: 'crescer', texto: 'Um crescimento que não descola.' },
  ],
  viragem: 'Mas não tem de continuar assim.',
} as const;

// Cena 03: os quatro sentidos do símbolo do globo são Reino, Direção, Estrutura e Método.
export const SOLUCAO = {
  entrada: 'É aqui que entramos.',
  palavras: ['Direção.', 'Estrutura.', 'Método.'],
  proposta: ['Soluções integradas,', 'um só parceiro.'],
} as const;

export type IconeServico = 'editorial' | 'estrategia' | 'assessoria' | 'tecnologia' | 'vendas';

export interface Servico {
  numero: string;
  area: string;
  titulo: string;
  beneficio: string;
  itens: string[];
  icone: IconeServico;
}

// Cena 04: as quatro áreas (R04) e o serviço em destaque da página inicial.
export const SERVICOS: Servico[] = [
  {
    numero: '01',
    area: 'Área',
    titulo: 'Desenvolvimento Editorial',
    beneficio: 'Apresente-se ao nível do que já entrega.',
    itens: ['Identidade visual', 'Propostas técnicas', 'Perfis corporativos'],
    icone: 'editorial',
  },
  {
    numero: '02',
    area: 'Área',
    titulo: 'Consultoria Estratégica',
    beneficio: 'Decisões com base em dados, não em palpites.',
    itens: ['Plano de negócios', 'Planeamento estratégico', 'Advisory'],
    icone: 'estrategia',
  },
  {
    numero: '03',
    area: 'Área',
    titulo: 'Assessoria Estratégica',
    beneficio: 'Seja visto por quem decide.',
    itens: ['Produção audiovisual', 'Redes sociais', 'Campanhas'],
    icone: 'assessoria',
  },
  {
    numero: '04',
    area: 'Área',
    titulo: 'Desenvolvimento Tecnológico',
    beneficio: 'Venda e gira com sistemas, não com memória.',
    itens: ['Dashboards de gestão', 'Websites e aplicativos', 'CRM'],
    icone: 'tecnologia',
  },
  {
    numero: '05',
    area: 'Em destaque',
    titulo: 'Kingdom Sales Performance',
    beneficio: 'Uma equipa a vender os seus produtos e serviços.',
    itens: ['Processo', 'Sistema', 'Equipa comercial'],
    icone: 'vendas',
  },
];

// Cena 05: cenário ilustrativo, sem números nem cliente real.
export const CASO = {
  etiqueta: 'Cenário ilustrativo',
  antes: ['Uma empresa com potencial,', 'mas sem direção.'],
  passos: ['Diagnosticar', 'Definir soluções', 'Implementar'],
  depois: ['Mais clareza.', 'Mais método.', 'Mais espaço para crescer.'],
  fecho: 'Do diagnóstico à autonomia.',
} as const;

export const CTA = {
  pergunta: 'Qual é o próximo passo\nda sua empresa?',
  frase: { antes: 'Vamos construir o ', destaque: 'futuro', depois: '\ndo seu negócio.' },
  chamada: 'Fale com os nossos consultores.',
  botao: 'Pedir cotação',
} as const;

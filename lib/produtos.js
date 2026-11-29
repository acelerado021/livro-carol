// Catálogo do site. Os preços e medidas valem a partir daqui: o servidor nunca confia no preço que vem da página.
// Medidas do pacote pronto (livro + caixa): altura = espessura, largura e comprimento em cm, peso em kg.
const PRODUTOS = {
  deserto: {
    nome: 'Foi no deserto que eu floresci',
    preco: 49.9,
    pacote: { altura: 4, largura: 18, comprimento: 26, peso: 0.355 },
  },
  escolhidas: {
    nome: 'Escolhidas: Forjadas para um Propósito',
    preco: 59.9,
    pacote: { altura: 6, largura: 18, comprimento: 26, peso: 0.51 },
  },
  combo: {
    nome: 'Combo Foi no deserto + Escolhidas',
    preco: 99.8,
    pacote: { altura: 10, largura: 18, comprimento: 26, peso: 0.865 },
  },
};

// Recebe [[id, quantidade], ...] da página e devolve só itens válidos, com preço do servidor.
function normalizar(lista) {
  const itens = [];
  for (const par of Array.isArray(lista) ? lista : []) {
    const id = Array.isArray(par) ? String(par[0]) : '';
    const qtd = Math.max(0, Math.min(10, parseInt(Array.isArray(par) ? par[1] : 0) || 0));
    if (PRODUTOS[id] && qtd > 0) itens.push({ id, quantidade: qtd, ...PRODUTOS[id] });
  }
  return itens;
}

// Um volume só, com os livros empilhados.
function volume(itens) {
  return {
    height: itens.reduce((t, i) => t + i.pacote.altura * i.quantidade, 0),
    width: 18,
    length: 26,
    weight: Math.round(itens.reduce((t, i) => t + i.pacote.peso * i.quantidade, 0) * 1000) / 1000,
  };
}

const total = (itens) => Math.round(itens.reduce((t, i) => t + i.preco * i.quantidade, 0) * 100) / 100;

module.exports = { PRODUTOS, normalizar, volume, total };

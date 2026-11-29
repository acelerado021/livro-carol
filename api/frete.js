const { calcular } = require('../lib/melhorenvio');
const { normalizar } = require('../lib/produtos');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  const b = req.body || {};
  const cep = String(b.cep || '').replace(/\D/g, '');
  const itens = normalizar(b.itens);
  if (cep.length !== 8) return res.status(400).json({ erro: 'CEP inválido' });
  if (!itens.length) return res.status(400).json({ erro: 'Carrinho vazio' });
  try {
    return res.status(200).json(await calcular(cep, itens));
  } catch (e) {
    console.error('Erro no frete:', e.message);
    return res.status(502).json({ erro: 'Não foi possível calcular o frete agora' });
  }
};

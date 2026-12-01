// Cálculo de frete pelo Melhor Envio (roda só no servidor)
const soNumeros = (v) => String(v || '').replace(/\D/g, '');

function base() {
  return process.env.ME_SANDBOX === 'true' ? 'https://sandbox.melhorenvio.com.br' : 'https://melhorenvio.com.br';
}
function cabecalhos() {
  return {
    Authorization: `Bearer ${process.env.ME_TOKEN}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': `Site Caroline Alaburda (${process.env.ME_CONTATO || 'suporte.autor@gmail.com'})`,
  };
}

async function calcular(cepDestino, itens) {
  const body = {
    from: { postal_code: soNumeros(process.env.CEP_ORIGEM) },
    to: { postal_code: soNumeros(cepDestino) },
    products: itens.map((i) => ({
      id: i.id,
      width: i.pacote.largura,
      height: i.pacote.altura,
      length: i.pacote.comprimento,
      weight: i.pacote.peso,
      insurance_value: i.preco,
      quantity: i.quantidade,
    })),
  };
  const r = await fetch(`${base()}/api/v2/me/shipment/calculate`, {
    method: 'POST',
    headers: cabecalhos(),
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Melhor Envio respondeu ${r.status}`);

  const lista = await r.json();
  const extra = Number(process.env.FRETE_EXTRA || 0);
  const permitidos = (process.env.FRETE_PERMITIDOS || 'Correios PAC,Correios SEDEX')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return (Array.isArray(lista) ? lista : [])
    .filter((o) => !o.error && (o.custom_price != null || o.price != null))
    .map((o) => ({
      id: String(o.id),
      nome: `${(o.company && o.company.name) || ''} ${o.name || ''}`.trim(),
      preco: Math.round((Number(o.custom_price != null ? o.custom_price : o.price) + extra) * 100) / 100,
      prazo: o.custom_delivery_time != null ? o.custom_delivery_time : o.delivery_time,
    }))
    .filter((o) => permitidos.includes(o.nome.toLowerCase()))
    .sort((a, b) => a.preco - b.preco);
}

module.exports = { calcular, base, cabecalhos };

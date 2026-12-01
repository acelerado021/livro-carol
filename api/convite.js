// Recebe o formulário "Convide Caroline" e envia por e-mail (via Resend).
const esc = (v) =>
  String(v == null ? '' : v).slice(0, 1600).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CAMPOS = [
  ['nome', 'Quem convida'], ['tel', 'WhatsApp'], ['email', 'E-mail'],
  ['igreja', 'Igreja ou organização'], ['pastor', 'Pastor(a) responsável'], ['cidade', 'Cidade / UF'],
  ['tipo', 'Tipo de culto ou evento'], ['publico', 'Público esperado'], ['data', 'Data prevista'], ['hora', 'Horário'],
  ['msg', 'Sobre o evento'],
];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido' });
  const chave = process.env.RESEND_API_KEY;
  const destino = (process.env.CONVITE_EMAIL_DESTINO || '').match(/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g) || [];
  if (!chave || !destino.length) {
    console.error('Convite: faltam RESEND_API_KEY ou CONVITE_EMAIL_DESTINO.');
    return res.status(500).json({ erro: 'Envio de convites ainda não configurado.' });
  }
  const d = req.body || {};
  if (d.hp_conf) { console.log('Convite ignorado: campo-isca preenchido'); return res.status(200).json({ ok: true }); } // campo-isca: robô
  console.log('Convite recebido', d.igreja, d.cidade);
  const obrig = ['nome', 'tel', 'email', 'igreja', 'cidade', 'tipo'];
  if (obrig.some((k) => !String(d[k] || '').trim()) || !/^\S+@\S+\.\S+$/.test(String(d.email))) {
    return res.status(400).json({ erro: 'Preencha os campos obrigatórios.' });
  }
  let data = String(d.data || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(data)) data = data.split('-').reverse().join('/');
  const v = { ...d, data };
  const linhas = CAMPOS.filter(([k]) => String(v[k] || '').trim())
    .map(([k, rot]) => `<tr><td style="padding:5px 14px 5px 0;color:#7c746b;vertical-align:top">${rot}</td><td style="padding:5px 0"><b>${esc(v[k]).replace(/\n/g, '<br>')}</b></td></tr>`)
    .join('');
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#2f2b27;max-width:560px"><h2 style="color:#8a6a35;margin:0 0 14px">Novo convite para ministrar 🌸</h2><table>${linhas}</table><p style="color:#7c746b;margin-top:22px">Responda este e-mail para falar direto com ${esc(d.nome)}.</p></div>`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONVITE_EMAIL_REMETENTE || 'Site Caroline Alaburda <onboarding@resend.dev>',
        to: destino,
        reply_to: String(d.email).trim(),
        subject: `Convite: ${String(d.tipo).slice(0, 60)} - ${String(d.igreja).slice(0, 50)} (${String(d.cidade).slice(0, 40)})`,
        html,
      }),
    });
    if (!r.ok) {
      console.error('Convite: Resend recusou', r.status, await r.text());
      return res.status(502).json({ erro: 'Não foi possível enviar agora. Tente novamente.' });
    }
    console.log('CONVITE ENVIADO', d.igreja, d.cidade);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Convite: erro', e.message);
    return res.status(502).json({ erro: 'Não foi possível enviar agora. Tente novamente.' });
  }
};

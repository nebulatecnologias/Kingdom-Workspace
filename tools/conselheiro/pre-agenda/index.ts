// O Conselheiro · pré-agenda do Advising (Supabase Edge Function «conselheiro-pre-agenda»).
// Recebe o pedido do site, guarda uma cópia em conselheiro_pedidos, envia as respostas ao Shelton
// e a confirmação à pessoa, ambas a partir de oconselheiro@kingdomcompany.co.za (Resend).
import { createClient } from "jsr:@supabase/supabase-js@2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const RESEND = Deno.env.get("CONSELHEIRO_RESEND_API_KEY");
const DE = "oconselheiro@kingdomcompany.co.za";
const SHELTON = "shelton.d@kingdomcompany.co.za";
const IMG = "https://oconselheiro.kingdomcompny.com/img";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" };

const OPCOES: Record<string, string[]> = {
  fase: ["Ainda é uma ideia", "Comecei há menos de 1 ano", "Negócio a funcionar há 1 a 3 anos", "Empresa estabelecida, há mais de 3 anos"],
  facturacao: ["Ainda não facturo", "Até 50.000 MT", "De 50.000 a 200.000 MT", "De 200.000 a 1.000.000 MT", "Mais de 1.000.000 MT"],
  desafio: ["Vendas", "Equipa e delegação", "Processos e organização", "Direcção e próximos passos", "Lançar ou monetizar uma ideia", "Outro"],
  urgencia: ["Preciso de resolver já, esta semana", "Nas próximas 2 a 4 semanas", "Nos próximos 3 meses", "Ainda estou a explorar"],
  decisao: ["Não, decido sozinho", "Sim, um ou mais sócios", "Sim, o meu cônjuge ou a família", "Sim, a direcção ou a administração"],
  formato: ["Online, por Google Meet", "Presencial, em Maputo"],
  investimento: ["Sim, à vista", "Não consigo", "Preciso de mais informação para decidir",
    "Sim, estou pronto para investir", "Sim, mas só a partir do próximo mês", "Não neste momento"], // as três últimas são do pedido antigo, até as páginas abertas actualizarem
  periodo: ["9:30", "10:30", "11:30", "12:30", "13:30", "14:30", "15:30", "Manhã", "Tarde"],
};
const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const SEMANA = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const limpa = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
const extenso = (iso: string) => { const [a, m, d] = iso.split("-").map(Number); const dt = new Date(Date.UTC(a, m - 1, d)); return `${SEMANA[dt.getUTCDay()]}, ${d} de ${MESES[m - 1]} de ${a}`; };
const fonte = "font-family:'Google Sans','Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

function moldura(previa: string, titulo: string, subtitulo: string, corpo: string, pe: string) {
  return `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(titulo)}</title></head>
<body style="margin:0;padding:0;background:#EDE6DC;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#EDE6DC;">${esc(previa)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#EDE6DC" style="background:#EDE6DC;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#ffffff;border:1px solid #E3DACD;border-radius:18px;border-collapse:separate;overflow:hidden;">
<tr><td bgcolor="#2D1E17" style="background:#2D1E17;background-image:linear-gradient(160deg,#5b463a 0%,#49372D 45%,#2D1E17 100%);padding:22px 28px;border-radius:18px 18px 0 0;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:12px;"><img src="${IMG}/logo-offwhite.png" width="40" height="40" alt="" style="display:block;border:0;"></td>
<td style="${fonte}"><div style="font-size:18px;line-height:22px;font-weight:500;color:#F3EEE6;">O Conselheiro</div><div style="font-size:12.5px;line-height:17px;color:#d8ccbf;">${esc(subtitulo)}</div></td></tr></table></td></tr>
<tr><td style="padding:28px 28px 8px;${fonte}">${corpo}</td></tr>
<tr><td bgcolor="#F4EFE8" style="background:#F4EFE8;padding:16px 28px;${fonte}font-size:12px;line-height:1.6;color:#6e5d52;border-radius:0 0 18px 18px;">${pe}</td></tr>
</table></td></tr></table></body></html>`;
}
const linha = (r: string, v: string, destaque = false) => v ? `<tr><td valign="top" style="padding:9px 12px 9px 0;border-bottom:1px solid #efe9e2;${fonte}font-size:13px;color:#6e5d52;width:38%;">${esc(r)}</td><td valign="top" style="padding:9px 0;border-bottom:1px solid #efe9e2;${fonte}font-size:14.5px;line-height:1.45;color:#2D1E17;${destaque ? "font-weight:500;" : ""}">${esc(v).replace(/\n/g, "<br>")}</td></tr>` : "";

async function enviar(payload: Record<string, unknown>, chave: string) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json", "Idempotency-Key": chave }, body: JSON.stringify(payload) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, id: j.id as string | undefined, erro: r.ok ? null : (j.message || String(r.status)) };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const resp = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });
  if (req.method !== "POST") return resp(405, { erro: "método" });
  let d: Record<string, unknown>;
  try { d = await req.json(); } catch { return resp(400, { erro: "pedido inválido" }); }

  // armadilhas para robôs: campo escondido preenchido ou envio rápido demais. Responde ok sem enviar.
  if (limpa(d.site, 200) || Number(d.tempo) < 8) return resp(200, { ok: true });

  const p = {
    nome: limpa(d.nome, 100), email: limpa(d.email, 160).toLowerCase(), whatsapp: limpa(d.whatsapp, 30),
    fase: limpa(d.fase, 80), facturacao: limpa(d.facturacao, 80), desafio: limpa(d.desafio, 80), detalhe: limpa(d.detalhe, 800),
    urgencia: limpa(d.urgencia, 80), decisao: limpa(d.decisao, 80), formato: limpa(d.formato, 80), investimento: limpa(d.investimento, 80),
    data: limpa(d.data, 10), periodo: limpa(d.periodo, 10), origem: limpa(d.origem, 300),
  };
  if (p.nome.length < 2) return resp(400, { erro: "nome" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email)) return resp(400, { erro: "email" });
  if (p.whatsapp.replace(/\D/g, "").length < 9) return resp(400, { erro: "whatsapp" });
  for (const [k, ops] of Object.entries(OPCOES)) if (!ops.includes((p as Record<string, string>)[k])) return resp(400, { erro: k });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.data)) return resp(400, { erro: "data" });
  const dia = new Date(p.data + "T12:00:00Z"), agora = Date.now();
  if (isNaN(+dia) || +dia < agora - 2 * 864e5 || +dia > agora + 75 * 864e5 || dia.getUTCDay() === 0 || (dia.getUTCDay() === 6 && /:/.test(p.periodo))) return resp(400, { erro: "data" });

  // no máximo 4 pedidos do mesmo email ou WhatsApp em 24 horas
  const desde = new Date(agora - 864e5).toISOString();
  const tel = p.whatsapp.replace(/\D/g, "");
  const conta = (campo: string, v: string) => admin.from("conselheiro_pedidos").select("id", { count: "exact", head: true }).gte("criado_em", desde).eq(campo, v);
  const [porEmail, porTel] = await Promise.all([conta("email", p.email), conta("whatsapp_digitos", tel)]);
  if ((porEmail.count ?? 0) >= 4 || (porTel.count ?? 0) >= 4) return resp(429, { erro: "demasiados pedidos" });

  const { data: reg, error } = await admin.from("conselheiro_pedidos").insert({ ...p, whatsapp_digitos: tel, estado: "novo" }).select("id").single();
  if (error || !reg) return resp(500, { erro: "registo" });
  if (!RESEND) return resp(500, { erro: "envio" });

  const quando = /:/.test(p.periodo) ? `${extenso(p.data)}, às ${p.periodo}` : `${extenso(p.data)}, ${p.periodo.toLowerCase()}`;
  const nome1 = p.nome.split(/\s+/)[0];
  const wa = "https://wa.me/" + (tel.length === 9 ? "258" + tel : tel);
  const alerta = p.investimento === "Não consigo" || p.investimento === "Não neste momento" ? "Disse que não consegue fazer o investimento." : p.investimento === "Preciso de mais informação para decidir" ? "Precisa de mais informação para decidir sobre o investimento." : p.urgencia === "Ainda estou a explorar" ? "Disse que ainda está a explorar." : "";

  const corpoShelton = `
<p style="margin:0 0 6px;font-size:13px;color:#6e5d52;">Novo pedido de pré-agenda</p>
<p style="margin:0 0 4px;font-size:22px;line-height:1.25;font-weight:500;letter-spacing:-.02em;color:#2D1E17;">${esc(p.nome)}</p>
<p style="margin:0 0 18px;font-size:15px;line-height:1.5;color:#56463c;">Prefere <b style="font-weight:500;color:#2D1E17;">${esc(quando)}</b> · ${esc(p.formato)}</p>
${alerta ? `<p style="margin:0 0 16px;padding:10px 14px;border-radius:10px;background:#FFF1EA;border:1px solid #FFD2BF;font-size:14px;line-height:1.45;color:#7a2e0e;">${esc(alerta)}</p>` : ""}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;"><tr>
<td bgcolor="#FF5E1E" style="background:#FF5E1E;border-radius:999px;"><a href="${wa}" style="display:inline-block;padding:11px 20px;${fonte}font-size:14.5px;font-weight:500;color:#2D1E17;text-decoration:none;">Abrir WhatsApp</a></td>
<td style="padding-left:10px;"><a href="tel:+${tel.length === 9 ? "258" + tel : tel}" style="display:inline-block;padding:10px 18px;border:1px solid #d9cfc3;border-radius:999px;${fonte}font-size:14.5px;color:#2D1E17;text-decoration:none;">Ligar</a></td>
</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;">
${linha("Pré-agenda", quando, true)}${linha("Formato", p.formato)}${linha("Investimento", p.investimento, true)}
${linha("Fase do projecto", p.fase)}${linha("Facturação média", p.facturacao)}${linha("Principal desafio", p.desafio)}${linha("Em poucas palavras", p.detalhe)}
${linha("Urgência", p.urgencia)}${linha("Quem decide", p.decisao)}
${linha("Email", p.email)}${linha("WhatsApp", p.whatsapp)}
</table>
<p style="margin:0 0 22px;font-size:13.5px;line-height:1.55;color:#6e5d52;">Responder a este email escreve directamente a ${esc(nome1)}. A pessoa recebeu a confirmação de que, havendo agenda, a contactas por chamada.</p>`;

  const corpoPessoa = `
<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#2D1E17;">Olá, ${esc(nome1)},</p>
<p style="margin:0 0 14px;font-size:15.5px;line-height:1.65;color:#56463c;">O teu pedido de pré-agendamento foi recebido com sucesso.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;border-collapse:separate;"><tr><td bgcolor="#F4EFE8" style="background:#F4EFE8;border:1px solid #E3DACD;border-radius:14px;padding:16px 18px;${fonte}">
<div style="font-size:12.5px;line-height:18px;color:#6e5d52;">Data pretendida</div>
<div style="font-size:16px;line-height:1.4;font-weight:500;color:#2D1E17;padding-top:2px;">${esc(quando)}</div>
<div style="font-size:12.5px;line-height:18px;color:#6e5d52;padding-top:12px;">Modelo</div>
<div style="font-size:15px;line-height:1.4;color:#2D1E17;padding-top:2px;">${esc(p.formato)}</div>
</td></tr></table>
<p style="margin:0 0 14px;font-size:15.5px;line-height:1.65;color:#56463c;">O Shelton analisa pessoalmente cada pedido para avaliar se o Advising é adequado ao desafio apresentado e verificar a disponibilidade na agenda.</p>
<p style="margin:0 0 14px;font-size:15.5px;line-height:1.65;color:#56463c;">Caso o teu pedido seja aprovado e exista disponibilidade, entraremos em contacto contigo, através do número indicado no formulário, para confirmar a data e os detalhes da sessão.</p>
<p style="margin:0 0 14px;font-size:15.5px;line-height:1.65;color:#56463c;">Entretanto, começa a organizar as principais dúvidas, desafios e decisões que gostarias de abordar durante o Advising. Quanto mais clareza tiveres sobre o que precisas de resolver, mais produtiva será a nossa sessão.</p>
<p style="margin:8px 0 2px;font-size:15.5px;line-height:1.65;color:#56463c;">Até breve,</p>
<p style="margin:0 0 26px;font-size:15.5px;line-height:1.65;font-weight:500;color:#2D1E17;">Equipa Shelton Douglas</p>`;

  const textoShelton = [`Novo pedido de pré-agenda: ${p.nome}`, `Pré-agenda: ${quando}`, `Formato: ${p.formato}`, `Investimento: ${p.investimento}`, `Fase do projecto: ${p.fase}`, `Facturação média: ${p.facturacao}`, `Principal desafio: ${p.desafio}`, p.detalhe ? `Em poucas palavras: ${p.detalhe}` : "", `Urgência: ${p.urgencia}`, `Quem decide: ${p.decisao}`, `Email: ${p.email}`, `WhatsApp: ${p.whatsapp} (${wa})`].filter(Boolean).join("\n");
  const textoPessoa = `Olá, ${nome1},\n\nO teu pedido de pré-agendamento foi recebido com sucesso.\n\nData pretendida: ${quando}\nModelo: ${p.formato}\n\nO Shelton analisa pessoalmente cada pedido para avaliar se o Advising é adequado ao desafio apresentado e verificar a disponibilidade na agenda.\n\nCaso o teu pedido seja aprovado e exista disponibilidade, entraremos em contacto contigo, através do número indicado no formulário, para confirmar a data e os detalhes da sessão.\n\nEntretanto, começa a organizar as principais dúvidas, desafios e decisões que gostarias de abordar durante o Advising. Quanto mais clareza tiveres sobre o que precisas de resolver, mais produtiva será a nossa sessão.\n\nAté breve,\n\nEquipa Shelton Douglas`;

  const a = await enviar({
    from: `O Conselheiro · Pré-agenda <${DE}>`, to: [SHELTON], reply_to: p.email,
    subject: `Pré-agenda: ${p.nome} · ${extenso(p.data).split(", ")[1]} · ${p.formato.split(",")[0]}`.slice(0, 200),
    html: moldura(`${p.investimento} · ${p.urgencia}`, "Pré-agenda", "Pré-agenda do Advising", corpoShelton, "Pedido feito no site oconselheiro.kingdomcompny.com."),
    text: textoShelton,
  }, `pre-agenda-shelton-${reg.id}`);
  const b = await enviar({
    from: `Equipa Shelton Douglas · O Conselheiro <${DE}>`, to: [p.email], reply_to: SHELTON,
    subject: "Recebemos o teu pedido de Advising",
    html: moldura("O teu pedido de pré-agendamento foi recebido com sucesso.", "Recebemos o teu pedido de Advising", "Advising · Shelton Douglas", corpoPessoa, "Recebes este email porque pediste uma pré-agenda de Advising no site d'O Conselheiro. Para qualquer dúvida, basta responder.<br>Para quem precisa de mais clareza e resultados tangíveis."),
    text: textoPessoa,
  }, `pre-agenda-pessoa-${reg.id}`);

  await admin.from("conselheiro_pedidos").update({ email_shelton: a.id ?? null, email_pessoa: b.id ?? null, erro_envio: [a.erro, b.erro].filter(Boolean).join(" | ") || null }).eq("id", reg.id);
  if (!a.ok) return resp(502, { erro: "envio" });
  return resp(200, { ok: true });
});

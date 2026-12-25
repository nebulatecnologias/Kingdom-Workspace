/* Pedido de pré-agenda do Advising, em página própria (/agendar): passos, calendário e envio para a função conselheiro-pre-agenda (Supabase). */
(function(){
  "use strict";
  var caixa = document.getElementById("pedido");
  if(!caixa) return;
  var form = document.getElementById("form-pedido");
  var passos = [].slice.call(form.querySelectorAll(".passo"));
  var barra = caixa.querySelector(".pedido-barra i");
  var btnVoltar = document.getElementById("pedido-voltar");
  var btnSeg = document.getElementById("pedido-seguinte");
  var erro = document.getElementById("pedido-erro");
  var etapas = [].slice.call(document.querySelectorAll("#pp-etapas li"));
  var MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  var SEMANA = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
  var i = 0, aberto = Date.now(), enviado = false;
  try{ if(window.fbq) window.fbq("track","InitiateCheckout"); }catch(_){}

  function mostrar(){
    passos.forEach(function(p, n){ p.classList.toggle("activo", n === i); });
    document.body.setAttribute("data-passo", String(i));
    etapas.forEach(function(li){
      var de = +li.getAttribute("data-de"), ate = +li.getAttribute("data-ate");
      li.classList.toggle("feita", i > ate || passos[i].hasAttribute("data-fim"));
      li.classList.toggle("actual", i >= de && i <= ate && !passos[i].hasAttribute("data-fim"));
      if(li.classList.contains("actual")) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    if(caixa.getBoundingClientRect().top < 0) window.scrollTo({ top: window.scrollY + caixa.getBoundingClientRect().top, behavior: "instant" });
    var ultimo = passos[i].hasAttribute("data-fim");
    var revisao = passos[i].hasAttribute("data-revisao");
    barra.style.setProperty("--p", ((i + 1) / passos.length).toFixed(3));
    btnVoltar.hidden = i === 0 || ultimo;
    btnSeg.hidden = false;
    btnSeg.firstChild.nodeValue = ultimo ? "Voltar ao site " : revisao ? "Enviar pedido " : "Continuar ";
    erro.textContent = "";
    if(revisao) resumo();
    var f = passos[i].querySelector("input[type=text], input[type=email], input[type=tel], textarea");
    if(f && !ultimo && window.matchMedia("(min-width:700px)").matches) setTimeout(function(){ try{ f.focus({preventScroll:true}); }catch(_){} }, 60);
  }

  function valor(nome){
    var el = form.elements[nome];
    return el ? String(el.value || "").trim() : "";
  }

  function valida(){
    var p = passos[i], obrig = p.getAttribute("data-obrigatorio");
    if(!obrig) return "";
    var faltas = obrig.split(",").filter(function(n){ return !valor(n); });
    if(faltas.indexOf("nome") > -1) return "Escreve o teu nome.";
    if(faltas.indexOf("email") > -1 || (obrig.indexOf("email") > -1 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor("email")))) return "Escreve um email válido.";
    if(faltas.indexOf("whatsapp") > -1 || (obrig.indexOf("whatsapp") > -1 && valor("whatsapp").replace(/\D/g,"").length < 9)) return "Escreve o teu número de WhatsApp.";
    if(faltas.indexOf("data") > -1) return "Escolhe um dia no calendário.";
    if(faltas.indexOf("periodo") > -1 && obrig.indexOf("data") > -1) return "Escolhe a hora de início.";
    if(faltas.length) return "Escolhe uma das opções para continuar.";
    return "";
  }

  btnVoltar.addEventListener("click", function(){ if(i > 0){ i--; mostrar(); } });
  btnSeg.addEventListener("click", function(){
    if(passos[i].hasAttribute("data-fim")){ location.href = "/"; return; }
    var m = valida();
    if(m){ erro.textContent = m; return; }
    if(passos[i].hasAttribute("data-revisao")){ enviar(); return; }
    i++; mostrar();
  });
  form.addEventListener("submit", function(e){ e.preventDefault(); btnSeg.click(); });
  form.addEventListener("change", function(e){
    erro.textContent = "";
    if(e.target.name === "formato") document.getElementById("valor-escolhido").textContent = e.target.getAttribute("data-valor") || "este valor";
    if(e.target.type === "radio" && passos[i].hasAttribute("data-avanca")){
      erro.textContent = "";
      setTimeout(function(){ if(!valida()){ i++; mostrar(); } }, 260);
    }
  });

  /* ---- calendário: de amanhã até 60 dias, só de segunda a sexta-feira ---- */
  var calDias = document.getElementById("cal-dias"), calMes = document.getElementById("cal-mes");
  var calAnt = document.getElementById("cal-ant"), calSeg = document.getElementById("cal-seg");
  var hoje = new Date(); hoje.setHours(0,0,0,0);
  var min = new Date(hoje); min.setDate(min.getDate() + 1);
  var max = new Date(hoje); max.setDate(max.getDate() + 60);
  var vista = new Date(min.getFullYear(), min.getMonth(), 1);
  var iso = function(d){ return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); };
  var porExtenso = function(s){ if(!s) return ""; var p = s.split("-").map(Number), d = new Date(p[0], p[1]-1, p[2]); return SEMANA[d.getDay()] + ", " + d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); };
  function desenha(){
    calMes.textContent = MESES[vista.getMonth()] + " de " + vista.getFullYear();
    calAnt.disabled = vista <= new Date(min.getFullYear(), min.getMonth(), 1);
    calSeg.disabled = new Date(vista.getFullYear(), vista.getMonth() + 1, 1) > max;
    var primeiro = new Date(vista.getFullYear(), vista.getMonth(), 1);
    var desloc = (primeiro.getDay() + 6) % 7, total = new Date(vista.getFullYear(), vista.getMonth() + 1, 0).getDate();
    var escolhido = form.elements.data.value, h = "";
    for(var k = 0; k < desloc; k++) h += "<span></span>";
    for(var d = 1; d <= total; d++){
      var dt = new Date(vista.getFullYear(), vista.getMonth(), d), s = iso(dt);
      var off = dt < min || dt > max || dt.getDay() === 0 || dt.getDay() === 6;
      h += '<button type="button" data-d="' + s + '"' + (off ? " disabled" : "") + (s === escolhido ? ' class="escolhido" aria-pressed="true"' : ' aria-pressed="false"') + ' aria-label="' + porExtenso(s) + '">' + d + "</button>";
    }
    calDias.innerHTML = h;
  }
  calDias.addEventListener("click", function(e){
    var b = e.target.closest("button[data-d]"); if(!b || b.disabled) return;
    form.elements.data.value = b.getAttribute("data-d");
    document.getElementById("cal-escolha").innerHTML = "Escolheste <b>" + porExtenso(b.getAttribute("data-d")) + "</b>.";
    erro.textContent = ""; desenha();
  });
  calAnt.addEventListener("click", function(){ vista = new Date(vista.getFullYear(), vista.getMonth() - 1, 1); desenha(); });
  calSeg.addEventListener("click", function(){ vista = new Date(vista.getFullYear(), vista.getMonth() + 1, 1); desenha(); });
  desenha();

  /* ---- revisão das respostas ---- */
  var ROTULOS = [["nome","Nome"],["email","Email"],["whatsapp","WhatsApp"],["fase","Fase do projecto"],["facturacao","Facturação média"],["desafio","Principal desafio"],["detalhe","Em poucas palavras"],["urgencia","Urgência"],["decisao","Quem decide"],["formato","Formato"],["investimento","Investimento"],["data","Pré-agenda"],["periodo","Hora"]];
  function esc(v){ return String(v).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function resumo(){
    document.getElementById("resumo-pedido").innerHTML = ROTULOS.map(function(r){
      var v = r[0] === "data" ? porExtenso(valor("data")) : valor(r[0]);
      return v ? "<div><dt>" + r[1] + "</dt><dd>" + esc(v) + "</dd></div>" : "";
    }).join("");
  }

  function enviar(){
    var dados = {};
    ROTULOS.forEach(function(r){ dados[r[0]] = valor(r[0]); });
    dados.data_extenso = porExtenso(dados.data);
    dados.site = valor("site_empresa");
    dados.tempo = Math.round((Date.now() - aberto) / 1000);
    dados.origem = location.href.slice(0, 300);
    btnSeg.disabled = true; btnSeg.firstChild.nodeValue = "A enviar… ";
    fetch("https://epqfotzxrcyligwpauwk.supabase.co/functions/v1/conselheiro-pre-agenda", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(dados) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if(!r.ok || !j.ok) throw new Error(j.erro || "falha"); return j; }); })
      .then(function(){
        enviado = true; i = passos.length - 1;
        document.getElementById("feito-nome").textContent = dados.nome.split(" ")[0];
        document.getElementById("feito-data").textContent = dados.data_extenso + (dados.periodo ? ", às " + dados.periodo : "");
        document.getElementById("feito-email").textContent = dados.email;
        mostrar();
        try{ if(window.fbq) window.fbq("track","Lead"); }catch(_){}
      })
      .catch(function(){
        erro.innerHTML = "Não foi possível enviar agora. Tenta de novo daqui a pouco ou escreve para <a href=\"mailto:shelton.d@kingdomcompany.co.za\">shelton.d@kingdomcompany.co.za</a>.";
      })
      .then(function(){ btnSeg.disabled = false; if(!enviado) btnSeg.firstChild.nodeValue = "Enviar pedido "; });
  }

  mostrar();
})();

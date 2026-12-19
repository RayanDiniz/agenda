// Agenda da ZinidTech: calendário com compromissos e lista de tarefas, tudo no aparelho, sem conta e sem internet.
(function () {
  "use strict";
  const CHAVE = "zt-agenda";
  const $ = (id) => document.getElementById(id);
  const MESES_NOME = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const DIAS_NOME = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  let dados = ZT.carregar(CHAVE, null);
  if (!dados || !Array.isArray(dados.eventos) || !Array.isArray(dados.tarefas)) dados = { versao: 1, eventos: [], tarefas: [] };
  const guardar = () => ZT.salvar(CHAVE, dados);

  // ---------- Datas (sempre no horário local, como "AAAA-MM-DD") ----------
  const chaveData = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const deChave = (c) => { const [a, m, d] = c.split("-").map(Number); return new Date(a, m - 1, d); };
  const hojeChave = () => chaveData(new Date());
  const somarDias = (c, n) => { const d = deChave(c); d.setDate(d.getDate() + n); return chaveData(d); };
  const valida = (c) => typeof c === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c);

  // "hoje", "amanhã", "ontem", "seg, 22 dez" ou "22 dez 2027"
  function dataCurtaDia(c) {
    const hoje = hojeChave();
    if (c === hoje) return "hoje";
    if (c === somarDias(hoje, 1)) return "amanhã";
    if (c === somarDias(hoje, -1)) return "ontem";
    const d = deChave(c);
    const texto = `${d.getDate()} ${ZT.MESES[d.getMonth()]}`;
    if (d.getFullYear() !== new Date().getFullYear()) return `${texto} ${d.getFullYear()}`;
    return `${DIAS_NOME[d.getDay()].slice(0, 3)}, ${texto}`;
  }
  function dataLonga(c) {
    const d = deChave(c);
    const nome = DIAS_NOME[d.getDay()];
    const base = `${nome.charAt(0).toUpperCase() + nome.slice(1)}, ${d.getDate()} de ${MESES_NOME[d.getMonth()]}`;
    return c === hojeChave() ? `Hoje · ${base}` : base;
  }

  // ---------- Ícones ----------
  $("ir-hoje").innerHTML = ZT.icone("hoje");
  $("abrir-menu").innerHTML = ZT.icone("opcoes");
  $("exportar").innerHTML = ZT.icone("exportar") + "Exportar cópia";
  $("importar").innerHTML = ZT.icone("importar") + "Importar cópia";
  $("mes-anterior").innerHTML = ZT.icone("voltar");
  $("mes-seguinte").innerHTML = ZT.icone("avancar");
  $("novo").innerHTML = ZT.icone("mais");
  $("botao-rapida").innerHTML = ZT.icone("mais");
  $("fechar-folha").innerHTML = ZT.icone("fechar");
  $("apagar").innerHTML = ZT.icone("lixeira");
  document.querySelectorAll(".aba-icone").forEach((el) => { el.outerHTML = ZT.icone(el.dataset.icone); });

  // ---------- Estado da tela ----------
  let aba = "calendario";
  let selecionado = hojeChave();
  let mesVisto = deChave(selecionado); mesVisto.setDate(1);
  let feitasAbertas = false;

  // ---------- Calendário ----------
  const eventosDoDia = (c) => dados.eventos.filter((e) => e.data === c).sort((a, b) => (a.inicio || "").localeCompare(b.inicio || ""));
  const tarefasDoDia = (c) => dados.tarefas.filter((t) => t.data === c).sort((a, b) => a.feita - b.feita || a.criada - b.criada);

  function desenharMes() {
    const ano = mesVisto.getFullYear();
    const mes = mesVisto.getMonth();
    $("mes-nome").textContent = `${MESES_NOME[mes].charAt(0).toUpperCase() + MESES_NOME[mes].slice(1)} ${ano}`;
    const inicio = new Date(ano, mes, 1 - new Date(ano, mes, 1).getDay());
    const hoje = hojeChave();
    const comEvento = new Set(dados.eventos.map((e) => e.data));
    const comTarefa = new Set(dados.tarefas.filter((t) => !t.feita && t.data).map((t) => t.data));
    const dias = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
      if (i === 35 && d.getMonth() !== mes) break; // não mostra uma 6ª semana vazia
      const c = chaveData(d);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dia" + (d.getMonth() !== mes ? " fora" : "") + (c === hoje ? " hoje" : "") + (c === selecionado ? " selecionado" : "");
      b.dataset.data = c;
      b.setAttribute("role", "gridcell");
      b.setAttribute("aria-selected", String(c === selecionado));
      const marcas = [];
      if (comEvento.has(c)) marcas.push("compromisso");
      if (comTarefa.has(c)) marcas.push("tarefa");
      b.setAttribute("aria-label", dataLonga(c) + (marcas.length ? ", tem " + marcas.join(" e ") : ""));
      b.innerHTML = `<span class="num">${d.getDate()}</span><span class="pontos">${comEvento.has(c) ? "<i></i>" : ""}${comTarefa.has(c) ? '<i class="t"></i>' : ""}</span>`;
      dias.push(b);
    }
    $("mes").replaceChildren(...dias);
  }

  function itemEvento(e) {
    const li = document.createElement("li");
    const hora = e.inicio ? `${e.inicio}${e.fim ? `<small>${e.fim}</small>` : ""}` : "<small>dia</small><small>inteiro</small>";
    li.innerHTML = `<div class="zt-cartao item" data-evento="${e.id}" role="button" tabindex="0">
      <div class="hora">${hora}</div><div class="barra"></div>
      <div class="info"><strong>${ZT.escapar(e.titulo)}</strong>${e.nota ? `<span>${ZT.escapar(e.nota)}</span>` : ""}</div></div>`;
    return li;
  }

  function itemTarefa(t, comData) {
    const li = document.createElement("li");
    let etiqueta = "";
    if (comData && t.data) {
      const atrasada = !t.feita && t.data < hojeChave();
      etiqueta = `<span class="zt-etiqueta ${atrasada ? "etiqueta-atrasada" : t.data === hojeChave() && !t.feita ? "zt-etiqueta--destaque" : ""}">${dataCurtaDia(t.data)}</span>`;
    }
    li.innerHTML = `<div class="zt-cartao item${t.feita ? " feita" : ""}" data-tarefa="${t.id}" role="button" tabindex="0">
      <input type="checkbox" class="zt-check" ${t.feita ? "checked" : ""} aria-label="${t.feita ? "Desmarcar" : "Concluir"} ${ZT.escapar(t.titulo)}">
      <div class="info"><strong>${ZT.escapar(t.titulo)}</strong></div>${etiqueta}</div>`;
    return li;
  }

  function desenharDia() {
    $("dia-nome").textContent = dataLonga(selecionado);
    const itens = [...eventosDoDia(selecionado).map(itemEvento), ...tarefasDoDia(selecionado).map((t) => itemTarefa(t, false))];
    $("dia-itens").replaceChildren(...itens);
    $("dia-vazio").hidden = itens.length > 0;
  }

  // ---------- Tarefas ----------
  function grupo(titulo, lista, classe, extra) {
    const sec = document.createElement("section");
    sec.innerHTML = `<div class="grupo-topo"><h3 class="zt-rotulo ${classe || ""}">${titulo}</h3></div><ul class="zt-lista"></ul>`;
    if (extra) sec.querySelector(".grupo-topo").appendChild(extra);
    sec.querySelector("ul").replaceChildren(...lista.map((t) => itemTarefa(t, true)));
    return sec;
  }

  function desenharTarefas() {
    const hoje = hojeChave();
    const pendentes = dados.tarefas.filter((t) => !t.feita);
    const porData = (a, b) => a.data.localeCompare(b.data) || a.criada - b.criada;
    const atrasadas = pendentes.filter((t) => t.data && t.data < hoje).sort(porData);
    const deHoje = pendentes.filter((t) => t.data === hoje).sort(porData);
    const proximas = pendentes.filter((t) => t.data && t.data > hoje).sort(porData);
    const semData = pendentes.filter((t) => !t.data).sort((a, b) => a.criada - b.criada);
    const feitas = dados.tarefas.filter((t) => t.feita).sort((a, b) => (b.feitaEm || 0) - (a.feitaEm || 0));

    const secoes = [];
    if (atrasadas.length) secoes.push(grupo("Atrasadas", atrasadas, "atrasadas"));
    if (deHoje.length) secoes.push(grupo("Hoje", deHoje));
    if (proximas.length) secoes.push(grupo("Próximas", proximas));
    if (semData.length) secoes.push(grupo("Sem data", semData));
    if (feitas.length) {
      const sec = document.createElement("section");
      sec.innerHTML = `<div class="grupo-topo">
        <h3 class="zt-rotulo"><button type="button" class="abrir-feitas zt-rotulo" aria-expanded="${feitasAbertas}" id="abrir-feitas">${ZT.icone("avancar")}Concluídas (${feitas.length})</button></h3>
        <button type="button" class="zt-botao zt-botao--texto" id="limpar-feitas">Limpar</button></div><ul class="zt-lista" ${feitasAbertas ? "" : "hidden"}></ul>`;
      sec.querySelector(".abrir-feitas").style.margin = "0";
      sec.querySelector("ul").replaceChildren(...feitas.map((t) => itemTarefa(t, true)));
      secoes.push(sec);
    }
    $("grupos").replaceChildren(...secoes);
    $("tarefas-vazio").hidden = dados.tarefas.length > 0;
    const n = atrasadas.length + deHoje.length;
    $("contador").textContent = n;
    $("contador").hidden = n === 0;
  }

  function desenhar() {
    desenharMes();
    desenharDia();
    desenharTarefas();
  }

  // ---------- Abas ----------
  function trocarAba(nova) {
    aba = nova;
    $("aba-calendario").hidden = aba !== "calendario";
    $("aba-tarefas").hidden = aba !== "tarefas";
    document.querySelectorAll(".aba").forEach((b) => {
      const ativa = b.dataset.aba === aba;
      b.classList.toggle("ativa", ativa);
      if (ativa) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    $("titulo-tela").firstChild.textContent = aba === "calendario" ? "Agenda" : "Tarefas";
    $("ir-hoje").hidden = aba !== "calendario";
  }
  document.querySelectorAll(".aba").forEach((b) => b.addEventListener("click", () => trocarAba(b.dataset.aba)));

  // ---------- Navegação no calendário ----------
  function mudarMes(n) {
    mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() + n, 1);
    desenharMes();
  }
  function selecionar(c) {
    selecionado = c;
    const d = deChave(c);
    if (d.getMonth() !== mesVisto.getMonth() || d.getFullYear() !== mesVisto.getFullYear()) mesVisto = new Date(d.getFullYear(), d.getMonth(), 1);
    desenharMes();
    desenharDia();
  }
  $("mes-anterior").addEventListener("click", () => mudarMes(-1));
  $("mes-seguinte").addEventListener("click", () => mudarMes(1));
  $("ir-hoje").addEventListener("click", () => selecionar(hojeChave()));
  $("mes").addEventListener("click", (e) => {
    const b = e.target.closest(".dia");
    if (b) selecionar(b.dataset.data);
  });
  document.addEventListener("keydown", (e) => {
    if (!$("folha").hidden || aba !== "calendario" || /input|textarea/i.test(e.target.tagName)) return;
    const passos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (passos[e.key]) {
      e.preventDefault();
      selecionar(somarDias(selecionado, passos[e.key]));
      const atual = $("mes").querySelector(".selecionado");
      atual && atual.focus();
    } else if (e.key === "PageUp") mudarMes(-1);
    else if (e.key === "PageDown") mudarMes(1);
  });

  // ---------- Marcar tarefa e abrir itens ----------
  function alternarTarefa(id) {
    const t = dados.tarefas.find((x) => x.id === id);
    if (!t) return;
    t.feita = !t.feita;
    t.feitaEm = t.feita ? Date.now() : null;
    guardar();
    desenhar();
  }
  function aoClicarItem(e) {
    const tarefa = e.target.closest("[data-tarefa]");
    const evento = e.target.closest("[data-evento]");
    if (tarefa && e.target.classList.contains("zt-check")) { alternarTarefa(tarefa.dataset.tarefa); return; }
    if (tarefa) abrirFolha("tarefa", tarefa.dataset.tarefa);
    else if (evento) abrirFolha("evento", evento.dataset.evento);
  }
  $("dia-itens").addEventListener("click", aoClicarItem);
  $("grupos").addEventListener("click", (e) => {
    if (e.target.closest("#abrir-feitas")) { feitasAbertas = !feitasAbertas; desenharTarefas(); return; }
    if (e.target.closest("#limpar-feitas")) { limparFeitas(); return; }
    aoClicarItem(e);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".item[role=button]")) { e.preventDefault(); e.target.click(); }
  });

  function limparFeitas() {
    const antes = dados.tarefas.slice();
    const n = antes.filter((t) => t.feita).length;
    dados.tarefas = dados.tarefas.filter((t) => !t.feita);
    guardar();
    desenhar();
    ZT.aviso(`${n} ${n === 1 ? "tarefa concluída apagada" : "tarefas concluídas apagadas"}.`, "Desfazer", () => {
      dados.tarefas = antes;
      guardar();
      desenhar();
    });
  }

  // Tarefa rápida (sem data)
  $("nova-rapida").addEventListener("submit", (e) => {
    e.preventDefault();
    const titulo = $("tarefa-rapida").value.trim();
    if (!titulo) return;
    dados.tarefas.push({ id: ZT.novoId(), titulo, data: "", feita: false, criada: Date.now(), feitaEm: null });
    $("tarefa-rapida").value = "";
    guardar();
    desenhar();
  });

  // ---------- Folha: criar e editar ----------
  let edicao = null; // { tipo, id } ou null para novo
  let tipoAtual = "evento";

  function definirTipo(tipo) {
    tipoAtual = tipo;
    $("formulario").dataset.tipo = tipo;
    $("tipo").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.tipo === tipo)));
    $("f-titulo").placeholder = tipo === "evento" ? "Ex.: Reunião com cliente" : "Ex.: Enviar proposta";
    atualizarSemData();
  }
  function atualizarSemData() {
    const sem = tipoAtual === "tarefa" && $("f-sem-data").checked;
    $("f-data").disabled = sem;
  }
  $("tipo").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && !edicao) definirTipo(b.dataset.tipo);
  });
  $("f-sem-data").addEventListener("change", atualizarSemData);

  function abrirFolha(tipo, id) {
    const item = id ? (tipo === "evento" ? dados.eventos : dados.tarefas).find((x) => x.id === id) : null;
    edicao = item ? { tipo, id } : null;
    definirTipo(tipo);
    $("tipo").hidden = !!item;
    $("folha-titulo").textContent = item ? (tipo === "evento" ? "Compromisso" : "Tarefa") : "Novo";
    $("apagar").hidden = !item;
    $("f-titulo").value = item ? item.titulo : "";
    $("f-data").value = item ? item.data || selecionado : selecionado;
    $("f-sem-data").checked = !!item && tipo === "tarefa" && !item.data;
    $("f-inicio").value = item && tipo === "evento" ? item.inicio || "" : "";
    $("f-fim").value = item && tipo === "evento" ? item.fim || "" : "";
    $("f-nota").value = item && tipo === "evento" ? item.nota || "" : "";
    $("erro-titulo").hidden = true;
    $("erro-hora").hidden = true;
    atualizarSemData();
    $("folha").hidden = false;
    $("principal").setAttribute("aria-hidden", "true");
    history.pushState({ folha: true }, "");
    if (!item) $("f-titulo").focus();
  }
  function fecharFolha() {
    $("folha").hidden = true;
    $("principal").removeAttribute("aria-hidden");
    edicao = null;
  }
  $("novo").addEventListener("click", () => abrirFolha(aba === "tarefas" ? "tarefa" : "evento"));
  $("fechar-folha").addEventListener("click", () => history.back());
  window.addEventListener("popstate", () => { if (!$("folha").hidden) fecharFolha(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("folha").hidden) history.back(); });

  $("formulario").addEventListener("submit", (e) => {
    e.preventDefault();
    const titulo = $("f-titulo").value.trim();
    const semData = tipoAtual === "tarefa" && $("f-sem-data").checked;
    const data = semData ? "" : valida($("f-data").value) ? $("f-data").value : selecionado;
    const inicio = $("f-inicio").value;
    const fim = inicio ? $("f-fim").value : "";
    $("erro-titulo").hidden = !!titulo;
    $("erro-hora").hidden = !(tipoAtual === "evento" && inicio && fim && fim <= inicio);
    if (!titulo) { $("f-titulo").focus(); return; }
    if (!$("erro-hora").hidden) { $("f-fim").focus(); return; }

    if (tipoAtual === "evento") {
      const campos = { titulo, data, inicio, fim, nota: $("f-nota").value.trim() };
      const atual = edicao && dados.eventos.find((x) => x.id === edicao.id);
      if (atual) Object.assign(atual, campos);
      else dados.eventos.push({ id: ZT.novoId(), criado: Date.now(), ...campos });
    } else {
      const atual = edicao && dados.tarefas.find((x) => x.id === edicao.id);
      if (atual) Object.assign(atual, { titulo, data });
      else dados.tarefas.push({ id: ZT.novoId(), titulo, data, feita: false, criada: Date.now(), feitaEm: null });
    }
    guardar();
    if (data && aba === "calendario") selecionar(data); // no calendário, mostra o dia do item salvo
    desenhar();
    history.back();
  });

  $("apagar").addEventListener("click", () => {
    if (!edicao) return;
    const lista = edicao.tipo === "evento" ? dados.eventos : dados.tarefas;
    const pos = lista.findIndex((x) => x.id === edicao.id);
    if (pos < 0) return;
    const [removido] = lista.splice(pos, 1);
    const tipo = edicao.tipo;
    guardar();
    desenhar();
    history.back();
    ZT.aviso(tipo === "evento" ? "Compromisso apagado." : "Tarefa apagada.", "Desfazer", () => {
      (tipo === "evento" ? dados.eventos : dados.tarefas).splice(pos, 0, removido);
      guardar();
      desenhar();
    });
  });

  // ---------- Menu: exportar e importar ----------
  function menu(aberto) {
    $("menu").hidden = !aberto;
    $("abrir-menu").setAttribute("aria-expanded", String(aberto));
  }
  $("abrir-menu").addEventListener("click", (e) => { e.stopPropagation(); menu($("menu").hidden); });
  document.addEventListener("click", () => menu(false));
  $("exportar").addEventListener("click", () => ZT.exportar(`agenda-zinidtech-${hojeChave()}.json`, dados));
  $("importar").addEventListener("click", async () => {
    const lido = await ZT.importar();
    if (!lido) return;
    let n = 0;
    for (const e of Array.isArray(lido.eventos) ? lido.eventos : []) {
      if (!e || typeof e.id !== "string" || !valida(e.data) || dados.eventos.some((x) => x.id === e.id)) continue;
      dados.eventos.push({ id: e.id, titulo: String(e.titulo || "Sem título"), data: e.data, inicio: /^\d\d:\d\d$/.test(e.inicio) ? e.inicio : "",
        fim: /^\d\d:\d\d$/.test(e.fim) ? e.fim : "", nota: String(e.nota || ""), criado: Number(e.criado) || Date.now() });
      n++;
    }
    for (const t of Array.isArray(lido.tarefas) ? lido.tarefas : []) {
      if (!t || typeof t.id !== "string" || dados.tarefas.some((x) => x.id === t.id)) continue;
      dados.tarefas.push({ id: t.id, titulo: String(t.titulo || "Sem título"), data: valida(t.data) ? t.data : "", feita: !!t.feita,
        criada: Number(t.criada) || Date.now(), feitaEm: Number(t.feitaEm) || null });
      n++;
    }
    guardar();
    desenhar();
    ZT.aviso(`${n} ${n === 1 ? "item novo importado" : "itens novos importados"}.`);
  });

  // Virou o dia com o app aberto: atualiza "hoje".
  let ultimoDia = hojeChave();
  setInterval(() => {
    if (hojeChave() !== ultimoDia) { ultimoDia = hojeChave(); desenhar(); }
  }, 60000);
  window.addEventListener("storage", (e) => {
    if (e.key === CHAVE && $("folha").hidden) { dados = ZT.carregar(CHAVE, dados); desenhar(); }
  });

  trocarAba("calendario");
  desenhar();
})();

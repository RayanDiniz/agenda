// Regras de datas e de dados da Agenda, sem tela: contas com datas no horário local e conferência do que vem
// do armazenamento ou de um arquivo importado. Usado pelo app (window.AgendaDatas) e pelos testes (require).
(function (raiz) {
  "use strict";
  const MAX_TITULO = 200;
  const MAX_NOTA = 5000;
  const MAX_ITENS = 10000;

  // ---------- Datas (sempre no horário local, como "AAAA-MM-DD") ----------
  const chaveData = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const deChave = (c) => { const [a, m, d] = c.split("-").map(Number); return new Date(a, m - 1, d); };
  const somarDias = (c, n) => { const d = deChave(c); d.setDate(d.getDate() + n); return chaveData(d); };
  // Aceita só datas que existem no calendário (31/02 não passa).
  const valida = (c) => typeof c === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c) && chaveData(deChave(c)) === c;
  const horaValida = (h) => typeof h === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(h);

  // ---------- Dados ----------
  const texto = (v, max, padrao) => (typeof v === "string" && v.trim() ? v.slice(0, max) : padrao);
  const numero = (v) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
  // O id vai para um atributo do HTML, então só aceita letras e números.
  const idValido = (v) => typeof v === "string" && /^[a-z0-9]{1,40}$/i.test(v);

  function limparEvento(e, novoId) {
    if (!e || typeof e !== "object" || !valida(e.data)) return null;
    const inicio = horaValida(e.inicio) ? e.inicio : "";
    const fim = inicio && horaValida(e.fim) && e.fim > inicio ? e.fim : "";
    return {
      id: idValido(e.id) ? e.id : novoId(),
      titulo: texto(e.titulo, MAX_TITULO, "Sem título"),
      data: e.data,
      inicio,
      fim,
      nota: typeof e.nota === "string" ? e.nota.slice(0, MAX_NOTA) : "",
      criado: numero(e.criado) || Date.now(),
    };
  }

  function limparTarefa(t, novoId) {
    if (!t || typeof t !== "object") return null;
    const feita = t.feita === true;
    return {
      id: idValido(t.id) ? t.id : novoId(),
      titulo: texto(t.titulo, MAX_TITULO, "Sem título"),
      data: valida(t.data) ? t.data : "",
      feita,
      criada: numero(t.criada) || Date.now(),
      feitaEm: feita ? numero(t.feitaEm) : null,
    };
  }

  function limparLista(lista, limpar, novoId) {
    const vistos = new Set();
    const saida = [];
    for (const item of (Array.isArray(lista) ? lista : []).slice(0, MAX_ITENS)) {
      const limpo = limpar(item, novoId);
      if (!limpo || vistos.has(limpo.id)) continue;
      vistos.add(limpo.id);
      saida.push(limpo);
    }
    return saida;
  }

  function limparDados(d, novoId) {
    const ok = d && typeof d === "object";
    return {
      versao: 1,
      eventos: limparLista(ok ? d.eventos : null, limparEvento, novoId),
      tarefas: limparLista(ok ? d.tarefas : null, limparTarefa, novoId),
    };
  }

  // Junta uma cópia importada: só entram itens com id que ainda não existe. Devolve quantos entraram.
  function mesclar(dados, lido, novoId) {
    const recebido = limparDados(lido, novoId);
    let n = 0;
    for (const nome of ["eventos", "tarefas"]) {
      for (const item of recebido[nome]) {
        if (dados[nome].length >= MAX_ITENS || dados[nome].some((x) => x.id === item.id)) continue;
        dados[nome].push(item);
        n++;
      }
    }
    return n;
  }

  const api = { chaveData, deChave, somarDias, valida, horaValida, limparEvento, limparTarefa, limparDados, mesclar };
  if (typeof module === "object" && module.exports) module.exports = api;
  else raiz.AgendaDatas = api;
})(typeof window !== "undefined" ? window : globalThis);

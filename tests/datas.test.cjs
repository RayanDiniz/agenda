// Testes das regras de datas e de dados da Agenda (rodam com `npm test`, sem navegador).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const A = require("../web/js/datas.js");

let contador = 0;
const novoId = () => `novo${++contador}`;

test("datas: chave, volta e soma de dias no horário local", () => {
  assert.equal(A.chaveData(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(A.chaveData(A.deChave("2026-12-20")), "2026-12-20");
  assert.equal(A.somarDias("2026-12-31", 1), "2027-01-01");
  assert.equal(A.somarDias("2028-03-01", -1), "2028-02-29");
});

test("valida aceita só datas que existem", () => {
  assert.equal(A.valida("2026-12-20"), true);
  assert.equal(A.valida("2026-02-31"), false);
  assert.equal(A.valida("2026-13-01"), false);
  assert.equal(A.valida("20-12-2026"), false);
  assert.equal(A.valida(null), false);
  assert.equal(A.horaValida("09:30"), true);
  assert.equal(A.horaValida("24:00"), false);
  assert.equal(A.horaValida("9:30"), false);
});

test("compromisso: corrige horas e descarta o que não tem data", () => {
  const e = A.limparEvento({ id: "abc1", titulo: "Dentista", data: "2026-12-22", inicio: "10:00", fim: "09:00", nota: 3 }, novoId);
  assert.equal(e.inicio, "10:00");
  assert.equal(e.fim, "");
  assert.equal(e.nota, "");
  assert.equal(A.limparEvento({ id: "x", titulo: "Sem data" }, novoId), null);
  assert.equal(A.limparEvento({ titulo: "a", data: "2026-12-22", fim: "11:00" }, novoId).fim, "");
});

test("id com aspas ou HTML vira um id novo", () => {
  const t = A.limparTarefa({ id: '" onmouseover="alert(1)', titulo: "Teste" }, novoId);
  assert.match(t.id, /^novo\d+$/);
  const e = A.limparEvento({ id: "<img src=x>", titulo: "T", data: "2026-12-22" }, novoId);
  assert.match(e.id, /^novo\d+$/);
});

test("tarefa: título vazio vira Sem título e feitaEm só vale se estiver feita", () => {
  const t = A.limparTarefa({ id: "t1", titulo: "   ", data: "ontem", feita: "sim", feitaEm: 123 }, novoId);
  assert.equal(t.titulo, "Sem título");
  assert.equal(t.data, "");
  assert.equal(t.feita, false);
  assert.equal(t.feitaEm, null);
});

test("limparDados aguenta lixo e tira ids repetidos", () => {
  assert.deepEqual(A.limparDados(null, novoId), { versao: 1, eventos: [], tarefas: [] });
  assert.deepEqual(A.limparDados("texto", novoId), { versao: 1, eventos: [], tarefas: [] });
  const d = A.limparDados({ eventos: "x", tarefas: [{ id: "a", titulo: "1" }, { id: "a", titulo: "2" }, 5] }, novoId);
  assert.deepEqual(d.eventos, []);
  assert.equal(d.tarefas.length, 1);
  assert.equal(d.tarefas[0].titulo, "1");
});

test("mesclar só acrescenta itens novos", () => {
  const dados = A.limparDados({ tarefas: [{ id: "a", titulo: "Velha" }] }, novoId);
  const n = A.mesclar(dados, { tarefas: [{ id: "a", titulo: "Outra" }, { id: "b", titulo: "Nova" }],
    eventos: [{ id: "c", titulo: "Reunião", data: "2026-12-23", inicio: "14:00", fim: "15:00" }] }, novoId);
  assert.equal(n, 2);
  assert.equal(dados.tarefas.find((t) => t.id === "a").titulo, "Velha");
  assert.equal(dados.eventos[0].fim, "15:00");
});

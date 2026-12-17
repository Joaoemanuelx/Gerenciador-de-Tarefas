import { describe, expect, it } from "@jest/globals";
import { createUserSchema } from "../../src/middlewares/userValidator.js";
import {
  createTarefaSchema,
  updateTarefaSchema
} from "../../src/middlewares/tarefaValidator.js";
import {
  createProjetoSchema,
  updateProjetoSchema
} from "../../src/middlewares/projetoValidator.js";

describe("createUserSchema", () => {
  it("aceita dados válidos e rejeita senha sem maiúscula ou número", () => {
    expect(createUserSchema.safeParse({
      nome: "Joao",
      email: "joao@example.com",
      password: "Senha123"
    }).success).toBe(true);

    expect(createUserSchema.safeParse({
      nome: "Joao",
      email: "joao@example.com",
      password: "senha123"
    }).success).toBe(false);
  });

  it("rejeita nome curto, email inválido e senha curta", () => {
    expect(createUserSchema.safeParse({
      nome: "J",
      email: "invalido",
      password: "S1"
    }).success).toBe(false);
  });
});

describe("schemas de tarefa", () => {
  it("aplica status padrão e permite descrição opcional na criação", () => {
    expect(createTarefaSchema.parse({ nome: "Tarefa" })).toEqual({
      nome: "Tarefa",
      status: "EmEspera"
    });
  });

  it("rejeita status desconhecido e nome acima do limite", () => {
    expect(createTarefaSchema.safeParse({
      nome: "Tarefa",
      status: "Desconhecido"
    }).success).toBe(false);
    expect(createTarefaSchema.safeParse({
      nome: "x".repeat(101)
    }).success).toBe(false);
  });

  it("aceita atualização parcial e rejeita status inválido", () => {
    expect(updateTarefaSchema.safeParse({ status: "Concluido" }).success).toBe(true);
    expect(updateTarefaSchema.safeParse({ status: "Pendente" }).success).toBe(false);
  });
});

describe("schemas de projeto", () => {
  it("aceita projeto com descrição opcional", () => {
    expect(createProjetoSchema.safeParse({ nome: "Projeto" }).success).toBe(true);
  });

  it("rejeita nome vazio e descrição acima do limite", () => {
    expect(createProjetoSchema.safeParse({ nome: "" }).success).toBe(false);
    expect(createProjetoSchema.safeParse({
      nome: "Projeto",
      descricao: "x".repeat(256)
    }).success).toBe(false);
  });

  it("aceita atualização parcial", () => {
    expect(updateProjetoSchema.safeParse({ nome: "Novo nome" }).success).toBe(true);
    expect(updateProjetoSchema.safeParse({ descricao: "x".repeat(256) }).success).toBe(false);
  });
});

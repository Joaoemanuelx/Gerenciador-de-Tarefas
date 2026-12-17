import { Status } from "@prisma/client";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const prismaMock = {
  projeto: { findFirst: jest.fn<(...args: never[]) => Promise<unknown>>() },
  tarefa: {
    create: jest.fn<(...args: never[]) => Promise<unknown>>(),
    findUnique: jest.fn<(...args: never[]) => Promise<unknown>>(),
    update: jest.fn<(...args: never[]) => Promise<unknown>>(),
    delete: jest.fn<(...args: never[]) => Promise<unknown>>()
  }
};

jest.unstable_mockModule("../../src/database/prisma.js", () => ({
  prisma: prismaMock
}));

const { TarefaService } = await import("../../src/services/tarefaService.js");

describe("TarefaService", () => {
  const service = new TarefaService();
  const createdAt = new Date("2026-01-01T00:00:00.000Z");
  const task = {
    id: "task-1",
    nome: "Tarefa",
    descricao: "Descrição",
    status: Status.EmEspera,
    projetoId: "project-1",
    createdAt,
    updatedAt: createdAt
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("cria tarefa dentro de projeto pertencente ao usuário", async () => {
    prismaMock.projeto.findFirst.mockResolvedValue({ id: task.projetoId });
    prismaMock.tarefa.create.mockResolvedValue(task);

    await expect(service.createTarefa({
      nome: task.nome,
      descricao: task.descricao,
      projetoId: task.projetoId,
      userId: "user-1"
    })).resolves.toEqual({
      nome: task.nome,
      descricao: task.descricao,
      status: task.status,
      createdAt
    });
    expect(prismaMock.projeto.findFirst).toHaveBeenCalledWith({
      where: { id: task.projetoId, userId: "user-1" }
    });
  });

  it("rejeita criação quando projeto não pertence ao usuário", async () => {
    prismaMock.projeto.findFirst.mockResolvedValue(null);

    await expect(service.createTarefa({
      nome: task.nome,
      descricao: task.descricao,
      projetoId: task.projetoId,
      userId: "user-1"
    })).rejects.toThrow("Projeto não encontrado");
    expect(prismaMock.tarefa.create).not.toHaveBeenCalled();
  });

  it("busca tarefa por id", async () => {
    prismaMock.tarefa.findUnique.mockResolvedValue(task);

    await expect(service.listarPorId(task.id)).resolves.toEqual({
      nome: task.nome,
      descricao: task.descricao,
      status: task.status,
      createdAt
    });
  });

  it("falha ao buscar tarefa inexistente", async () => {
    prismaMock.tarefa.findUnique.mockResolvedValue(null);

    await expect(service.listarPorId("missing")).rejects.toThrow("Tarefa não encontrada");
  });

  it("atualiza nome, descrição e status", async () => {
    prismaMock.tarefa.update.mockResolvedValue({
      ...task,
      nome: "Atualizada",
      status: Status.Concluido
    });

    await expect(service.updateTarefa(task.id, {
      nome: "Atualizada",
      descricao: task.descricao,
      status: Status.Concluido
    })).resolves.toEqual({
      nome: "Atualizada",
      descricao: task.descricao,
      status: Status.Concluido,
      createdAt
    });
    expect(prismaMock.tarefa.update).toHaveBeenCalledWith({
      where: { id: task.id },
      data: {
        nome: "Atualizada",
        descricao: task.descricao,
        status: Status.Concluido
      }
    });
  });

  it("propaga erro do banco ao atualizar tarefa", async () => {
    prismaMock.tarefa.update.mockRejectedValue(new Error("not found"));

    await expect(service.updateTarefa(task.id, {
      nome: task.nome,
      descricao: task.descricao,
      status: task.status
    })).rejects.toThrow("not found");
  });

  it("exclui tarefa e retorna confirmação", async () => {
    prismaMock.tarefa.delete.mockResolvedValue(task);

    await expect(service.deleteTarefa(task.id)).resolves.toEqual({
      message: "tarefa Tarefa deletada com sucesso"
    });
    expect(prismaMock.tarefa.delete).toHaveBeenCalledWith({ where: { id: task.id } });
  });

  it("propaga erro do banco ao excluir tarefa inexistente", async () => {
    prismaMock.tarefa.delete.mockRejectedValue(new Error("not found"));

    await expect(service.deleteTarefa("missing")).rejects.toThrow("not found");
  });
});

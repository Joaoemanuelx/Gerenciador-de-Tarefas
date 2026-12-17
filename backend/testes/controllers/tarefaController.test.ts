import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { Request as ExpressRequest, Response } from "express";
import type { TarefaParams } from "../../src/types/tarefaTypes.js";

const tarefaServiceMock = {
  createTarefa: jest.fn<(...args: never[]) => Promise<unknown>>(),
  listarPorId: jest.fn<(...args: never[]) => Promise<unknown>>(),
  updateTarefa: jest.fn<(...args: never[]) => Promise<unknown>>(),
  deleteTarefa: jest.fn<(...args: never[]) => Promise<unknown>>()
};

jest.unstable_mockModule("../../src/services/tarefaService.js", () => ({
  TarefaService: jest.fn<() => typeof tarefaServiceMock>(() => tarefaServiceMock)
}));

const { TarefaController } = await import("../../src/controller/tarefaController.js");
type Request = ExpressRequest<TarefaParams>;

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis()
});

describe("TarefaController", () => {
  const controller = new TarefaController();
  const task = {
    nome: "Tarefa",
    descricao: "Descrição",
    status: "EmEspera",
    createdAt: new Date()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("nega criação sem usuário autenticado", async () => {
    const res = createResponse();

    await controller.createTarefa({
      body: task,
      params: { projetoId: "project-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(tarefaServiceMock.createTarefa).not.toHaveBeenCalled();
  });

  it("rejeita criação com id de projeto inválido", async () => {
    const res = createResponse();

    await controller.createTarefa({
      body: task,
      params: { projetoId: ["invalid"] },
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "ID do projeto inválido" });
    expect(tarefaServiceMock.createTarefa).not.toHaveBeenCalled();
  });

  it("cria tarefa vinculada ao projeto e usuário", async () => {
    tarefaServiceMock.createTarefa.mockResolvedValue(task);
    const res = createResponse();

    await controller.createTarefa({
      body: task,
      params: { projetoId: "project-1" },
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(tarefaServiceMock.createTarefa).toHaveBeenCalledWith({
      nome: task.nome,
      descricao: task.descricao,
      projetoId: "project-1",
      userId: "user-1"
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(task);
  });

  it("retorna 400 quando a criação falha", async () => {
    tarefaServiceMock.createTarefa.mockRejectedValue(new Error("Projeto não encontrado"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.createTarefa({
      body: task,
      params: { projetoId: "project-1" },
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Projeto não encontrado" });
  });

  it("busca tarefa e retorna 200", async () => {
    tarefaServiceMock.listarPorId.mockResolvedValue(task);
    const res = createResponse();

    await controller.listarTarefaId({
      params: { id: "task-1" }
    } as unknown as Request, res as unknown as Response);

    expect(tarefaServiceMock.listarPorId).toHaveBeenCalledWith("task-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(task);
  });

  it("retorna 404 quando a tarefa não é encontrada", async () => {
    tarefaServiceMock.listarPorId.mockRejectedValue(new Error("Tarefa não encontrada"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.listarTarefaId({
      params: { id: "missing" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: "Tarefa não encontrada" });
  });

  it("atualiza tarefa", async () => {
    tarefaServiceMock.updateTarefa.mockResolvedValue(task);
    const res = createResponse();

    await controller.updateTarefa({
      params: { id: "task-1" },
      body: task
    } as unknown as Request, res as unknown as Response);

    expect(tarefaServiceMock.updateTarefa).toHaveBeenCalledWith("task-1", {
      nome: task.nome,
      descricao: task.descricao,
      status: task.status
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(task);
  });

  it("retorna 400 quando a atualização falha", async () => {
    tarefaServiceMock.updateTarefa.mockRejectedValue(new Error("Falha ao atualizar"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.updateTarefa({
      params: { id: "task-1" },
      body: task
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Falha ao atualizar" });
  });

  it("exclui tarefa", async () => {
    const output = { message: "tarefa Tarefa deletada com sucesso" };
    tarefaServiceMock.deleteTarefa.mockResolvedValue(output);
    const res = createResponse();

    await controller.deleteTarefa({
      params: { id: "task-1" }
    } as unknown as Request, res as unknown as Response);

    expect(tarefaServiceMock.deleteTarefa).toHaveBeenCalledWith("task-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(output);
  });

  it("retorna 400 quando a exclusão falha", async () => {
    tarefaServiceMock.deleteTarefa.mockRejectedValue(new Error("Falha ao excluir"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.deleteTarefa({
      params: { id: "task-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Falha ao excluir" });
  });
});

import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { Request as ExpressRequest, Response } from "express";
import type { ProjetoParams } from "../../src/types/projetoTypes.js";

const projetoServiceMock = {
  criarProjeto: jest.fn<(...args: never[]) => Promise<unknown>>(),
  listarProjetosPorUsuario: jest.fn<(...args: never[]) => Promise<unknown>>(),
  atualizarProjeto: jest.fn<(...args: never[]) => Promise<unknown>>(),
  deleteProjeto: jest.fn<(...args: never[]) => Promise<unknown>>()
};

jest.unstable_mockModule("../../src/services/projetoService.js", () => ({
  ProjetoService: jest.fn<() => typeof projetoServiceMock>(() => projetoServiceMock)
}));

const { ProjetoController } = await import("../../src/controller/projetoController.js");
type Request = ExpressRequest<ProjetoParams>;

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis()
});

describe("ProjetoController", () => {
  const controller = new ProjetoController();
  const project = {
    id: "project-1",
    nome: "Projeto",
    descricao: "Descrição",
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

    await controller.createProjeto({ body: project } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(projetoServiceMock.criarProjeto).not.toHaveBeenCalled();
  });

  it("cria projeto para o usuário autenticado", async () => {
    projetoServiceMock.criarProjeto.mockResolvedValue(project);
    const res = createResponse();

    await controller.createProjeto({
      body: project,
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(projetoServiceMock.criarProjeto).toHaveBeenCalledWith({
      nome: project.nome,
      descricao: project.descricao,
      userId: "user-1"
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(project);
  });

  it("retorna 400 quando a criação falha", async () => {
    projetoServiceMock.criarProjeto.mockRejectedValue(new Error("Usuário não encontrado"));
    const res = createResponse();

    await controller.createProjeto({
      body: project,
      user: { id: "missing" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Usuário não encontrado" });
  });

  it("nega listagem sem usuário autenticado", async () => {
    const res = createResponse();

    await controller.listarProjetosPorUsuario({
      params: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(projetoServiceMock.listarProjetosPorUsuario).not.toHaveBeenCalled();
  });

  it("lista projetos do usuário autenticado", async () => {
    projetoServiceMock.listarProjetosPorUsuario.mockResolvedValue([project]);
    const res = createResponse();

    await controller.listarProjetosPorUsuario({
      params: { id: "project-1" },
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(projetoServiceMock.listarProjetosPorUsuario).toHaveBeenCalledWith("user-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([project]);
  });

  it("retorna 400 quando a listagem falha", async () => {
    projetoServiceMock.listarProjetosPorUsuario.mockRejectedValue(new Error("Falha ao listar"));
    const res = createResponse();

    await controller.listarProjetosPorUsuario({
      params: { id: "project-1" },
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Falha ao listar" });
  });

  it("nega atualização sem usuário autenticado", async () => {
    const res = createResponse();

    await controller.updateProjeto({
      params: { id: "project-1" },
      body: project
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(projetoServiceMock.atualizarProjeto).not.toHaveBeenCalled();
  });

  it("atualiza projeto", async () => {
    projetoServiceMock.atualizarProjeto.mockResolvedValue(project);
    const res = createResponse();

    await controller.updateProjeto({
      params: { id: "project-1" },
      body: project,
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(projetoServiceMock.atualizarProjeto).toHaveBeenCalledWith("project-1", {
      nome: project.nome,
      descricao: project.descricao
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(project);
  });

  it("retorna 400 quando a atualização falha", async () => {
    projetoServiceMock.atualizarProjeto.mockRejectedValue(new Error("Projeto não encontrado"));
    const res = createResponse();

    await controller.updateProjeto({
      params: { id: "missing" },
      body: project,
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Projeto não encontrado" });
  });

  it("nega exclusão sem usuário autenticado", async () => {
    const res = createResponse();

    await controller.deleteProjeto({
      params: { id: "project-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(projetoServiceMock.deleteProjeto).not.toHaveBeenCalled();
  });

  it("exclui projeto", async () => {
    const output = { message: "projeto Projeto deletado com sucesso" };
    projetoServiceMock.deleteProjeto.mockResolvedValue(output);
    const res = createResponse();

    await controller.deleteProjeto({
      params: { id: "project-1" },
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(projetoServiceMock.deleteProjeto).toHaveBeenCalledWith("project-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(output);
  });

  it("retorna 400 quando a exclusão falha", async () => {
    projetoServiceMock.deleteProjeto.mockRejectedValue(new Error("Projeto não encontrado"));
    const res = createResponse();

    await controller.deleteProjeto({
      params: { id: "missing" },
      user: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Projeto não encontrado" });
  });
});

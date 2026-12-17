import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { Request as ExpressRequest, Response } from "express";
import type { UserParams } from "../../src/types/userTypes.js";

const userServiceMock = {
  createUser: jest.fn<(...args: never[]) => Promise<unknown>>(),
  listarUsuarios: jest.fn<(...args: never[]) => Promise<unknown>>(),
  listarUsuarioPorId: jest.fn<(...args: never[]) => Promise<unknown>>(),
  apagarUsuario: jest.fn<(...args: never[]) => Promise<unknown>>()
};

jest.unstable_mockModule("../../src/services/userService.js", () => ({
  UserService: jest.fn<() => typeof userServiceMock>(() => userServiceMock)
}));

const { UserController } = await import("../../src/controller/userController.js");
type Request = ExpressRequest<UserParams>;

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis()
});

describe("UserController", () => {
  const controller = new UserController();
  const user = { nome: "Joao", email: "joao@example.com", createdAt: new Date() };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("cria usuário e retorna 201", async () => {
    userServiceMock.createUser.mockResolvedValue(user);
    const res = createResponse();

    await controller.createUser({
      body: { nome: user.nome, email: user.email, password: "Senha123" }
    } as unknown as Request, res as unknown as Response);

    expect(userServiceMock.createUser).toHaveBeenCalledWith({
      nome: user.nome,
      email: user.email,
      password: "Senha123"
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(user);
  });

  it("retorna 400 quando a criação falha", async () => {
    userServiceMock.createUser.mockRejectedValue(new Error("Email ja cadastrado"));
    const logger = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.createUser({ body: {} } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Email ja cadastrado" });
    expect(logger).toHaveBeenCalled();
  });

  it("lista usuários e retorna 200", async () => {
    userServiceMock.listarUsuarios.mockResolvedValue([user]);
    const res = createResponse();

    await controller.listarUsuarios({} as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([user]);
  });

  it("retorna 500 quando a listagem falha", async () => {
    userServiceMock.listarUsuarios.mockRejectedValue(new Error("Falha no banco"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.listarUsuarios({} as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Falha no banco" });
  });

  it("busca usuário por id", async () => {
    userServiceMock.listarUsuarioPorId.mockResolvedValue(user);
    const res = createResponse();

    await controller.listarUsuarioId({
      params: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(userServiceMock.listarUsuarioPorId).toHaveBeenCalledWith("user-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(user);
  });

  it("retorna 500 quando a busca por id falha", async () => {
    userServiceMock.listarUsuarioPorId.mockRejectedValue(new Error("Usuário não encontrado"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.listarUsuarioId({
      params: { id: "missing" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Usuário não encontrado" });
  });

  it("exclui usuário por id", async () => {
    userServiceMock.apagarUsuario.mockResolvedValue(user);
    const res = createResponse();

    await controller.apagarUsuario({
      params: { id: "user-1" }
    } as unknown as Request, res as unknown as Response);

    expect(userServiceMock.apagarUsuario).toHaveBeenCalledWith("user-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(user);
  });

  it("retorna 500 quando a exclusão falha", async () => {
    userServiceMock.apagarUsuario.mockRejectedValue(new Error("Usuário não encontrado"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.apagarUsuario({
      params: { id: "missing" }
    } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Usuário não encontrado" });
  });
});

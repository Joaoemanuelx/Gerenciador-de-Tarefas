import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { Request, Response } from "express";

const authServiceMock = {
  login: jest.fn<(...args: never[]) => Promise<unknown>>()
};

jest.unstable_mockModule("../../src/services/authService.js", () => ({
  AuthService: jest.fn<() => typeof authServiceMock>(() => authServiceMock)
}));

const { AuthController } = await import("../../src/controller/authController.js");

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
  cookie: jest.fn().mockReturnThis()
});

describe("AuthController", () => {
  const controller = new AuthController();
  const user = {
    id: "user-1",
    nome: "Joao",
    email: "joao@example.com",
    role: "Usuario" as const
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("retorna 401 sem usuário autenticado", async () => {
    const res = createResponse();

    await controller.login({} as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Usuário não autenticado" });
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it("cria cookie HttpOnly no login", async () => {
    authServiceMock.login.mockResolvedValue({
      token: "jwt-token",
      user
    });
    const res = createResponse();

    await controller.login({ user } as unknown as Request, res as unknown as Response);

    expect(authServiceMock.login).toHaveBeenCalledWith(user);
    expect(res.cookie).toHaveBeenCalledWith("token", "jwt-token", expect.objectContaining({
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 1000
    }));
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ user });
  });

  it("retorna 500 se a autenticação falhar", async () => {
    authServiceMock.login.mockRejectedValue(new Error("Falha no token"));
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = createResponse();

    await controller.login({ user } as unknown as Request, res as unknown as Response);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Falha no token" });
  });
});

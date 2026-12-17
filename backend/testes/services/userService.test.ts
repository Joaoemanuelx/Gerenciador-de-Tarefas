import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const prismaMock = {
  user: {
    findUnique: jest.fn<(...args: never[]) => Promise<unknown>>(),
    findMany: jest.fn<(...args: never[]) => Promise<unknown>>(),
    create: jest.fn<(...args: never[]) => Promise<unknown>>(),
    delete: jest.fn<(...args: never[]) => Promise<unknown>>()
  }
};

const hashMock = jest.fn<(password: string, rounds: number) => Promise<string>>();

jest.unstable_mockModule("../../src/database/prisma.js", () => ({
  prisma: prismaMock
}));
jest.unstable_mockModule("bcryptjs", () => ({
  hash: hashMock
}));

const { UserService } = await import("../../src/services/userService.js");

describe("UserService", () => {
  const service = new UserService();
  const createdAt = new Date("2026-01-01T00:00:00.000Z");
  const user = {
    id: "user-1",
    nome: "Joao",
    email: "joao@example.com",
    senha: "hashed-password",
    role: "Usuario",
    createdAt
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("cria usuário com senha criptografada e não retorna a senha", async () => {
    hashMock.mockResolvedValue("hashed-password");
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue(user);

    await expect(service.createUser({
      nome: "Joao",
      email: "joao@example.com",
      password: "Password123"
    })).resolves.toEqual({
      nome: "Joao",
      email: "joao@example.com",
      createdAt
    });

    expect(hashMock).toHaveBeenCalledWith("Password123", 8);
    expect(prismaMock.user.create).toHaveBeenCalledWith({
      data: {
        nome: "Joao",
        email: "joao@example.com",
        senha: "hashed-password"
      }
    });
  });

  it("rejeita cadastro com email já existente", async () => {
    prismaMock.user.findUnique.mockResolvedValue(user);

    await expect(service.createUser({
      nome: "Joao",
      email: user.email,
      password: "Password123"
    })).rejects.toThrow("Email ja cadastrado");

    expect(prismaMock.user.create).not.toHaveBeenCalled();
    expect(hashMock).not.toHaveBeenCalled();
  });

  it("lista usuários sem expor senha", async () => {
    prismaMock.user.findMany.mockResolvedValue([user]);

    await expect(service.listarUsuarios()).resolves.toEqual([{
      nome: user.nome,
      email: user.email,
      createdAt
    }]);
  });

  it("retorna lista vazia quando não há usuários", async () => {
    prismaMock.user.findMany.mockResolvedValue([]);

    await expect(service.listarUsuarios()).resolves.toEqual([]);
  });

  it("busca usuário por id", async () => {
    prismaMock.user.findUnique.mockResolvedValue(user);

    await expect(service.listarUsuarioPorId(user.id)).resolves.toEqual({
      nome: user.nome,
      email: user.email,
      createdAt
    });
    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { id: user.id } });
  });

  it("falha ao buscar usuário inexistente", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.listarUsuarioPorId("missing")).rejects.toThrow("Usuário não encontrado");
  });

  it("exclui usuário existente", async () => {
    prismaMock.user.findUnique.mockResolvedValue(user);
    prismaMock.user.delete.mockResolvedValue(user);

    await expect(service.apagarUsuario(user.id)).resolves.toEqual({
      nome: user.nome,
      email: user.email,
      createdAt
    });
    expect(prismaMock.user.delete).toHaveBeenCalledWith({ where: { id: user.id } });
  });

  it("não exclui usuário inexistente", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.apagarUsuario("missing")).rejects.toThrow("Usuário não encontrado");
    expect(prismaMock.user.delete).not.toHaveBeenCalled();
  });
});

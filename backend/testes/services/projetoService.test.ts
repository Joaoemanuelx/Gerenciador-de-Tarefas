import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const prismaMock = {
  user: { findUnique: jest.fn<(...args: never[]) => Promise<unknown>>() },
  projeto: {
    create: jest.fn<(...args: never[]) => Promise<unknown>>(),
    findMany: jest.fn<(...args: never[]) => Promise<unknown>>(),
    findUnique: jest.fn<(...args: never[]) => Promise<unknown>>(),
    update: jest.fn<(...args: never[]) => Promise<unknown>>(),
    delete: jest.fn<(...args: never[]) => Promise<unknown>>()
  }
};

jest.unstable_mockModule("../../src/database/prisma.js", () => ({
  prisma: prismaMock
}));

const { ProjetoService } = await import("../../src/services/projetoService.js");

describe("ProjetoService", () => {
  const service = new ProjetoService();
  const createdAt = new Date("2026-01-01T00:00:00.000Z");
  const updatedAt = new Date("2026-01-02T00:00:00.000Z");
  const project = {
    id: "project-1",
    nome: "Projeto",
    descricao: "Descrição",
    userId: "user-1",
    createdAt,
    updatedAt
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("cria projeto associado ao usuário existente", async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: "user-1" });
    prismaMock.projeto.create.mockResolvedValue(project);

    await expect(service.criarProjeto({
      nome: project.nome,
      descricao: project.descricao,
      userId: project.userId
    })).resolves.toEqual({
      id: project.id,
      nome: project.nome,
      descricao: project.descricao,
      createdAt
    });
    expect(prismaMock.projeto.create).toHaveBeenCalledWith({
      data: {
        nome: project.nome,
        descricao: project.descricao,
        user: { connect: { id: project.userId } }
      }
    });
  });

  it("não cria projeto para usuário inexistente", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.criarProjeto({
      nome: project.nome,
      descricao: project.descricao,
      userId: "missing"
    })).rejects.toThrow("Usuário não encontrado");
    expect(prismaMock.projeto.create).not.toHaveBeenCalled();
  });

  it("lista projetos do usuário", async () => {
    prismaMock.projeto.findMany.mockResolvedValue([project]);

    await expect(service.listarProjetosPorUsuario(project.userId)).resolves.toEqual([{
      id: project.id,
      nome: project.nome,
      descricao: project.descricao,
      createdAt
    }]);
    expect(prismaMock.projeto.findMany).toHaveBeenCalledWith({
      where: { userId: project.userId }
    });
  });

  it("retorna lista vazia quando usuário não possui projetos", async () => {
    prismaMock.projeto.findMany.mockResolvedValue([]);

    await expect(service.listarProjetosPorUsuario("user-1")).resolves.toEqual([]);
  });

  it("atualiza projeto existente", async () => {
    prismaMock.projeto.findUnique.mockResolvedValue(project);
    prismaMock.projeto.update.mockResolvedValue({
      ...project,
      nome: "Atualizado",
      updatedAt
    });

    await expect(service.atualizarProjeto(project.id, {
      nome: "Atualizado",
      descricao: project.descricao
    })).resolves.toEqual({
      id: project.id,
      nome: "Atualizado",
      descricao: project.descricao,
      updatedAt
    });
  });

  it("não atualiza projeto inexistente", async () => {
    prismaMock.projeto.findUnique.mockResolvedValue(null);

    await expect(service.atualizarProjeto("missing", {
      nome: "Atualizado",
      descricao: "Descrição"
    })).rejects.toThrow("Projeto não encontrado");
    expect(prismaMock.projeto.update).not.toHaveBeenCalled();
  });

  it("exclui projeto existente", async () => {
    prismaMock.projeto.findUnique.mockResolvedValue(project);
    prismaMock.projeto.delete.mockResolvedValue(project);

    await expect(service.deleteProjeto(project.id)).resolves.toEqual({
      message: "projeto Projeto deletado com sucesso"
    });
    expect(prismaMock.projeto.delete).toHaveBeenCalledWith({ where: { id: project.id } });
  });

  it("não exclui projeto inexistente", async () => {
    prismaMock.projeto.findUnique.mockResolvedValue(null);

    await expect(service.deleteProjeto("missing")).rejects.toThrow("Projeto não encontrado");
    expect(prismaMock.projeto.delete).not.toHaveBeenCalled();
  });
});

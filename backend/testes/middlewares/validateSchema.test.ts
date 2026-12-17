import { describe, expect, it, jest } from "@jest/globals";
import type { Request, Response } from "express";
import { z } from "zod";
import { validateSchema } from "../../src/middlewares/validateSchema.js";

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis()
});

describe("validateSchema", () => {
  it("substitui o body pelos dados validados e chama next", async () => {
    const req = { body: { nome: "Projeto" } };
    const res = createResponse();
    const next = jest.fn();
    const middleware = validateSchema(z.object({
      nome: z.string(),
      visivel: z.boolean().default(true)
    }));

    await middleware(
      req as unknown as Request,
      res as unknown as Response,
      next
    );

    expect(req.body).toEqual({ nome: "Projeto", visivel: true });
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it("retorna 400 com detalhes quando os dados são inválidos", async () => {
    const req = { body: { nome: 42 } };
    const res = createResponse();
    const next = jest.fn();
    const middleware = validateSchema(z.object({ nome: z.string() }));

    await middleware(
      req as unknown as Request,
      res as unknown as Response,
      next
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      message: expect.any(String),
      errors: expect.arrayContaining([
        expect.objectContaining({ field: "nome" })
      ])
    }));
    expect(next).not.toHaveBeenCalled();
  });

  it("retorna 500 e registra erro inesperado", async () => {
    const req = { body: {} };
    const res = createResponse();
    const next = jest.fn();
    const errorLogger = jest.spyOn(console, "error").mockImplementation(() => {});
    const middleware = validateSchema(z.any().transform(() => {
      throw new Error("unexpected");
    }));

    await middleware(
      req as unknown as Request,
      res as unknown as Response,
      next
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Erro interno no servidor."
    });
    expect(errorLogger).toHaveBeenCalled();
    errorLogger.mockRestore();
  });
});

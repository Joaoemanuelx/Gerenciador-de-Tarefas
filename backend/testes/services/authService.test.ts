import jwt from "jsonwebtoken";
import { afterEach, describe, expect, it } from "@jest/globals";
import { AuthService } from "../../src/services/authService.js";

describe("AuthService", () => {
  const originalSecret = process.env.JWT_SECRET;
  const service = new AuthService();

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it("gera token com id e role e devolve dados públicos do usuário", async () => {
    process.env.JWT_SECRET = "test-secret";
    const user = {
      id: "user-1",
      nome: "Joao",
      email: "joao@example.com",
      role: "Usuario" as const
    };

    const result = await service.login(user);
    const payload = jwt.verify(result.token, "test-secret") as jwt.JwtPayload;

    expect(payload.sub).toBe(user.id);
    expect(payload.role).toBe(user.role);
    expect(result.user).toEqual(user);
    expect(result).not.toHaveProperty("user.senha");
  });
});

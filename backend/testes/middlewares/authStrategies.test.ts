import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  jest
} from "@jest/globals";

const strategies = new Map<string, unknown>();
const passportMock = {
  use: jest.fn((strategy: { name: string }) => {
    strategies.set(strategy.name, strategy);
  })
};
const prismaMock = {
  user: {
    findUnique: jest.fn<(...args: never[]) => Promise<unknown>>()
  }
};
const bcryptMock = {
  compare: jest.fn<(password: string, hash: string) => Promise<boolean>>()
};

const originalSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = "strategy-test-secret";

jest.unstable_mockModule("passport", () => ({
  default: passportMock
}));
jest.unstable_mockModule("../../src/database/prisma.js", () => ({
  prisma: prismaMock
}));
jest.unstable_mockModule("bcrypt", () => ({
  default: bcryptMock
}));

await import("../../src/middlewares/localStrategy.js");
await import("../../src/middlewares/jwtStrategy.js");

interface StrategyResult {
  error: Error | null;
  user: unknown;
}

interface LocalStrategyInstance {
  _verify: (
    username: string,
    password: string,
    done: (error: Error | null, user?: unknown) => void
  ) => Promise<void>;
}

interface JwtStrategyInstance {
  _verify: (
    payload: { sub: string },
    done: (error: Error | null, user?: unknown) => void
  ) => Promise<void>;
  _jwtFromRequest: (request: { cookies?: { token?: string } }) => string | null;
}

const runVerifier = (
  operation: (done: (error: Error | null, user?: unknown) => void) => Promise<void>
) => new Promise<StrategyResult>((resolve) => {
  void operation((error, user) => resolve({ error, user }));
});

describe("LocalStrategy", () => {
  const strategy = strategies.get("local") as LocalStrategyInstance;
  const databaseUser = {
    id: "user-1",
    nome: "Joao",
    email: "joao@example.com",
    senha: "stored-hash",
    role: "Usuario"
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("autentica usuário com senha correta e retorna dados públicos", async () => {
    prismaMock.user.findUnique.mockResolvedValue(databaseUser);
    bcryptMock.compare.mockResolvedValue(true);

    const result = await runVerifier((done) =>
      strategy._verify("Joao", "Senha123", done)
    );

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({ where: { nome: "Joao" } });
    expect(bcryptMock.compare).toHaveBeenCalledWith("Senha123", databaseUser.senha);
    expect(result).toEqual({
      error: null,
      user: {
        id: databaseUser.id,
        nome: databaseUser.nome,
        email: databaseUser.email,
        role: databaseUser.role
      }
    });
  });

  it("rejeita usuário inexistente sem comparar senha", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    const result = await runVerifier((done) =>
      strategy._verify("desconhecido", "Senha123", done)
    );

    expect(result).toEqual({ error: null, user: false });
    expect(bcryptMock.compare).not.toHaveBeenCalled();
  });

  it("rejeita senha incorreta", async () => {
    prismaMock.user.findUnique.mockResolvedValue(databaseUser);
    bcryptMock.compare.mockResolvedValue(false);

    const result = await runVerifier((done) =>
      strategy._verify("Joao", "senha-errada", done)
    );

    expect(result).toEqual({ error: null, user: false });
  });

  it("propaga falha do banco", async () => {
    const error = new Error("database unavailable");
    prismaMock.user.findUnique.mockRejectedValue(error);

    const result = await runVerifier((done) =>
      strategy._verify("Joao", "Senha123", done)
    );

    expect(result).toEqual({ error, user: undefined });
  });
});

describe("JwtStrategy", () => {
  const strategy = strategies.get("jwt") as JwtStrategyInstance;
  const databaseUser = {
    id: "user-1",
    nome: "Joao",
    email: "joao@example.com",
    senha: "stored-hash",
    role: "Usuario"
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("extrai o token do cookie token", () => {
    expect(strategy._jwtFromRequest({ cookies: { token: "jwt-token" } })).toBe("jwt-token");
    expect(strategy._jwtFromRequest({ cookies: {} })).toBeNull();
  });

  it("valida usuário associado ao subject do token", async () => {
    prismaMock.user.findUnique.mockResolvedValue(databaseUser);

    const result = await runVerifier((done) =>
      strategy._verify({ sub: databaseUser.id }, done)
    );

    expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
      where: { id: databaseUser.id }
    });
    expect(result).toEqual({
      error: null,
      user: {
        id: databaseUser.id,
        nome: databaseUser.nome,
        email: databaseUser.email,
        role: databaseUser.role
      }
    });
  });

  it("rejeita token associado a usuário inexistente", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    const result = await runVerifier((done) =>
      strategy._verify({ sub: "missing" }, done)
    );

    expect(result).toEqual({ error: null, user: false });
  });

  it("propaga falha do banco durante validação", async () => {
    const error = new Error("database unavailable");
    prismaMock.user.findUnique.mockRejectedValue(error);

    const result = await runVerifier((done) =>
      strategy._verify({ sub: "user-1" }, done)
    );

    expect(result).toEqual({ error, user: false });
  });
});

afterAll(() => {
  if (originalSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalSecret;
  }
});

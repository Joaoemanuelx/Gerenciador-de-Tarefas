import jwt from "jsonwebtoken";
import crypto from "node:crypto";

const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET não definido no arquivo .env");
}

interface AccessTokenPayload {
  id: string;
  role: string;
}

export function gerarAccessToken(user: AccessTokenPayload): string {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: "15m" });
}

export function gerarRefreshToken(): string {
  return crypto.randomBytes(64).toString("hex");
}

export function gerarHashRefreshToken(refreshToken: string): string {
  return crypto.createHash("sha256").update(refreshToken).digest("hex");
}
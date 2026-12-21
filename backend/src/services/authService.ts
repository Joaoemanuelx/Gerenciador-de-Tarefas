import { Role } from "@prisma/client";
import {
  gerarAccessToken,
  gerarRefreshToken,
  gerarHashRefreshToken
} from "../utils/token.js";
import { REFRESH_TOKEN_DURATION } from "../config/tokenConfig.js";
import { prisma } from "../database/prisma.js";


export interface AuthenticatedUser {
  id: string;
  nome: string;
  email: string;
  role: Role;
}

export class AuthService {
  async login(user: AuthenticatedUser) {
    const accessToken = gerarAccessToken(user);
    const refreshToken = gerarRefreshToken();
    const hashedRefreshToken = gerarHashRefreshToken(refreshToken);

    const expiracao = new Date(Date.now() + REFRESH_TOKEN_DURATION);

    await prisma.refreshToken.create({
      data: {
        hash: hashedRefreshToken,
        expiresAt: expiracao,
        userId: user.id
      }
    });

    return { accessToken, refreshToken, user:{
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role
    } };
  }

  async refreshToken(refreshToken: string) {
    const hash = gerarHashRefreshToken(refreshToken);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { hash },
      include: { user: true }
    });
    if (!storedToken) {
      throw new Error("Refresh token inválido");
    }
    if (storedToken.expiresAt < new Date()) {
      throw new Error("Refresh token expirado");
    }
    if (storedToken.revokedAt){
      throw new Error("Refresh token revogado");
    }
    const accessToken = gerarAccessToken({ id: storedToken.user.id, role: storedToken.user.role });

    return { accessToken }
  }

  async logout(refreshToken: string) {
    const hash = gerarHashRefreshToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { hash, revokedAt: null },
      data: { revokedAt: new Date() }
    });

    return { message: "Logout realizado com sucesso" };
  }
}

import { Request, Response } from "express";
import { AuthService } from "../services/authService.js";


const authService = new AuthService();
export class AuthController {
  async login(req: Request, res: Response) {
    try {
         if (!req.user) {
            return res.status(401).json({
            message: "Usuário não autenticado"
            });
        }
        const logado = await authService.login(req.user);
        res.cookie("accesstoken", logado.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 1000
        });

        res.cookie("refreshtoken", logado.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        return res.status(200).json({ user: logado.user });    
    }catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message || "Erro ao fazer login" });
    }
  } 

  async refreshToken(req: Request, res: Response) {
    try {
      const refreshToken = req.cookies?.refreshtoken;
      if (!refreshToken) {
        return res.status(401).json({ message: "Refresh token não fornecido" });
      }
      const refresh = await authService.refreshToken(refreshToken);
      res.cookie("accesstoken", refresh.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 1000
      });
      return res.status(200).json({ accessToken: refresh.accessToken });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Erro ao atualizar token" });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const refreshToken = req.cookies?.refreshtoken;
      if (!refreshToken) {
        return res.status(401).json({ message: "Refresh token não fornecido" });
      }
      if (refreshToken){
      await authService.logout(refreshToken);
      }
      res.clearCookie("accesstoken", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
      res.clearCookie("refreshtoken", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
      return res.status(200).json({ message: "Logout realizado com sucesso" });
    }catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Erro ao fazer logout" });
    }
  }
}

import { Request, Response, NextFunction } from "express";
import {Role} from "@prisma/client";

export function authorizeRoles(...roles: Role[]) {
    return (req: Request, res: Response, next: NextFunction) => {

        if (!req.user) {
            return res.status(401).json({
                message: "Usuário não autenticado"
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Usuário não autorizado"
            });
        }
        next();
    };
}
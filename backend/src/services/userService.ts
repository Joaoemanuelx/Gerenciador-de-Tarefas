import {prisma} from "../database/prisma.js";
import {hash} from "bcryptjs";
import { Role } from "@prisma/client";


type UserRecord = Awaited<ReturnType<typeof prisma.user.findMany>>[number];

interface CreateUserDTO {
    nome: string;
    email: string;
    codigoAdm?: string;
    password: string;
}
interface OutputUserDTO {
    nome: string;
    email: string;
    createdAt: Date;
    role: Role;
}

export class UserService {
    async createUser({nome, email, password, codigoAdm}: CreateUserDTO): Promise<OutputUserDTO> {
        const userAlreadyExists = await prisma.user.findUnique({
            where: {
                email
            }
        });
    
        if (userAlreadyExists) {
            throw new Error ("Email ja cadastrado");
        }

        // const role = codigoAdm === process.env.CODIGO_ADM ? "Admin" : "Usuario";
        let role: Role;
        if (codigoAdm === process.env.CODIGO_ADM) {
            role = "Admin";
        } else {
            role = "Usuario";
        }
        const hashedPassword = await hash(password, 8);
        const user = await prisma.user.create({
            data: {
                nome,
                email,
                role,
                senha: hashedPassword
            }
        });
        return {
            nome: user.nome,
            email: user.email,
            createdAt: user.createdAt,
            role: user.role
        };
    }

    async listarUsuarios(): Promise<OutputUserDTO[]> {
        const users = await prisma.user.findMany();
        if (!users) {
            throw new Error("Nenhum usuário encontrado");
        }
        return users.map((user: UserRecord) => ({
            nome: user.nome,
            email: user.email,
            createdAt: user.createdAt,
            role: user.role
        }));
    }

    async apagarUsuario(id: string): Promise<OutputUserDTO> {
        const user = await prisma.user.findUnique({
            where: {
                id
            }
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        const deletedUser = await prisma.user.delete({
            where: {
                id
            }
        });
        return {
            nome: deletedUser.nome,
            email: deletedUser.email,
            role: deletedUser.role,
            createdAt: deletedUser.createdAt
        };
    }

    async listarUsuarioPorId(id: string): Promise<OutputUserDTO> {
        const user = await prisma.user.findUnique({
            where: {
                id
            }
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        return {
            nome: user.nome,
            email: user.email,
            createdAt: user.createdAt,
            role: user.role
        };
    }
}
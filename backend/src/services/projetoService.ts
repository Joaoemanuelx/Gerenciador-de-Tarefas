import {prisma} from "../database/prisma.js";

interface CreateProjetoDTO {
    nome: string;
    descricao: string;
    userId: string;
}

interface UpdateProjetoDTO {
    nome: string;
    descricao: string;
}

interface OutputProjetoDTO {
    id: string;
    nome: string;
    descricao: string;
    createdAt: Date;
}

interface UpdateOutputProjetoDTO {
    id: string;
    nome: string;
    descricao: string;
    updatedAt: Date;
}

export class ProjetoService {
    async criarProjeto({ nome, descricao, userId }: CreateProjetoDTO): Promise<OutputProjetoDTO> {
        const user = await prisma.user.findUnique({
            where: {
                id: userId
            }
        });
        if (!user) {
            throw new Error("Usuário não encontrado");
        }
        const projeto = await prisma.projeto.create({
            data: {
                nome,
                descricao,
                user: {
                    connect: {
                        id: userId
                    }
                }
            }
        });
        return {
            id: projeto.id,
            nome: projeto.nome,
            descricao: projeto.descricao,
            createdAt: projeto.createdAt
        };
    }

    async listarProjetosPorUsuario(userId: string): Promise<OutputProjetoDTO[]> {
        const projetos = await prisma.projeto.findMany({
            where: {
                userId
            }
        });
        return projetos.map((projeto) => ({
            id: projeto.id,
            nome: projeto.nome,
            descricao: projeto.descricao,
            createdAt: projeto.createdAt
        }));
    }

    async atualizarProjeto(id: string, { nome, descricao }: UpdateProjetoDTO): Promise<UpdateOutputProjetoDTO> {
        const idexiste = await prisma.projeto.findUnique({
            where: {
                id 
            }
        });
        if (!idexiste) {
            throw new Error("Projeto não encontrado");
        }
        const projeto = await prisma.projeto.update({
            where: {
                id
            },
            data: {
                nome,
                descricao
            }
        });
        return {
            id: projeto.id,
            nome: projeto.nome,
            descricao: projeto.descricao,
            updatedAt: projeto.updatedAt
        };
    }

    async deleteProjeto(id: string): Promise<{ message: string }> {
        const projeto = await prisma.projeto.findUnique({
            where: {
                id
            }
        });
        if (!projeto) {
            throw new Error("Projeto não encontrado");
        }
        await prisma.projeto.delete({
            where: {
                id
            }
        });
        return {
            message: `projeto ${projeto.nome} deletado com sucesso`
        };
    }
}
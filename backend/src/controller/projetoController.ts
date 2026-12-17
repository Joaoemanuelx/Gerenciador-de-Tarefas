import { ProjetoService } from "../services/projetoService.js";
import { Request, Response } from "express";
import { ProjetoParams } from "../types/projetoTypes.js";

const projetoService = new ProjetoService();
export class ProjetoController {
    async createProjeto(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    message: "Erro na autenticação do usuário"
                });
            }
            const { nome, descricao } = req.body;
            const projeto = await projetoService.criarProjeto({ nome, descricao, userId: req.user.id });
            res.status(201).json(projeto);    
        } catch (error: any) {
            res.status(400).json({
                error: error.message || "Erro ao criar projeto"
            });
        }
    }

    async listarProjetosPorUsuario(req: Request<ProjetoParams>, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    message: "Erro na autenticação do usuário"
                });
            }
            const userId = req.user.id;
            const projetos = await projetoService.listarProjetosPorUsuario(userId);
            res.status(200).json(projetos);
        } catch (error: any) {
            res.status(400).json({
                error: error.message || "Erro ao listar projetos"
            });
        }
    }

    async updateProjeto(req: Request<ProjetoParams>, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    message: "Erro na autenticação do usuário"
                });
            }
            const { id } = req.params;
            const { nome, descricao } = req.body;
            const projeto = await projetoService.atualizarProjeto(id, { nome, descricao });
            res.status(200).json(projeto);
        } catch (error: any) {
            res.status(400).json({
                error: error.message || "Erro ao atualizar projeto"
            });
        }
    }

    async deleteProjeto(req: Request<ProjetoParams>, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    message: "Erro na autenticação do usuário"
                });
            }
            const { id } = req.params;
            const projeto = await projetoService.deleteProjeto(id);
            res.status(200).json(projeto);
        } catch (error: any) {
            res.status(400).json({
                error: error.message || "Erro ao deletar projeto"
            });
        }
    }
}
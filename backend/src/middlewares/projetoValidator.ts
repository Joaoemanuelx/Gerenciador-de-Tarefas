import {z} from 'zod';

export const createProjetoSchema = z.object({
    nome: z.string().min(1).max(100),
    descricao: z.string().max(255).optional(),
})

export const updateProjetoSchema = z.object({
    nome: z.string().min(1).max(100).optional(),
    descricao: z.string().max(255).optional(),
})
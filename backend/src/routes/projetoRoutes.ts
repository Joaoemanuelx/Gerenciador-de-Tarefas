import { Router, type Request } from "express";
import { ProjetoController } from "../controller/projetoController.js";
import { createProjetoSchema } from "../middlewares/projetoValidator.js";
import { updateProjetoSchema } from "../middlewares/projetoValidator.js";
import { validateSchema } from "../middlewares/validateSchema.js";
import { ProjetoParams } from "../types/projetoTypes.js";
import passport from "passport";

const projetoController = new ProjetoController();
const projetoRoutes = Router();

projetoRoutes.post("/projetos", passport.authenticate("jwt", { session: false }), validateSchema(createProjetoSchema), (req, res) => projetoController.createProjeto(req, res));
projetoRoutes.get<ProjetoParams>("/projetos/:id", passport.authenticate("jwt", { session: false }), (req, res) => projetoController.listarProjetosPorUsuario(req, res));
projetoRoutes.patch<ProjetoParams>("/projetos/:id", passport.authenticate("jwt", { session: false }), validateSchema(updateProjetoSchema), (req, res) => projetoController.updateProjeto(req, res));
projetoRoutes.delete<ProjetoParams>("/projetos/:id", passport.authenticate("jwt", { session: false }), (req, res) => projetoController.deleteProjeto(req, res));
export default projetoRoutes;
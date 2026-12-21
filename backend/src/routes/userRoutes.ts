import { Router } from "express";
import { UserController } from "../controller/userController.js";
import { createUserSchema } from "../middlewares/userValidator.js";
import { validateSchema } from "../middlewares/validateSchema.js";
import { UserParams } from "../types/userTypes.js";
import passport from "passport";
import { authorizeRoles } from "../middlewares/authGuard.js";

const userController = new UserController();
const userRoutes = Router();

userRoutes.post("/criar", validateSchema(createUserSchema), (req, res) => userController.createUser(req, res));
userRoutes.get("/listar", passport.authenticate("jwt", { session: false }), authorizeRoles("Admin", "Usuario"), (req, res) => userController.listarUsuarios(req, res));
userRoutes.get<UserParams>("/users/:id", passport.authenticate("jwt", { session: false }), authorizeRoles("Admin"), (req, res) => userController.listarUsuarioId(req, res));
userRoutes.delete<UserParams>("/users/:id", passport.authenticate("jwt", { session: false }), (req, res) => userController.apagarUsuario(req, res));

export default userRoutes;
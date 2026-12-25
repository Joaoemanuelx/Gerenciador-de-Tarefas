import { Router, type Request } from "express";
import { AuthController } from "../controller/authController.js";
import passport from "passport";
import { loginRateLimit } from "../middlewares/loginRateLimit.js";

const authControler = new AuthController();
const authRoutes = Router();



authRoutes.post("/login", loginRateLimit, passport.authenticate("local", { session: false }), (req, res) => authControler.login(req, res));
authRoutes.post("/refreshtoken", (req, res) => authControler.refreshToken(req, res));
authRoutes.post("/logout", (req, res) => authControler.logout(req, res));
export default authRoutes;
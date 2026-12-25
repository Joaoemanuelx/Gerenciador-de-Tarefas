import { rateLimit } from "express-rate-limit";

export const loginRateLimit = rateLimit({
    windowMs: 10 * 60 * 1000, 
    limit: 7,
    message: {
        message: "Muitas tentativas de login. Tente novamente mais tarde."
    },
    standardHeaders: true,
    legacyHeaders: false
});
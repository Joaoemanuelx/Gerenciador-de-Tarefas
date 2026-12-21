
import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import { Request } from "express";
import { prisma } from "../database/prisma.js";

const cookieExtractor = (req: Request): string | null => {
  return req?.cookies?.accesstoken ?? null;
};

const opts = {
  jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
  secretOrKey: process.env.JWT_SECRET!
};

passport.use(
  new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
      const user = await prisma.user.findUnique({
        where: {
          id: jwt_payload.sub
        }
      });

      if (!user) {
        return done(null, false);
      }

      return done(null, {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role
      });

    } catch (error) {
      return done(error, false);
    }
  })
);

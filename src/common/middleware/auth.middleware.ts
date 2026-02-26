import { NextFunction, Request, Response } from "express";
import crypto from "crypto";
import { prisma } from "../../config/database.config";
import { UnauthorizedException } from "../exceptions";

export interface AuthenticatedRequest extends Request {
  suscription: {
    id: string;
  };
}

function sha256(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return next(new UnauthorizedException("No Bearer token provided"));
    }

    const apiKey = authHeader.slice("Bearer ".length).trim();

    if (!apiKey.startsWith("pk_")) {
      return next(new UnauthorizedException("Invalid API key format"));
    }

    const hash = sha256(apiKey);

    const key = await prisma.subscription.findUnique({
      where: { hash },
    });

    if(!key){
        return next(new UnauthorizedException("Invalid Api Key"))
    }

    // if (!key || key.revokedAt) {
    //   return next(new UnauthorizedException("Invalid or revoked API key"));
    // }

    (req as AuthenticatedRequest).suscription = {
      id: key.id,
    };

    next();
  } catch {
    return next(new UnauthorizedException("Authentication failed"));
  }
}
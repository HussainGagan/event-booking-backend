import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/auth.utils";
import { UnauthorizedError, ForbiddenError } from "../utils/errors/app.error";

interface UserPayload {
  id: number;
  email: string;
  role: "organizer" | "customer";
}

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new UnauthorizedError("No token provided"));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyToken(token) as UserPayload;
    req.user = decoded;
    next();
  } catch (error) {
    next(new UnauthorizedError("Invalid or expired token"));
  }
};

/**
 * Authorize middleware factory for role-based access control
 * @param allowedRoles - Roles that are allowed to access the route
 */
export const authorize = (...allowedRoles: Array<"organizer" | "customer">) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError("Not authenticated"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError("Access denied"));
    }
    next();
  };
};

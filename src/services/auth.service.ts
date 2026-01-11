import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";
import {
  comparePassword,
  generateToken,
  hashPassword,
} from "../utils/auth.utils";
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from "../utils/errors/app.error";

type RegisterInput = typeof users.$inferInsert;
type LoginInput = Pick<typeof users.$inferSelect, "email" | "password">;

export class AuthService {
  async register(data: RegisterInput) {
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email));

    if (existingUser.length > 0) {
      throw new ConflictError("User with this email already exists");
    }

    const hashedPassword = await hashPassword(data.password);

    const [newUser] = await db
      .insert(users)
      .values({
        ...data,
        password: hashedPassword,
      })
      .returning();

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    const { password, ...userWithoutPassword } = newUser;

    return { user: userWithoutPassword, token };
  }

  async login(data: LoginInput) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email));

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const isPasswordValid = await comparePassword(data.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const { password, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }
}

export const authService = new AuthService();

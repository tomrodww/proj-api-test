import { Request, Response } from "express";
import { prisma } from "@/database/prisma";
import { compare } from "bcrypt";
import { AppError } from "@/utils/AppError";
import { z } from "zod";
import { authConfig } from "@/configs/auth";
import { sign } from "jsonwebtoken";


class SessionsController {
  async create(req: Request, res: Response) {
    const createSessionBodySchema = z.object({
      email: z.string().email(),
      password: z.string().min(6),
    });

    const { email, password } = createSessionBodySchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const passwordMatch = await compare(password, user.password);

    if (!passwordMatch) {
      throw new AppError("Invalid email or password", 401);
    }

    const { secret, expiresIn } = authConfig.jwt;

    const token = sign({ role: user.role }, secret, {
      subject: user.id,
      expiresIn,
    });

    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      message: "Session created successfully",
      token,
      userWithoutPassword
    });
  }
}

export { SessionsController };

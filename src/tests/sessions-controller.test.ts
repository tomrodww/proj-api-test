import { describe, it, expect, afterAll } from '@jest/globals';
import { prisma } from "@/database/prisma"
import request from "supertest"
import { app } from "@/app"

describe("SessionsController", () => {
  let user_id: string;

  afterAll(async () => {
    await prisma.user.delete({
      where: { id: user_id },
    });
  });

  it("should authenticate and get access token", async () => {
    const userResponse = await request(app).post("/users").send({
      name: "test",
      email: "test@example.com",
      password: "password",
    });

    user_id = userResponse.body.userWithoutPassword.id;

    const sessionsResponse = await request(app).post("/sessions").send({
      email: "test@example.com",
      password: "password",
    });

    expect(sessionsResponse.status).toBe(200);
    expect(sessionsResponse.body.token).toEqual(expect.any(String));
    expect(sessionsResponse.body.userWithoutPassword).toHaveProperty("id");
    expect(sessionsResponse.body.userWithoutPassword.name).toBe("test");
  });
});

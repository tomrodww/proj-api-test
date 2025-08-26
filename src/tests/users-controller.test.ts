import { describe, it, expect, afterAll } from '@jest/globals';
import request from "supertest"
import { app } from "@/app"
import { prisma } from "@/database/prisma"

describe("UsersController", () => {
  let user_id: string;

  afterAll(async () => {
    await prisma.user.delete({
      where: { id: user_id },
    });
  });

  it("should be able to create a new user", async () => {
    const response = await request(app).post("/users").send({
      name: "test",
      email: "test@example.com",
      password: "password",
    });

    console.log('Response body:', response.body);
    expect(response.status).toBe(201);
    expect(response.body.userWithoutPassword).toHaveProperty("id");
    expect(response.body.userWithoutPassword.name).toBe("test");

    user_id = response.body.userWithoutPassword.id;
  });

  it("should throw an error if the user email already exists", async () => {
    const response = await request(app).post("/users").send({
      name: "test2222",
      email: "test@example.com",
      password: "password",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("User with same email already exists");
  });

  it("should throw a validation error if the user email is not valid", async () => {
    const response = await request(app).post("/users").send({
      name: "test",
      email: "test",
      password: "password",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Validation Error");
  });
});


import request from "supertest"
import { createApp } from "../app.ts"
import { expect, describe, it, beforeAll } from "vitest"
const app = createApp()
describe("Auth Login", () => {
    let user: { id: number, email: string }
    const password = "Pa@147147"
    const email = `test-${Date.now()}@gmail.com`;
    // before login must register
    beforeAll(async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ email, password: password });
        expect(res.statusCode).toBe(201)
        user = res.body.user
    })
    // test for valid login
    it("should login with valid credentials", async () => {
        const res = await request(app).post("/api/auth/login")
            .send({ email: user.email, password: password })
        expect(res.statusCode).toBe(200)
        expect(res.body.user.id).toBe(user.id)
        expect(res.headers["set-cookie"]).toBeDefined();
        expect(res.headers["set-cookie"]?.[0]).toContain("flashcards_token")
    })
    // invalid password
    it("should reject a wrong password", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: "WrongPassword123",
            });
        expect(res.status).toBe(401);
        expect(res.body).toEqual({
            error: "Email or password is invalid",
        });
        expect(res.headers["set-cookie"]).toBeUndefined();
    })
    // not valid email
    it("should reject a non-existent email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "not-found@example.com",
                password,
            });
        expect(response.status).toBe(401);
        expect(response.body).toEqual({
            error: "Email or password is invalid",
        });
    });
    it("should reject an invalid payload", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "not-an-email",
                password: "",
            });
        expect(response.status).toBe(422);
        expect(response.body).toEqual({
            error: "Invalid email address",
            details: [
                { field: "email", message: "Invalid email address" },
                { field: "password", message: "must be at least 6 characters" }
            ],
        })
    })
})
import request from "supertest";
import { expect, describe, it, beforeAll } from "vitest";
import { createApp } from "../app.ts";
const app = createApp();
describe("Collections API", () => {
    let userA: { id: number; email: string };
    let userB: { id: number; email: string };
    let cookieA: string;
    let cookieB: string;
    const password = "Ah#456456";
    beforeAll(async () => {
        // Register User A
        const registerA = await request(app)
            .post("/api/auth/register")
            .send({
                email: `userA${Date.now()}@test.com`,
                password
            });
        expect(registerA.statusCode).toBe(201);
        userA = registerA.body.user;
        // Register User B
        const registerB = await request(app)
            .post("/api/auth/register")
            .send({
                email: `userB${Date.now()}@test.com`,
                password
            });
        expect(registerB.statusCode).toBe(201);
        userB = registerB.body.user;
        // Login User A
        const loginA = await request(app)
            .post("/api/auth/login")
            .send({
                email: userA.email,
                password
            });
        expect(loginA.statusCode).toBe(200);
        cookieA = loginA.headers["set-cookie"]?.[0] as string;
        // Login User B
        const loginB = await request(app)
            .post("/api/auth/login")
            .send({
                email: userB.email,
                password
            });
        expect(loginB.statusCode).toBe(200);
        cookieB = loginB.headers["set-cookie"]?.[0] as string;
    });

    describe("GET /api/collections", () => {
        it("should return only the authenticated user's collections", async () => {
            // Create collection for User A
            const createA = await request(app)
                .post("/api/collections")
                .set("Cookie", cookieA)
                .send({ title: "Java Collection" });
            expect(createA.statusCode).toBe(201);
            // Create collection for User B
            const createB = await request(app)
                .post("/api/collections")
                .set("Cookie", cookieB)
                .send({ title: "Node Collection" });
            expect(createB.statusCode).toBe(201);
            const collectionAId = createA.body.collection.id;
            const collectionBId = createB.body.collection.id;
            // Get User A collections
            const resA = await request(app)
                .get("/api/collections")
                .set("Cookie", cookieA);
            expect(resA.statusCode).toBe(200);
            const idsA = resA.body.collections.map(
                (collection: { id: number }) => collection.id
            );
            expect(idsA).toContain(collectionAId);
            expect(idsA).not.toContain(collectionBId);
            expect(
                resA.body.collections.every(
                    (collection: { userId: number }) =>
                        collection.userId === userA.id
                )
            ).toBe(true);
            expect(
                resA.body.collections.find(
                    (collection: { id: number }) =>
                        collection.id === collectionAId
                )
            ).toMatchObject({
                userId: userA.id,
                title: "Java Collection",
                cardCount: 0
            });
            // Get User B collections
            const resB = await request(app)
                .get("/api/collections")
                .set("Cookie", cookieB);
            expect(resB.statusCode).toBe(200);
            const idsB = resB.body.collections.map(
                (collection: { id: number }) => collection.id
            );
            expect(idsB).toContain(collectionBId);
            expect(idsB).not.toContain(collectionAId);
            expect(
                resB.body.collections.every(
                    (collection: { userId: number }) =>
                        collection.userId === userB.id
                )
            ).toBe(true);
        });
    });

    describe("POST /api/collections", () => {
        it("should reject unauthenticated users", async () => {
            const res = await request(app)
                .post("/api/collections")
                .send({ title: "Java Collection" });
            expect(res.statusCode).toBe(401);
            expect(res.body).toEqual({
                error: "Authentication required"
            });
        });

        it("should create collection for authenticated user", async () => {
            const res = await request(app)
                .post("/api/collections")
                .set("Cookie", cookieA)
                .send({ title: "Java Collection" });
            expect(res.statusCode).toBe(201);
            expect(res.body.collection).toMatchObject({
                id: expect.any(Number),
                userId: userA.id,
                title: "Java Collection",
                cardCount: 0
            });
        });
    });

    describe("DELETE /api/collections/:collectionId", () => {
        it("should prevent another user from deleting the collection", async () => {
            // Owner creates collection
            const createRes = await request(app)
                .post("/api/collections")
                .set("Cookie", cookieA)
                .send({ title: "Owner Collection" });
            expect(createRes.statusCode).toBe(201);
            const collectionId = createRes.body.collection.id;
            // User B tries to delete it
            const deleteRes = await request(app)
                .delete(`/api/collections/${collectionId}`)
                .set("Cookie", cookieB);
            expect(deleteRes.statusCode).toBe(404);
            expect(deleteRes.body).toEqual({
                error: "Collection not found"
            });
            // Verify the owner still has access
            const getRes = await request(app)
                .get(`/api/collections/${collectionId}`)
                .set("Cookie", cookieA);
            expect(getRes.statusCode).toBe(200);
        });
        it("should allow the owner to delete their collection", async () => {
            // Owner creates collection
            const createRes = await request(app)
                .post("/api/collections")
                .set("Cookie", cookieA)
                .send({ title: "Collection To Delete" });
            expect(createRes.statusCode).toBe(201);
            const collectionId = createRes.body.collection.id;
            // Owner deletes it
            const deleteRes = await request(app)
                .delete(`/api/collections/${collectionId}`)
                .set("Cookie", cookieA);
            expect(deleteRes.statusCode).toBe(200);
            expect(deleteRes.body).toEqual({ ok: true });
            // Verify collection no longer exists
            const getRes = await request(app)
                .get(`/api/collections/${collectionId}`)
                .set("Cookie", cookieA);
            expect(getRes.statusCode).toBe(404);
            // Verify it is absent from the collections list
            const listRes = await request(app)
                .get("/api/collections")
                .set("Cookie", cookieA);
            expect(listRes.statusCode).toBe(200);
            const ids = listRes.body.collections.map(
                (collection: { id: number }) => collection.id
            );
            expect(ids).not.toContain(collectionId);
        });
    });
});
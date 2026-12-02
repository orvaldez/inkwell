// server/src/routes/__tests__/posts.integration.test.js
import request from "supertest";
import { app } from "../../app.js";
import { prisma } from "../../db/client.js";
import { resetDatabase } from "../../test-utils/fixtures.js";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

test("full flow: register, publish, and browse (US-01, US-03, US-04 validation)", async () => {
  const registerRes = await request(app)
    .post("/api/auth/register")
    .send({ email: "alice@example.com", displayName: "Alice", password: "correcthorse" });
  expect(registerRes.status).toBe(201);
  const { user, accessToken } = registerRes.body;

  const publishRes = await request(app)
    .post("/api/posts")
    .set("Authorization", `Bearer ${accessToken}`)
    .send({ authorId: user.id, title: "Hello, Inkwell", body: "My first real post." });
  expect(publishRes.status).toBe(201);

  const feedRes = await request(app).get("/api/posts?page=1");
  expect(feedRes.status).toBe(200);
  expect(feedRes.body.posts).toHaveLength(1);
  expect(feedRes.body.posts[0].title).toBe("Hello, Inkwell");
});

test("registering with a duplicate email fails end to end (US-01 extension 3a, validated)", async () => {
  await request(app)
    .post("/api/auth/register")
    .send({ email: "alice@example.com", displayName: "Alice", password: "correcthorse" });

  const secondAttempt = await request(app)
    .post("/api/auth/register")
    .send({ email: "alice@example.com", displayName: "Alice Two", password: "correcthorse" });
  expect(secondAttempt.status).toBe(400);
  expect(secondAttempt.body.error.code).toBe("EMAIL_ALREADY_REGISTERED");
});

// Exercise 1: Integration test verifying register and login work together
test("register and login work together end to end (Workshop 13 Exercise 1)", async () => {
  const regRes = await request(app)
    .post("/api/auth/register")
    .send({ email: "bob@example.com", displayName: "Bob", password: "correcthorse" });
  expect(regRes.status).toBe(201);

  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "bob@example.com", password: "correcthorse" });
  expect(loginRes.status).toBe(200);
  expect(loginRes.body.accessToken).toBeDefined();
  expect(loginRes.body.user).toEqual({ id: regRes.body.user.id, displayName: "Bob" });
});

test("registration and login work together end-to-end (Workshop 13 Exercise 1)", async () => {
    //Register a new user
    const registerRes = await request(app).post("/api/auth/register").send({
        email: "charlie@example.com",
        displayName: "Charlie",
        password: "correcthorse",
    });
    expect(registerRes.status).toBe(201);
    expect(registerRes.body.user).toEqual({ id: expect.any(String), displayName: "Charlie" });

  //Log in with the registered account
  const loginRes = await request(app).post("/api/auth/login").send({
    email: "charlie@example.com",
    password: "correcthorse",
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.accessToken).toBeDefined();
    expect(loginRes.body.user).toEqual({ id: registerRes.body.user.id, displayName: "Charlie" });
});

test("register and login responses never expose passwordHash or email (sensitive data exposure)", async () => {
  const registerRes = await request(app)
    .post("/api/auth/register")
    .send({ email: "dana@example.com", displayName: "Dana", password: "correcthorse" });
  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "dana@example.com", password: "correcthorse" });

  for (const res of [registerRes, loginRes]) {
    expect(res.body.user).not.toHaveProperty("passwordHash");
    expect(res.body.user).not.toHaveProperty("email");
    expect(JSON.stringify(res.body)).not.toContain("passwordHash");
  }
});

test("a wrong password is rejected with 401, not a server crash", async () => {
  await request(app)
    .post("/api/auth/register")
    .send({ email: "erin@example.com", displayName: "Erin", password: "correcthorse" });

  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "erin@example.com", password: "not-the-password" });

  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
});

test("clamps oversized pageSize on GET /api/posts to mitigate DoS (Workshop 15 Exercise 1)", async () => {
  // Request an excessively large pageSize
  const res = await request(app).get("/api/posts?page=1&pageSize=1000");

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("posts");
  // The clamped max limit is 50
  expect(res.body.posts.length).toBeLessThanOrEqual(50);
});
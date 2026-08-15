import * as login from "@/app/api/auth/login/route";
import * as signup from "@/app/api/auth/signup/route";
import { env } from "../utils/env";

describe("POST /api/auth/login", () => {
  test("Should respond with Invalid credentials", async () => {
    const req = new Request(`${env.LOCAL}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred",
        password: "123"
      })
    });

    const res = await login.POST(req);
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body.error).toBe("Invalid credentials");
  });

  test("Should respond with user logging email", async () => {
    const signupReq = new Request(`${env.LOCAL}/api/auth/signup`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred@gmail.com",
        username: "fred2",
        firstName: "Fred",
        lastName: "John",
        confirmPassword: "12345678F5",
        password: "12345678F5"
      })
    });

    const req = new Request(`${env.LOCAL}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred@gmail.com",
        password: "12345678F5"
      })
    });

    const loginRes = await login.POST(req);
    const loginBody = await loginRes.json();

    expect(loginBody.user.email).toBe("fred@gmail.com");
  });

  test.only("Should respond with invalid credentials, with wrong password", async () => {
    const signupReq = new Request(`${env.LOCAL}/api/auth/signup`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred@gmail.com",
        username: "fred2",
        firstName: "Fred",
        lastName: "John",
        confirmPassword: "12345678F5",
        password: "12345678F5"
      })
    });

    const req = new Request(`${env.LOCAL}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred@gmail.com",
        password: "123"
      })
    });

    const loginRes = await login.POST(req);
    const loginBody = await loginRes.json();

    expect(loginBody.error).toBe("Invalid credentials");
  });
});

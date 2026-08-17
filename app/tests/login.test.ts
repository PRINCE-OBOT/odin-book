import * as login from "@/app/api/auth/login/route";
import * as signup from "@/app/api/auth/signup/route";
import { env } from "../utils/env";

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await signup.POST(
      new Request(`${env.LOCAL}/api/auth/signup`, {
        method: "POST",
        body: JSON.stringify({
          email: "fred@gmail.com",
          username: "fred2",
          firstName: "Fred",
          lastName: "John",
          confirmPassword: "12345678F5",
          password: "12345678F5"
        })
      })
    );
  });

  test("Should respond with user logged in email", async () => {
    const req = new Request(`${env.LOCAL}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred@gmail.com",
        password: "12345678F5"
      })
    });
    const res = await login.POST(req);
    const body = await res.json();

    expect(body.user.email).toBe("fred@gmail.com");
  });

  test("Should respond with invalid credentials, using wrong password", async () => {
    const req = new Request(`${env.LOCAL}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred@gmail.com",
        password: "123"
      })
    });
    const res = await login.POST(req);
    const body = await res.json();

    expect(body.error).toBe("Invalid credentials");
  });
});

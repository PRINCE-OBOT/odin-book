import { POST } from "@/app/api/auth/login/route";
import { env } from "../utils/env";

describe("POST /api/auth/login", () => {
  test("Should response Invalid credentials", async () => {
    const req = new Request(`${env.LOCAL}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({
        email: "fred",
        password: "123"
      })
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body.error).toBe("Invalid credentials");
  });
});

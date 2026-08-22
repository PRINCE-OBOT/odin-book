import { createUser } from "@/app/lib/auth/signup";
import { authorizeCredentials } from "../lib/auth/login";

describe.skip("Login", () => {
  beforeEach(async () => {
    await createUser({
      email: "jane@example.com",
      password: "123456",
      username: "jane23",
      firstName: "Jane",
      lastName: "Strong"
    });
  });

  it("Should respond with user logged in email using correct password", async () => {
    const result = await authorizeCredentials("jane@example.com", "123456");

    expect(result?.email).toBe("jane@example.com");
  });

  it("Should respond with null using invalid wrong password", async () => {
    const result = await authorizeCredentials("jane@example.com", "12345");

    expect(result).toBeNull();
  });
});

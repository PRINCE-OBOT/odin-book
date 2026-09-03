import { createUser } from "@/app/lib/auth/signup";
import { authorizeCredentials } from "../../lib/auth/login";

describe.skip("Login", () => {
  beforeEach(async () => {
    await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });
  });

  it("Should respond with user logged in email using the correct logged in credentials", async () => {
    const result = await authorizeCredentials("jane@example.com", "123456");

    expect(result?.email).toBe("jane@example.com");
  });

  it("Should respond with null using invalid wrong password", async () => {
    const result = await authorizeCredentials("jane@example.com", "12345");

    expect(result).toBeNull();
  });
});

import Post from "@/app/post/page";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// vi.mock("@/app/lib/auth/signup", () => ({
//   createUser: vi.fn()
// }));

// vi.mock("@/auth", () => ({
//   signIn: vi.fn()
// }));

describe("Signup form", () => {
  beforeEach(() => {
    render(<Post />);
  });

  it.only("Should return all fields data as invalid", async () => {
    // Arrange
    const user = userEvent.setup();

    // const continueBtn = screen.getByRole("button", { name: "Continue" });

    // // Action
    // await user.click(continueBtn);

    // const emailMsg = screen.queryByText("Invalid email address");
    // const nameMsg = screen.queryByText("Name is required");
    // const usernameMsg = screen.queryByText("Username is required");
    // const passwordMsg = screen.queryByText(
    //   "Password must contain at least 8 characters, an uppercase letter, a number"
    // );

    // const issues = [emailMsg, nameMsg, usernameMsg, passwordMsg].every(
    //   (text) => !!text
    // );

    // // Assert
    // expect(issues).toBeTruthy();
    screen.debug()
  });

  it("Should not find any invalid field data", async () => {
    // Arrange
    const user = userEvent.setup();

    const continueBtn = screen.getByRole("button", { name: "Continue" });

    const email = screen.getByRole("textbox", { name: "Email" });
    const name = screen.getByRole("textbox", { name: "Name" });
    const username = screen.getByRole("textbox", { name: "Username" });
    const password = screen.getByLabelText("Password");
    const confirmPassword = screen.getByLabelText("Confirm Password");

    // Action
    email.focus();
    await user.keyboard("john@gmail.com");
    name.focus();
    await user.keyboard("John Bull");
    username.focus();
    await user.keyboard("john_bull");
    password.focus();
    await user.keyboard("123456John");
    confirmPassword.focus();
    await user.keyboard("123456John");

    await user.click(continueBtn);

    const emailMsg = screen.queryByText("Invalid email address");
    const nameMsg = screen.queryByText("Name is required");
    const usernameMsg = screen.queryByText("Username is required");
    const passwordMsg = screen.queryByText(
      "Password must be at least 8 characters, must contain an uppercase letter, must contain a number"
    );

    const issues = [emailMsg, nameMsg, usernameMsg, passwordMsg].every(
      (text) => !!text
    );

    // Assert
    expect(issues).toBeFalsy();
  });
});

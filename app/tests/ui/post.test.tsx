import Post from "@/app/post/page";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MORE_THAN_FOUR_HUNDRED_CHARACTER } from "./helper";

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

  it("Should increment background conical on type, decrement it on backspace, and transparent when text exceed max length limit while displaying it trimmed number", async () => {
    // Arrange
    const user = userEvent.setup();

    const content = screen.getByRole("textbox");
    const textLengthIndicator = screen.getByTestId("text-length-indicator");

    // Action
    content.focus();
    await user.keyboard("john");

    const textLengthIndicatorColor =
      getComputedStyle(textLengthIndicator).background;

    await user.keyboard("{Backspace}");
    await user.keyboard("{Backspace}");
    await user.keyboard("{Backspace}");
    await user.keyboard("{Backspace}");

    const textLengthIndicatorColorTwo =
      getComputedStyle(textLengthIndicator).background;

    await user.keyboard(MORE_THAN_FOUR_HUNDRED_CHARACTER);

    const textLengthIndicatorColorThree =
      getComputedStyle(textLengthIndicator).background;

    //   Assert
    expect(textLengthIndicatorColor).toBe(
      "linear-gradient(black, black) padding-box, conic-gradient(var(--pri) 0deg 4deg, grey 4deg 360deg) border-box"
    );
    expect(textLengthIndicatorColorTwo).toBe(
      "linear-gradient(black, black) padding-box, conic-gradient(var(--pri) 0deg 0deg, grey 0deg 360deg) border-box"
    );
    expect(textLengthIndicatorColorThree).toBe("rgba(0, 0, 0, 0)");
    expect(textLengthIndicator.textContent).toBe("-2");
  });
});

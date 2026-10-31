import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home, { obj } from "@/app/(app)/page";
import { PostCard } from "@/app/components/PostsCarousel";
import { bookmarks } from "@/app/query-mutations/bookmark-mutation";

vi.mock("next/navigation", () => ({
  useRouter: () => ({})
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
  const actual = (await importOriginal()) as {};

  return {
    ...actual,
    useMutation: () => ({}),
    useQuery: () => ({}),
    useQueryClient: () => ({})
  };
});

describe("Bookmark", () => {
  //   beforeEach(() => {
  //     render(<Post />);
  //   });

  it("Bookmark", async () => {
    // Arrange
    const user = userEvent.setup();

    render(<PostCard post={obj} />);

    const toggleBookmarkBtn = screen.getByTestId("toggle-bookmark");
  });
});

import { PostsCarousel } from "./components/PostsCarousel";
import { XLogo } from "./components/SvgIcon";
import { ProfileImg } from "./components/Ui";

const obj = {
  id: "",
  caption: `This is the day i will say to you, move on bro
  \nAnd I mean it`,
  author: {
    name: "Hon. Grokenolienu Bull",
    username: "hon._grokenolienu_bull",
    profileImgUrl: "/shoe_belt_trouser.jpg"
  },
  createdAt: new Date(),
  authorId: "",
  mediaUrl: "/shoe_belt_trouser.jpg",
  mediaType: "",
  comments: [],
  bookmarks: [],
  likes: [],
  _count: {
    comments: 1,
    likes: 1,
    reposts: 1,
    bookmarks: 1
  }
};

const obj2 = {
  id: "",
  caption: `This is the day i will say to you, move on bro
And I mean it`,
  author: {
    name: "Hon. Grokenolienu Bull",
    username: "hon._grokenolienu_bull",
    profileImgUrl: "/hero_page_image.jpg"
  },
  createdAt: new Date(),
  authorId: "",
  mediaUrl: "/hero_page_image.jpg",
  mediaType: "",
  comments: [],
  bookmarks: [],
  likes: [],
  _count: {
    comments: 1,
    likes: 1,
    reposts: 1,
    bookmarks: 1
  }
};

export default async function Home() {
  const forYouPosts = [obj, obj2];
  const followingPosts = [obj, obj];

  return (
    <div className="flex flex-col h-dvh bg-background">
      <header className="flex justify-between p-2 gap-y-6">
        <ProfileImg profileImgUrl="/hero_page_image.jpg" />
        <XLogo dim="flex-profile" />
        <div className="flex-profile min-h-ssm rounded-full"></div>
      </header>

      <main className="flex-1 py-4">
        <PostsCarousel
          forYouPosts={forYouPosts}
          followingPosts={followingPosts}
        />
      </main>

      <footer className="bg-pink-500">oa</footer>
    </div>
  );
}

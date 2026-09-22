import { HomeContent } from "./components/HomeContent";

export const obj = {
  id: "0",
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
  comments: [
    {
      id: "cmuba8lgg0001xbvn4hug19v3",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z"
    },
    {
      id: "cmuba8lgg0001xbvn4hug19v",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z"
    },
    {
      id: "cmuba8lgg0001xbvn4hug19",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z"
    },
    {
      id: "cmuba8lgg0001xbvn4hug1",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z"
    }
  ],
  bookmarks: [],
  likes: [{ id: crypto.randomUUID() }],
  _count: {
    comments: 1,
    likes: 1,
    reposts: 1,
    bookmarks: 1
  }
};

export const obj2 = {
  id: "1",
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
  return <HomeContent />;
}

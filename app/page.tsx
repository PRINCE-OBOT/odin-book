import { HomeContent } from "./components/HomeContent";

export const obj = {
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

export const obj2 = {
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
  const forYouPosts = [obj, obj2, obj2, obj2];
  const followingPosts = [obj, obj];

  return (
    <HomeContent forYouPosts={forYouPosts} followingPosts={followingPosts} />
  );
}

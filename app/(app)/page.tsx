import { HomeContent } from "../components/HomeContent";
import { Post } from "../utils/type";

export const authorObj = {
  id: "user-id-two",
  username: "grace123",
  email: "grace@example.com",
  name: "grace",
  bio: null,
  coverImgUrl: "/shoe_belt_trouser.jpg",
  profileImgUrl: "/profile_placeholder.svg",
  passwordHash: "$2b$10$0Wxn8sdZqDRrxXxmdizbS.tYYqXYjdJNj3irTcEQfj/fIqBML.o16",
  createdAt: new Date("2026-09-25T14:07:39.195Z"),
  emailVerified: null,
  image: null,
  posts: [{ post: "one" }],
  followers: [],
  _count: { followers: 0, followings: 1 },
  conversationParticipants: [
    {
      userId: "user-id-two",
      conversationId: "cmuuagmk40000bqvnjga5uw0r"
    }
  ]
};

export const obj: Post = {
  id: "0",
  caption: `The rapid growth of cloud computing has transformed the way organizations store, manage, and secure their data\A company must carefully evaluate potential risks such as data breaches,`,
  author: authorObj,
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
      createdAt: "2026-09-21T13:30:05.344Z",
      likes: [{ id: crypto.randomUUID }],
      _count: {
        likes: 3
      },
      author: {
        id: "user-id",
        username: "john123",
        email: "john@example.com",
        name: "John",
        bio: null,
        coverImgUrl: null,
        profileImgUrl: "/shoe_belt_trouser.jpg",
        passwordHash:
          "$2b$10$3LROeGpYhZCBzovjOE7Ybeb8LyvaOoZX.n6SZV6pgVjXVvebpGwoO",
        createdAt: new Date("2026-09-27T00:51:11.391Z"),
        emailVerified: null,
        image: null,
        conversationParticipants: [
          {
            userId: "user-id-two",
            conversationId: "cmuuagmk40000bqvnjga5uw0r"
          }
        ]
      }
    },
    {
      id: "cmuba8lgg0001xbvn4hug19v",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z",
      likes: [{ id: crypto.randomUUID }],
      _count: {
        likes: 3
      },
      author: {
        id: "user-id",
        username: "john123",
        email: "john@example.com",
        name: "John",
        bio: null,
        coverImgUrl: null,
        profileImgUrl: "/shoe_belt_trouser.jpg",
        passwordHash:
          "$2b$10$3LROeGpYhZCBzovjOE7Ybeb8LyvaOoZX.n6SZV6pgVjXVvebpGwoO",
        createdAt: new Date("2026-09-27T00:51:11.391Z"),
        emailVerified: null,
        image: null,
        conversationParticipants: [
          {
            userId: "user-id-two",
            conversationId: "cmuuagmk40000bqvnjga5uw0r"
          }
        ]
      }
    },
    {
      id: "cmuba8lgg0001xbvn4hug19",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z",
      likes: [{ id: crypto.randomUUID }],
      _count: {
        likes: 3
      },
      author: {
        id: "user-id",
        username: "john123",
        email: "john@example.com",
        name: "John",
        bio: null,
        coverImgUrl: null,
        profileImgUrl: "/shoe_belt_trouser.jpg",
        passwordHash:
          "$2b$10$3LROeGpYhZCBzovjOE7Ybeb8LyvaOoZX.n6SZV6pgVjXVvebpGwoO",
        createdAt: new Date("2026-09-27T00:51:11.391Z"),
        emailVerified: null,
        image: null,
        conversationParticipants: [
          {
            userId: "user-id-two",
            conversationId: "cmuuagmk40000bqvnjga5uw0r"
          }
        ]
      }
    },
    {
      id: "cmuba8lgg0001xbvn4hug1",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z",
      likes: [{ id: crypto.randomUUID }],
      _count: {
        likes: 3
      },
      author: {
        id: "user-id-two",
        username: "grace123",
        email: "grace@example.com",
        name: "grace",
        bio: null,
        coverImgUrl: "/shoe_belt_trouser.jpg",
        profileImgUrl: "/shoe_belt_trouser.jpg",
        passwordHash:
          "$2b$10$0Wxn8sdZqDRrxXxmdizbS.tYYqXYjdJNj3irTcEQfj/fIqBML.o16",
        createdAt: new Date("2026-09-25T14:07:39.195Z"),
        emailVerified: null,
        image: null,
        posts: [{ post: "one" }],
        followers: [],
        _count: { followers: 0, followings: 1 },
        conversationParticipants: [
          {
            userId: "user-id-two",
            conversationId: "cmuuagmk40000bqvnjga5uw0r"
          }
        ]
      }
    }
  ],
  bookmarks: [{ id: crypto.randomUUID() }],
  likes: [{ id: crypto.randomUUID() }],
  reposts: [{ id: crypto.randomUUID() }],
  _count: {
    comments: 4,
    likes: 1,
    reposts: 1,
    bookmarks: 1
  }
};

export const obj2 = {
  id: "1",
  caption: `As a network administrator tasked with this evaluation`,
  author: {
    id: "user-id-two",
    username: "grace123",
    email: "grace@example.com",
    name: "grace",
    bio: null,
    coverImgUrl: "/shoe_belt_trouser.jpg",
    profileImgUrl: "/shoe_belt_trouser.jpg",
    passwordHash:
      "$2b$10$0Wxn8sdZqDRrxXxmdizbS.tYYqXYjdJNj3irTcEQfj/fIqBML.o16",
    createdAt: new Date("2026-09-25T14:07:39.195Z"),
    emailVerified: null,
    image: null,
    posts: [{ post: "one" }],
    followers: [],
    _count: { followers: 0, followings: 1 },
    conversationParticipants: [
      {
        userId: "user-id-two",
        conversationId: "cmuuagmk40000bqvnjga5uw0r"
      }
    ]
  },
  createdAt: new Date(),
  authorId: "",
  mediaUrl: "/hero_page_image.jpg",
  mediaType: "",
  comments: [
    {
      id: "cmuba8lgg0001xbvn4hug1",
      content: "Test comment",
      authorId: "user-id",
      postId: "cmuba8lg70000xbvnsew0266l",
      createdAt: "2026-09-21T13:30:05.344Z",
      likes: [{ id: crypto.randomUUID }],
      _count: {
        likes: 3
      },
      author: {
        id: "user-id",
        username: "john123",
        email: "john@example.com",
        name: "John",
        bio: null,
        coverImgUrl: null,
        profileImgUrl: "/shoe_belt_trouser.jpg",
        passwordHash:
          "$2b$10$3LROeGpYhZCBzovjOE7Ybeb8LyvaOoZX.n6SZV6pgVjXVvebpGwoO",
        createdAt: new Date("2026-09-27T00:51:11.391Z"),
        emailVerified: null,
        image: null,
        conversationParticipants: [
          {
            userId: "user-id-two",
            conversationId: "cmuuagmk40000bqvnjga5uw0r"
          }
        ]
      }
    }
  ],
  bookmarks: [],
  likes: [{ id: crypto.randomUUID() }],
  reposts: [{ id: crypto.randomUUID() }],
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

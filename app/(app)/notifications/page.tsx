import { NotificationContent } from "../../components/NotificationContent";
import { NotificationProps } from "../../utils/type";

interface PostProps {
  id: string;
  caption: string;
  mediaUrl: string | null;
  mediaType: string | null;
  authorId: string;
  createdAt: Date;
}

interface CommentProps {
  id: string;
  content: string;
  authorId: string;
  postId: string;
  createdAt: Date;
}

interface UserProps {
  id: string;
  email: string;
  name?: string;
  username?: string;
  profileImgUrl?: string | null;
  createdAt: Date;
}

type props = NotificationProps & {
  createdAt: string;
  post?: PostProps;
  comment?: CommentProps;
  from?: UserProps;
  to?: UserProps;
};

export const notifications: props[] = [
  {
    id: "cmuh1cb9z00036fvng2zan36f",
    createdAt: "2026-09-25T14:07:39.287Z",
    from_id: "user-id-two",
    to_id: "user-id",
    postId: "cmuh1cb4a00016fvnj9iut9hv",
    commentId: "cmuh1cb9c00026fvn0djitif6",
    type: "COMMENT",
    opened: false,
    post: {
      id: "cmuh1cb4a00016fvnj9iut9hv",
      caption: "Test caption",
      mediaUrl: null,
      mediaType: null,
      authorId: "user-id",
      createdAt: new Date("2026-09-25T14:07:39.082Z"),
      author: {
        id: "user-id",
        name: "Samuel",
        username: "@samok",
        profileImgUrl: "/hero_page_image.jpg",
        followers: []
      },
      bookmarks: [{ id: crypto.randomUUID() }],
      likes: [{ id: crypto.randomUUID() }],
      reposts: [{ id: crypto.randomUUID() }],
      _count: {
        comments: 4,
        likes: 1,
        reposts: 1,
        bookmarks: 1
      }
    },
    comment: {
      id: "cmuh1cb9c00026fvn0djitif6",
      content: "Test comment",
      authorId: "user-id-two",
      postId: "cmuh1cb4a00016fvnj9iut9hv",
      _count: {
        likes: []
      },
      likes: [],
      createdAt: new Date("2026-09-25T14:07:39.265Z"),
      author: {
        profileImgUrl: "/hero_page_image.jpg"
      }
    },
    from: {
      id: "user-id-two",
      username: "grace123",
      email: "grace@example.com",
      name: "grace",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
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
    to: {
      id: "user-id",
      username: "john123",
      email: "john@example.com",
      name: "John",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
      passwordHash:
        "$2b$10$koqdkDgGAMlH.bq2DfTlcuB7NpILdHkTK5lsOdgjTZWAtOElBjbUS",
      createdAt: new Date("2026-09-25T14:07:38.893Z"),
      emailVerified: null,
      image: null,
      followers: [],
      _count: { followers: 0, followings: 1 },
      posts: [{ post: "one" }],
      conversationParticipants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuagmk40000bqvnjga5uw0r"
        }
      ]
    }
  },
  {
    id: "cmuh1cbb000066fvniherwx01",
    createdAt: new Date("2026-09-25T14:07:39.324Z"),
    from_id: "user-id-two",
    to_id: "user-id",
    postId: "cmuh1cb4a00016fvnj9iut9hv",
    commentId: null,
    type: "POST_LIKE",
    opened: false,
    post: {
      id: "cmuh1cb4a00016fvnj9iut9hv",
      caption: "Test caption",
      mediaUrl: "/shoe_belt_trouser.jpg",
      mediaType: "image",
      authorId: "user-id",
      author: {
        name: "Samuel",
        username: "@samok",
        profileImgUrl: "/hero_page_image.jpg",
        followers: []
      },
      bookmarks: [{ id: crypto.randomUUID() }],
      likes: [{ id: crypto.randomUUID() }],
      reposts: [{ id: crypto.randomUUID() }],
      _count: {
        comments: 4,
        likes: 1,
        reposts: 1,
        bookmarks: 1
      },
      createdAt: new Date("2026-09-25T14:07:39.082")
    },
    comment: null,
    from: {
      id: "user-id-two",
      username: "grace123",
      email: "grace@example.com",
      name: "grace",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
      passwordHash:
        "$2b$10$0Wxn8sdZqDRrxXxmdizbS.tYYqXYjdJNj3irTcEQfj/fIqBML.o16",
      createdAt: new Date("2026-09-25T14:07:39.195Z"),
      emailVerified: null,
      image: null,
      conversationParticipants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuagmk40000bqvnjga5uw0r"
        }
      ]
    },
    to: {
      id: "user-id",
      username: "john123",
      email: "john@example.com",
      name: "John",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
      passwordHash:
        "$2b$10$koqdkDgGAMlH.bq2DfTlcuB7NpILdHkTK5lsOdgjTZWAtOElBjbUS",
      createdAt: new Date("2026-09-25T14:07:38.893Z"),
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
    id: "cmuh1cbbw00096fvnfjd4egfi",
    createdAt: new Date("2026-09-25T14:07:39.356Z"),
    from_id: "user-id-two",
    to_id: "user-id",
    postId: null,
    commentId: null,
    type: "FOLLOW",
    opened: false,
    post: null,
    comment: null,
    from: {
      id: "user-id-two",
      username: "grace123",
      email: "grace@example.com",
      name: "grace",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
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
    to: {
      id: "user-id",
      username: "john123",
      email: "john@example.com",
      name: "John",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
      passwordHash:
        "$2b$10$koqdkDgGAMlH.bq2DfTlcuB7NpILdHkTK5lsOdgjTZWAtOElBjbUS",
      createdAt: new Date("2026-09-25T14:07:38.893Z"),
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
    id: "cmuh1xxbv000c1cvneax28kxy",
    createdAt: new Date("2026-09-25T14:24:27.643Z"),
    from_id: "user-id",
    to_id: "user-id-two",
    postId: "cmuh1xhfshfld021cvn4tsjbmy3",
    commentId: "cmuh1xx9600021cvn4tsjbmy3",
    type: "COMMENT_LIKE",
    opened: false,
    post: {
      id: "cmuh1cb4a00016fvnj9iut9hv",
      caption: "Test caption",
      mediaUrl: "/shoe_belt_trouser.jpg",
      mediaType: "image",
      authorId: "user-id",
      author: {
        name: "Samuel",
        username: "@samok",
        profileImgUrl: "/hero_page_image.jpg",
        followers: []
      },
      bookmarks: [{ id: crypto.randomUUID() }],
      likes: [{ id: crypto.randomUUID() }],
      reposts: [{ id: crypto.randomUUID() }],
      _count: {
        comments: 4,
        likes: 1,
        reposts: 1,
        bookmarks: 1
      },
      createdAt: new Date("2026-09-25T14:07:39.082")
    },
    comment: {
      id: "cmuh1xx9600021cvn4tsjbmy3",
      content: "Test comment",
      authorId: "user-id-two",
      postId: "cmuh1xx4400011cvn9bk2hmpc",
      _count: {
        likes: []
      },
      likes: [],
      author: {
        name: "Samuel",
        username: "@samok",
        profileImgUrl: "/hero_page_image.jpg",
        followers: []
      },
      createdAt: new Date("2026-09-25T14:24:27.546")
    },
    from: {
      id: "user-id",
      username: "john123",
      email: "john@example.com",
      name: "John",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
      passwordHash:
        "$2b$10$Jsov/CBYppuXEX1lfp8M6.39bf.wgBmNLJbu.d5klrdGvvudAuQ3y",
      createdAt: new Date("2026-09-25T14:24:27.175Z"),
      emailVerified: null,
      image: null,
      conversationParticipants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuagmk40000bqvnjga5uw0r"
        }
      ]
    },
    to: {
      id: "user-id-two",
      username: "grace123",
      email: "grace@example.com",
      name: "grace",
      bio: null,
      coverImgUrl: null,
      profileImgUrl: null,
      passwordHash:
        "$2b$10$RATHCmkI6RDCWkwwE0or5.ksosy.RlNC/sVZ6klRYU8Dzv.in33Q2",
      createdAt: new Date("2026-09-25T14:24:27.472Z"),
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
];

export default function NotificationPage() {
  return <NotificationContent />;
}

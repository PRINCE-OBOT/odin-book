import { EmblaViewportRefType } from "embla-carousel-react";

declare global {
  interface Window {
    __TANSTACK_QUERY_CLIENT__: import("@tanstack/query-core").QueryClient;
  }
}

interface Author {
  id: string;
  profileImgUrl: string | null;
  createdAt: Date;
  name: string;
  username: string | null;
  email: string;
  bio: string | null;
  coverImgUrl: string | null;
  passwordHash: string | null;
  emailVerified: Date | null;
  image: string | null;
}

export type AuthorProps = Author & {
  _count: {
    followers: number;
    followings: number;
    posts: number;
  };
  followers: { id: string }[];
  conversationParticipants: { userId: string; conversationId: string }[];
};

export interface Post {
  id: string;
  authorId: string;
  author?: AuthorProps;
  caption: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  comments?: Comment[];
  bookmarks?: Bookmark[];
  likes?: PostLike[];
  _count?: {
    comments: number;
    likes: number;
    reposts: number;
    bookmarks: number;
  };
  createdAt: Date;
  reposts?: Repost[];
}
export interface Repost {
  id: string;
}

export interface Bookmark {
  id: string;
  authorId: string;
  createdAt: Date;
  postId: string;
  post?: Post
}
export interface PostLike {
  id: string;
  authorId?: string;
  postId?: string;
  createdAt?: Date;
}

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  postId: string;
  createdAt: Date;
  author: Author;
  _count: {
    likes: number;
  };
}

export interface Follow {
  followerId: string;
  followingId: string;
}

export interface NotificationProps {
  id?: string;
  from_id: string;
  to_id: string;
  type: "POST_LIKE" | "COMMENT_LIKE" | "COMMENT" | "FOLLOW";
  postId?: string;
  commentId?: string;
  opened?: boolean;
  createdAt?: Date;
}

export type ScrollHistory = "forYouPost" | "following";

// Frontend

export interface SvgIconProps {
  dim: string;
}

export interface PostsCarouselProps {
  postCategory: { fn: () => {}; page: string; data: PostProps[] }[];
  emblaRef: EmblaViewportRefType;
  activeTab: number;
  profileId: string;
  pathname: string;
}

export type ViewChangeProps = (currentView: string) => void;

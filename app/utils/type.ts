import {
  DefinedUseInfiniteQueryResult,
  UseInfiniteQueryResult
} from "@tanstack/react-query";
import { EmblaViewportRefType } from "embla-carousel-react";
import { LucideProps } from "lucide-react";
import React, { ForwardRefExoticComponent, RefAttributes } from "react";
import {
  PagesBookmarkProp,
  PagesPostProp
} from "../query-mutations/bookmark-mutation";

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
  followings: { id: string }[];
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
  reposts?: Repost[];
  likes?: PostLike[];
  _count?: {
    comments: number;
    likes: number;
    reposts: number;
    bookmarks: number;
  };
  createdAt: Date;
}
export interface Repost {
  id: string;
}

export interface Bookmark {
  id: string;
  authorId: string;
  createdAt: Date;
  postId: string;
  post?: Post;
}
export interface PostLike {
  id: string;
  authorId?: string;
  postId?: string;
  createdAt?: Date;
}

export interface Comment {
  author: {
    id: string;
    createdAt: Date;
    username: string | null;
    email: string;
    name: string;
    bio: string | null;
    coverImgUrl: string | null;
    profileImgUrl: string | null;
    passwordHash: string | null;
    emailVerified: Date | null;
    image: string | null;
  };
  likes: {
    id: string;
  }[];
  _count: {
    likes: number;
  };
  id: string;
  authorId: string;
  createdAt: Date;
  postId: string;
  content: string;
  commentMediaUrl: string | null;
  commentMediaType: string | null;
}

export interface Follow {
  followerId: string;
  followingId: string;
}

export type NotificationAuthorProps = Author & {
  _count: {
    followers: number;
    followings: number;
  };
  followers: { id: string }[];
};

export interface NotificationPost {
  comments: { id: string }[];
  authorId: string;
  author: NotificationAuthorProps;
  mediaType: string | null;
  id: string;
  createdAt: Date;
  caption: string | null;
  mediaUrl: string | null;
  _count: {
    comments: number;
    likes: number;
    reposts: number;
    bookmarks: number;
  };
  bookmarks?: { id: string }[];
  reposts?: { id: string }[];
  likes?: { id: string }[];
}
export interface NotificationProps {
  from: NotificationAuthorProps;
  to: NotificationAuthorProps;
  post: NotificationPost | null;
  comment: Comment | null;
  createdAt: Date;
  id: string;
  type: string;
}

export type ScrollHistory = "forYouPost" | "following";

// Frontend

export interface SvgIconProps {
  dim: string;
}

export interface PostsCarouselProps {
  emblaRef: EmblaViewportRefType;
  children: React.ReactNode;
}

export type ViewChangeProps = (currentView: string) => void;

export interface CategoryProps {
  query: ({
    profileId
  }: {
    profileId: string;
  }) => UseInfiniteQueryResult | DefinedUseInfiniteQueryResult;
  queryKey: string[];
}

export interface usePaginationProps {
  observerRef: { current: null | HTMLDivElement };
  data: {
    pages: PagesPostProp[] | PagesBookmarkProp[];
    pageParams: string | null;
  };
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  isLoading: boolean;
}

export interface MessageProps {
  id?: string;
  createdAt: Date;
  content: string;
  conversationId: string;
  senderId: string;
  notSent?: boolean;
  lastMessageSent?: Date | null;
}

export interface ConversationProps {
  conversation: {
    participants: {
      user: {
        createdAt: Date;
        _count: {
          followers: number;
        };
        username: string | null;
        name: string;
        profileImgUrl: string | null;
      };
    }[];
    messages: MessageProps[];
  };
  userId: string;
  conversationId: string;
}

export type LucideIcon = ForwardRefExoticComponent<
  Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
>;
export interface ListProps {
  id: string;
  Icon: LucideIcon;
  text: string;
  route: string;
}

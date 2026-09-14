import { EmblaViewportRefType } from "embla-carousel-react";
import { PostProps } from "../components/PostsCarousel";

export interface Post {
  id: string;
  authorId: string;
  author: { name: string; username: string; profileImgUrl: string };
  caption: string;
  mediaUrl: string | null;
  mediaType: string | null;
  comments: Comment[];
  bookmarks: Bookmark[];
  likes: PostLike[];
  _count: {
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
}

export interface PostLike {
  id: string;
  authorId: string;
  postId: string;
  likeCount: number;
  createdAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  postId: string;
  likeCount: number;
}

export interface Follow {
  followerId: string;
  followingId: string;
}


export interface NotificationProps {
  from_id: string;
  to_id: string;
  type: "POST_LIKE" | "COMMENT_LIKE" | "COMMENT" | "FOLLOW";
  table: "POST" | "COMMENT" | "USER";
  rowId: string;
}

// Frontend

export interface SvgIconProps {
  dim: string;
}

export interface PostsCarouselProps {
  postCategory: PostProps[][];
  emblaRef: EmblaViewportRefType;
}

export type ViewChangeProps = (currentView: string) => void;

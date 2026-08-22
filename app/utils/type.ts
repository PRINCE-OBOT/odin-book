export interface Post {
  id: string;
  caption: string;
  mediaUrl: string | null;
  mediaType: string | null;
  likeCount: number;
  repostCount: number;
  commentCount: number;
  authorId: string;
  createdAt: Date;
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

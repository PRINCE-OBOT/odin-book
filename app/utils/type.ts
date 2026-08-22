export interface Post {
  id: string;
  caption: string;
  mediaUrl: string | null;
  mediaType: string | null;
  likeCount: number;
  repostCount: number;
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

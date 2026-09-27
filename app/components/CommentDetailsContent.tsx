"use client";

import { useSearchParams } from "next/navigation";
import { useComment } from "../hooks-server";
import { Content, DetailsWrap, Names, UserDetailsWrap } from "./PostUi";
import { Period, ProfileImg } from "./Ui";

function DateData({ date }) {
  return (
    <span className="text-faint">
      <span>4:35</span>
      <Period />
      <span>17 Sept 5</span>
    </span>
  );
}

function CommentDetail({ comment }) {
  return (
    <DetailsWrap>
      <UserDetailsWrap>
        <ProfileImg profileImgUrl={comment?.author?.profileImgUrl} />

        <Names data={comment} />
      </UserDetailsWrap>

      <Content text={comment.content} imgUrl={comment.mediaUrl} />

      <DateData date={comment.createdAt} />
    </DetailsWrap>
  );
}

export function CommentDetailContent({ commentId }: { commentId: string }) {
  const { data } = useComment();

  if (!data) return;

  const comment = data.comments.find((comment) => comment.id === commentId);

  console.log(comment);
  return (
    <div>
      <CommentDetail comment={comment} />
    </div>
  );
}

"use client";

import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";
import { Period, PostActionButton, ProfileImg } from "@/app/components/Ui";
import { obj } from "@/app/page";
import { ArrowLeft } from "lucide-react";
import { createFollow, undoFollow } from "../lib/actions/follow";
import { useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePost } from "../hooks-server";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLockScroll } from "../hooks";

const postActionButtonSize = 20;
const postActionButtonSizeSm = 13;

function PostDetailsHeader() {
  const router = useRouter();

  return (
    <div className="flex items-center gap-x-4">
      <button onClick={() => router.back()}>
        <ArrowLeft />
      </button>
      <h2>Post</h2>
    </div>
  );
}

function Button({ text, handleFollow }: { text: "following" | "follow" }) {
  const styles = {
    following: "bg-black text-white",
    follow: "bg-white text-black"
  };

  return (
    <button
      onClick={handleFollow}
      className={`${styles[text.toLowerCase()]} px-4 py-1 font-bold rounded-3xl border-1 border-white`}
    >
      {text}
    </button>
  );
}

function FollowButton({
  obj,
  user,
  undoFollowAction,
  undoFollowState,
  undoFollowPending,
  createFollowState,
  createFollowAction,
  createFollowPending
}) {
  const [isFollow, setIsFollow] = useState(true);

  return (
    <>
      {obj && isFollow ? (
        <Button
          text="Following"
          handleFollow={() => {
            undoFollowAction(`${obj.author.id}`);

            if (undoFollowState?.success) setIsFollow(false);
          }}
        />
      ) : (
        <Button
          text="Follow"
          handleFollow={() => {
            createFollowAction({ followingId: `${obj.author.id}` });

            if ((createFollowState as { success: boolean })?.success)
              setIsFollow(true);
          }}
          user={user}
        />
      )}
    </>
  );
}

function CommentCard({ data }) {
  return (
    <div className="flex flex-1 gap-x-2 py-2">
      <ProfileImg profileImgUrl={data?.mediaUrl} />

      <div className="flex-1 flex flex-col gap-y-2">
        <Link href={`/posts/${"post.id"}?previousPage=${"page"}`}>
          <div className="flex gap-x-2 text-gray-400 max-w-fit ">
            <div className="flex-1 text-white font-bold overflow-x-hidden text-ellipsis text-nowrap">
              {"post.author.name"}
            </div>
            <div className="flex-1 overflow-x-hidden text-ellipsis text-nowrap">
              {"post.author.username"}
            </div>
            <Period />
            <div className="text-nowrap">{"3"} Aug</div>
          </div>

          <div className="whitespace-pre-wrap text-sm">{"post.caption"}</div>

          <img
            className="flex-1 max-w-[400px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
            src={`${"ost.mediaUrl"}`}
            alt=""
          />
        </Link>

        <div className="flex justify-between lg:max-w-[500px]">
          <PostActionButton>
            <Heart size={postActionButtonSizeSm} />
            <div className="text-sm">{"3"}</div>
          </PostActionButton>
        </div>
      </div>
    </div>
  );
}

function CommentList({ data }) {
  return (
    <div className=" border-y-[0.1px] border-y-faint-lg pt-1">
      {data.comments.map((comment) => (
        <CommentCard data={data} key={comment.id} />
      ))}
    </div>
  );
}

function PostDetailUserData({
  data,
  undoFollowAction,
  undoFollowState,
  undoFollowPending,
  createFollowState,
  createFollowAction,
  createFollowPending
}) {
  return (
    <div className="flex gap-x-2 items-center">
      <ProfileImg profileImgUrl={data?.author?.profileImgUrl} />

      <div className="flex-1">
        <div>{obj.author.name}</div>
        <div className="text-faint">{data?.author?.username}</div>
      </div>

      <FollowButton
        obj={true}
        createFollowState={createFollowState}
        createFollowAction={createFollowAction}
        createFollowPending={createFollowPending}
        undoFollowState={undoFollowState}
        undoFollowAction={undoFollowAction}
        undoFollowPending={undoFollowPending}
      />
    </div>
  );
}

function PostDetailFooter({ data }) {
  return (
    <div className="flex justify-between lg:max-w-[500px] pb-1">
      <PostActionButton>
        <MessageCircle size={postActionButtonSize} />
        <div>{data?._count?.comments}</div>
      </PostActionButton>

      <PostActionButton>
        <Repeat2 size={postActionButtonSize} />
        <div>{data?._count?.reposts}</div>
      </PostActionButton>

      <PostActionButton>
        <Heart size={postActionButtonSize} />
        <div>{data?._count?.likes}</div>
      </PostActionButton>

      <PostActionButton>
        <Bookmark size={postActionButtonSize} />
        <div>{data?._count?.bookmarks}</div>
      </PostActionButton>
    </div>
  );
}

function PostDetailMain({ data }) {
  return (
    <>
      <div className="whitespace-pre-wrap text-md">{data?.caption}</div>

      <img
        className="flex-1 max-w-[480px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
        src={data?.mediaUrl}
        alt=""
      />
    </>
  );
}

export function PostDetailContent({ postId }: { postId: string }) {
  const [createFollowState, createFollowAction, createFollowPending] =
    useActionState(createFollow, null);
  const [undoFollowState, undoFollowAction, undoFollowPending] = useActionState(
    undoFollow,
    null
  );

  useLockScroll();

  const previousPage = useSearchParams().get("previousPage");
  const { data } = usePost(postId, previousPage as "following" | "forYou");

  return (
    <div className="pt-4 max-w-mobile m-auto">
      <PostDetailsHeader />
      <div className="flex flex-col gap-y-2 pt-8">
        <PostDetailUserData
          data={data}
          createFollowState={createFollowState}
          createFollowAction={createFollowAction}
          createFollowPending={createFollowPending}
          undoFollowState={undoFollowState}
          undoFollowAction={undoFollowAction}
          undoFollowPending={undoFollowPending}
        />
        <PostDetailMain data={data} />

        <PostDetailFooter data={data} />

        {data?.comments?.length > 0 ? <CommentList data={data} /> : ""}
      </div>
    </div>
  );
}

/* 

refresh it page cannot scroll
refresh it and placeholder data does not show*/
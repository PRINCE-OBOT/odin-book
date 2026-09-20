"use client";

import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";
import { PostActionButton, ProfileImg } from "@/app/components/Ui";
import { obj } from "@/app/page";
import { ArrowLeft } from "lucide-react";
import { createFollow, undoFollow } from "../lib/actions/follow";
import { useActionState, useContext, useState } from "react";
import { HomeEmblaContext } from "./RootContent";
import { getCurrentPage } from "../utils/helper";
import { useSearchParams } from "next/navigation";
import { usePost } from "../hooks";

const postActionButtonSize = 20;

function Header() {
  return (
    <div className="flex items-center gap-x-4">
      <button>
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

export function PostDetailContent({ postId }: { postId: string }) {
  const [createFollowState, createFollowAction, createFollowPending] =
    useActionState(createFollow, null);
  const [undoFollowState, undoFollowAction, undoFollowPending] = useActionState(
    undoFollow,
    null
  );

  const previousPage = useSearchParams().get("previousPage");
  usePost(postId, previousPage as "following" | "forYou");

  return (
    <div className="pt-4 max-w-mobile m-auto ">
      <Header />
      <div className="flex flex-col gap-y-2 pt-8">
        <div className="flex gap-x-2 items-center">
          <ProfileImg profileImgUrl="/shoe_belt_trouser.jpg" />

          <div className="flex-1">
            <div>{obj.author.name}</div>
            <div className="text-faint">{obj.author.username}</div>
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

        <div className="whitespace-pre-wrap text-md">{`This is the post content\nAnd also this one`}</div>

        <img
          className="flex-1 max-w-[400px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
          src={`/hero_page_image.jpg`}
          alt=""
        />

        <div className="flex justify-between lg:max-w-[500px]">
          <PostActionButton>
            <MessageCircle size={postActionButtonSize} />
            <div>{4}</div>
          </PostActionButton>

          <PostActionButton>
            <Repeat2 size={postActionButtonSize} />
            <div>{9}</div>
          </PostActionButton>

          <PostActionButton>
            <Heart size={postActionButtonSize} />
            <div>{2}</div>
          </PostActionButton>

          <PostActionButton>
            <Bookmark size={postActionButtonSize} />
            <div>{19}</div>
          </PostActionButton>
        </div>
      </div>
    </div>
  );
}

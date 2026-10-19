"use client";

import useEmblaCarousel from "embla-carousel-react";
import { startTransition, useActionState, useEffect, useState } from "react";
import { ButtonCarousel } from "../components/Ui";
import { PostsCarousel } from "../components/PostsCarousel";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  PenLine,
  Repeat2,
  Search
} from "lucide-react";
import Link from "next/link";
import { queryPosts, queryProfile } from "../hooks-server";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthorProps } from "../utils/type";
import { useFollowMutation } from "../query-mutations/follow-mutation";
import { queryKeys } from "../utils/helper";
import { createConversation } from "../lib/actions/conversation.";

const buttonCarouselData = [
  {
    text: "Post",
    Icon: PenLine
  },
  {
    text: "Replies",
    Icon: MessageCircle
  },
  {
    text: "Reposts",
    Icon: Repeat2
  },
  {
    text: "Likes",
    Icon: Heart
  }
];

interface FollowProps {
  count: number;
  text: string;
}

function Follow({ count, text }: FollowProps) {
  return (
    <div className="flex gap-x-2">
      <div className=" font-bold">{count}</div>
      <div className="text-faint">{text}</div>
    </div>
  );
}

function ProfileHeader({ data, router }: { data: AuthorProps }) {
  function handleClick() {
    router.push("/coming-soon");
  }

  return (
    <div className="pt-2 grid grid-cols-[max-content_1fr_max-content] items-center flex-1">
      <div className="pl-4 pr-8">
        <div onClick={() => router.back()}>
          <ArrowLeft />
        </div>
      </div>
      <div>
        <div>{data.name}</div>
        <div className="text-faint">{data.posts.length} posts</div>
      </div>
      <div className="pr-2">
        <Search onClick={handleClick} />
      </div>
    </div>
  );
}

function ProfileAndCoverImg({
  data,
  isUserMe
}: {
  data: AuthorProps;
  isUserMe: boolean;
}) {
  return (
    <div className="relative h-[100px] bg-pri">
      <img
        src={data.coverImgUrl}
        alt=""
        className="h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-black/20"></div>

      <div className="absolute bottom-0 translate-y-[80%] left-3 h-[130px] w-[130px] rounded-full bg-white">
        <img
          src={data.profileImgUrl}
          alt=""
          className="h-full w-full object-cover rounded-full"
        />
      </div>

      {isUserMe && (
        <Link
          href="/edit-profile"
          className="absolute bg-gray-800 border-faint border-1 bottom-[-50px] right-4 py-1 px-3 font-bold rounded-3xl text-sm"
        >
          Edit Profile
        </Link>
      )}
    </div>
  );
}

function FollowButton({ isUserMe, data, handleMutation, queryKeys }) {
  const followed = data.followers.length > 0;

  return (
    <>
      {!isUserMe && (
        <button
          onClick={() => handleMutation.mutate(queryKeys)}
          className={`${followed ? "bg-black text-white" : "bg-white text-black"} flex-1 px-4 py-2 font-bold rounded-3xl border-1 border-white`}
        >
          {followed ? "Following" : "Follow"}
        </button>
      )}
    </>
  );
}

function MessageAndFollow({
  data,
  isUserMe,
  handleMutation,
  router
}: {
  data: AuthorProps;
  isUserMe: boolean;
}) {

  const followQueryKeys = { postsQueryKey: queryKeys.previousPosts };

  const [conversationState, conversationAction, conversationPending] =
    useActionState(createConversation, null);

  function handleNavigateToConversation() {
    const conversationParticipants = data.conversationParticipants;

    if (conversationParticipants.length > 0) {
      router.push(`/chats/${conversationParticipants[0].conversationId}`);
    } else {
      startTransition(() =>
        conversationAction([{ userId: data.id }, { userId: "[put my own id here - Auth().user.id]" }])
      );
    }
  }

  if (conversationState?.success) {
    const conversationId = conversationState.conversation?.id;

    router.push(`/chats/${conversationId}`);
  }

  return (
    <>
      {!isUserMe && (
        <div className="flex items-center gap-x-2 max-w-[340px] flex-wrap">
          <button
            onClick={handleNavigateToConversation}
            className="flex-1 bg-black text-white px-4 py-2 font-bold rounded-3xl border-1 border-white"
          >
            Message
          </button>
          <FollowButton
            isUserMe={isUserMe}
            data={data}
            handleMutation={handleMutation}
            queryKeys={followQueryKeys}
          />
        </div>
      )}
    </>
  );
}

function ProfileDetailData({ data, isUserMe }: { data: AuthorProps }) {
  return (
    <div className="pt-[125px] p-3 flex flex-col gap-y-3">
      <div>
        <h2 className="font-bold text-2xl">{data.name}</h2>
        <div className="text-faint">{data.username}</div>
      </div>

      <div>{data.bio}</div>
      <div className="text-faint">{`${data.createdAt}`}</div>
      <div className="flex gap-x-6">
        <Follow count={data._count.followings} text="Following" />
        <Follow count={data._count.followers} text="Followers" />
      </div>
    </div>
  );
}

export function ProfilePageContent({
  username,
  user
}: {
  username: string;
  user: { username: string };
}) {
  const notificationId = useSearchParams().get("notificationId");
  const postId = useSearchParams().get("postId");

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [activeTab, setActiveTab] = useState(0);

  const router = useRouter();

  const followMutation = useFollowMutation({
    notificationId,
    username,
    postId
  });
  const { data } = queryProfile(username, { notificationId, postId });

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setActiveTab(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  if (!data) return;

  const isUserMe = data.username === user.username;

  return (
    <div className="flex flex-col gap-y-3">
      <ProfileHeader data={data} router={router} />
      <div>
        <ProfileAndCoverImg data={data} isUserMe={isUserMe} />

        <ProfileDetailData data={data} />

        <MessageAndFollow
          data={data}
          isUserMe={isUserMe}
          handleMutation={followMutation}
          router={router}
        />
      </div>

      <div className="flex gap-x-8 overflow-x-auto">
        {buttonCarouselData.map(({ text, Icon }, index) => (
          <ButtonCarousel
            text={text}
            tab={index}
            Icon={Icon}
            activeTab={activeTab}
            emblaApi={emblaApi}
            key={index}
          />
        ))}
      </div>

      {/* work on data been passed through the  */}
      <PostsCarousel
        activeTab={activeTab}
        postCategory={[
          { query: queryPosts },
          // the below page: value will be update their own page, like replies, reposts, likes
          { query: queryPosts },
          { query: queryPosts },
          { query: queryPosts }
        ]}
        emblaRef={emblaRef}
      />
    </div>
  );
}

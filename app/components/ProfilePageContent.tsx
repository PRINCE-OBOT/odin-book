"use client";

import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import useEmblaCarousel from "embla-carousel-react";
import {
  ArrowLeft,
  Calendar,
  Heart,
  MessageCircle,
  PenLine,
  Repeat2,
  Search
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useState
} from "react";
import { TOAST_TIMEOUT } from "../auth/login/page";
import { PostList, PostsCarousel } from "../components/PostsCarousel";
import { ButtonCarousel, Follow, Toast } from "../components/Ui";
import { ErrorBoundary } from "../custom-error";
import {
  queryPosts,
  queryPostsLikedByMe,
  queryPostsRepliedByMe,
  queryPostsRepostedByMe,
  queryProfile
} from "../hooks-server";
import { createConversation } from "../lib/actions/conversation.";
import { socket } from "../lib/socket-io-client";
import { useFollowMutation } from "../query-mutations/follow-mutation";
import { AuthContext, queryKeys } from "../utils/helper";
import { AuthorProps } from "../utils/type";
import { FollowMutationProps } from "./CommentDetailsContent";
import { ServerActionContext } from "./RootContent";
import { ProfileSkeleton } from "./Skeleton";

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

function ProfileHeader({
  data,
  router
}: {
  data: AuthorProps;
  router: AppRouterInstance;
}) {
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
        <div>{data?.name}</div>
        <div className="text-faint">{data?._count?.posts} posts</div>
      </div>
      <div className="pr-2">
        <Search onClick={handleClick} />
      </div>
    </div>
  );
}

function ProfileAndCoverImg({
  data,
  isUserMe,
  router
}: {
  data: AuthorProps;
  isUserMe: boolean;
  router: ReturnType<typeof useRouter>;
}) {
  function navigateToEditProfile() {
    router.push("/edit-profile");
  }

  return (
    <div className="relative h-25 ">
      <Image
        src={data.coverImgUrl!}
        alt="Profile cover image"
        className="h-full w-full object-cover"
        width={100}
        height={100}
      />

      <div className="absolute inset-0 bg-black/20"></div>

      <div className="absolute bottom-0 translate-y-[80%] left-3 h-[130px] w-[130px] rounded-full bg-white">
        <Image
          src={data.profileImgUrl!}
          alt="Profile image"
          className="h-full w-full object-cover rounded-full"
          width={100}
          height={100}
        />
      </div>

      {isUserMe && (
        <button
          onClick={navigateToEditProfile}
          className="absolute border-faint border bottom-12.5 right-4 py-1 px-3 font-bold rounded-3xl text-sm text-black bg-white"
        >
          Edit Profile
        </button>
      )}
    </div>
  );
}

function FollowButton({
  isUserMe,
  data,
  handleMutation
}: {
  isUserMe: boolean;
  data: AuthorProps;
  handleMutation: FollowMutationProps;
}) {
  const followed = data.followers.length > 0;

  return (
    <>
      {!isUserMe && (
        <button
          onClick={() =>
            handleMutation.mutate({
              followed,
              followerId: data.id
            })
          }
          className={`${followed ? "bg-black text-white" : "bg-white text-black"} flex-1 px-4 py-2 font-bold rounded-3xl border border-black-trans`}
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
  handleMutation: FollowMutationProps;
  router: AppRouterInstance;
}) {
  const [conversationState, conversationAction, _conversationPending] =
    useActionState(createConversation, null);

  function handleNavigateToConversation() {
    const conversationParticipants = data?.conversationParticipants;

    if (conversationParticipants?.length > 0) {
      router.push(`/chats/${conversationParticipants[0].conversationId}`);
    } else {
      startTransition(() => conversationAction(data.id));
    }
  }

  useEffect(() => {
    if (conversationState?.success) {
      conversationState.success = false;

      const conversationId = conversationState.conversation?.id;

      router.push(`/chats/${conversationId}`);
    }
  }, [conversationState?.success]);

  return (
    <>
      {!isUserMe && (
        <div className="flex items-center gap-x-2 max-w-85 flex-wrap">
          <button
            onClick={handleNavigateToConversation}
            className="flex-1 bg-white text-black px-4 py-2 font-bold rounded-3xl border-1 border-black-trans"
          >
            Message
          </button>
          <FollowButton
            isUserMe={isUserMe}
            data={data}
            handleMutation={handleMutation}
          />
        </div>
      )}
    </>
  );
}

function ProfileDetailData({
  data,
  isUserMe
}: {
  data: AuthorProps;
  isUserMe: boolean;
}) {
  if (!data?.followings) return;

  const followsYou = data?.followings?.length > 0;

  return (
    <div className="pt-31.25 p-3 flex flex-col gap-y-3">
      <div>
        <h2 className="font-bold text-2xl">{data?.name}</h2>
        <div className="flex items-center gap-x-2">
          <div className="text-faint">{data?.username}</div>
          {!isUserMe && followsYou && (
            <div className="text-sm bg-black-trans text-black px-2 rounded-2xl">
              Follows you
            </div>
          )}
        </div>
      </div>

      <div>{data?.bio}</div>
      <div className="text-faint flex gap-x-1 items-center">
        <Calendar size={16} /> Joined {format(data?.createdAt, "MMMM yyyy")}
      </div>
      <div className="flex gap-x-6">
        <Follow count={data?._count?.followings} text="Following" />
        <Follow count={data?._count?.followers} text="Followers" />
      </div>
    </div>
  );
}

function UserNameDoNotExist() {
  return (
    <div>
      <div className="pt-2 grid grid-cols-[max-content_1fr_max-content] items-center flex-1">
        <Link href="/" className="pl-4 pr-8">
          {" "}
          <ArrowLeft />
        </Link>
        <div>
          <div className="text-black font-bold">User does not exist</div>
        </div>
      </div>

      <div className="flex justify-center flex-col items-center gap-y-4 pt-40">
        <h1 className="text-black font-bold text-2xl text-center">
          Hmm... this user doesn't exist. Try searching for something else.
        </h1>
        <Link href="/" className="text-black font-bold p-2 bg-pri rounded-2xl">
          Home
        </Link>
      </div>
    </div>
  );
}

export function ProfilePageContent({ username }: { username: string }) {
  const authContextObj = useContext(AuthContext);

  const user = authContextObj?.user;

  const serverActionContext = useContext(ServerActionContext);

  if (!serverActionContext) return;

  const { editProfileActionState, showEditToast, setShowEditToast } =
    serverActionContext;

  const [editProfileState, _, editProfilePending] = editProfileActionState;

  const queryClient = useQueryClient();

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [activeTab, setActiveTab] = useState(0);

  const router = useRouter();

  const notificationId = useSearchParams().get("notificationId") || "";
  const postId = useSearchParams().get("postId") || "";

  const { isLoading, data } = queryProfile(username, {
    notificationId,
    postId
  });

  const followMutation = useFollowMutation({
    notificationId,
    username,
    postId
  });

  useEffect(() => {
    if (followMutation.isSuccess) {
      socket.emit("unseen-notification-count", {
        profileId: data?.id,
        action: "increment"
      });

      followMutation.reset();
    }
  }, [followMutation.isSuccess]);

  useEffect(() => {
    if (editProfileState?.success) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile(username)
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPosts
      });
    }
  }, [showEditToast]);

  useEffect(() => {
    if (!emblaApi) return;

    emblaApi?.scrollTo(activeTab, true);

    const onSelect = () => {
      setActiveTab(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const showToast = !editProfilePending && showEditToast;

  useEffect(() => {
    if (!showToast) return;

    const timeout = setTimeout(() => {
      setShowEditToast("");
    }, TOAST_TIMEOUT);

    return () => {
      clearTimeout(timeout);
    };
  }, [showEditToast, editProfilePending]);

  const isUserMe = username === user?.username;

  useEffect(() => {
    queryKeys.currentProfile = [username];
  }, [username]);

  if (isLoading) return <ProfileSkeleton />;

  if (!data) return <UserNameDoNotExist />;

  return (
    <>
      <AnimatePresence>
        {editProfilePending ? (
          <Toast
            id="edit-profile-pending"
            message="Editing Profile..."
            color="neutral"
          />
        ) : (
          ""
        )}
        {showToast && (
          <Toast
            id="edit-profile"
            message={
              editProfileState?.success
                ? "Successfully edited profile"
                : "Failed editing profile"
            }
            color={editProfileState?.success ? "neutral" : "error"}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        <motion.div
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="flex flex-col gap-y-3 max-w-tablet m-auto"
        >
          <ErrorBoundary title="An Error Occurred on Profile Page">
            <>
              <ProfileHeader data={data} router={router} />
              <div>
                <ProfileAndCoverImg
                  data={data}
                  isUserMe={isUserMe}
                  router={router}
                />

                <ProfileDetailData data={data} isUserMe={isUserMe} />

                <MessageAndFollow
                  data={data}
                  isUserMe={isUserMe}
                  handleMutation={followMutation}
                  router={router}
                />
              </div>
            </>
          </ErrorBoundary>
          <div className="flex gap-x-8 overflow-x-auto scrollbar-hide">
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
          </div>{" "}
          <PostsCarousel emblaRef={emblaRef}>
            <div className="embla__slide" key={"my-posts"}>
              {activeTab === 0 && (
                <ErrorBoundary title="Failed to load your posts">
                  <PostList
                    category={{
                      query: queryPosts,
                      queryKey: [...queryKeys.myPosts, data?.id]
                    }}
                    profileId={data?.id}
                  />
                </ErrorBoundary>
              )}
            </div>

            <div className="embla__slide" key={"post-replied-by-me"}>
              {activeTab === 1 && (
                <ErrorBoundary title="Failed to load posts you replied to">
                  <PostList
                    category={{
                      query: queryPostsRepliedByMe,
                      queryKey: [...queryKeys.repliedByMe, data?.id]
                    }}
                    profileId={data.id}
                  />
                </ErrorBoundary>
              )}
            </div>

            <div className="embla__slide" key={"post-reposted-by-me"}>
              {activeTab === 2 && (
                <ErrorBoundary title="Failed to load posts you reposted">
                  <PostList
                    category={{
                      query: queryPostsRepostedByMe,
                      queryKey: [...queryKeys.repostedByMe, data?.id]
                    }}
                    profileId={data?.id}
                  />
                </ErrorBoundary>
              )}
            </div>

            <div className="embla__slide" key={"post-liked-by-me"}>
              {activeTab === 3 && (
                <ErrorBoundary title="Failed to load posts you liked">
                  <PostList
                    category={{
                      query: queryPostsLikedByMe,
                      queryKey: [...queryKeys.postsLikedByMe, data?.id]
                    }}
                    profileId={data?.id}
                  />
                </ErrorBoundary>
              )}
            </div>
          </PostsCarousel>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

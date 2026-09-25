"use client";

import { Heart, User } from "lucide-react";
import { NotificationProps } from "../utils/type";
import Link from "next/link";
import { Period } from "../components/Ui";
import { useRouter } from "next/navigation";

interface PostProps {
  caption: string;
  mediaUrl: string;
}

interface CommentProps {
  content: string;
}

interface UserProps {
  name?: string;
  username?: string;
  profileImgUrl?: string;
}

type props = NotificationProps & {
  createdAt: string;
  post?: PostProps;
  comment?: CommentProps;
  from?: UserProps;
  to?: UserProps;
};

interface CommentNotificationProps {
  comment: CommentProps | undefined;
  from: UserProps | undefined;
  to: UserProps | undefined;
}

const MAX_TEXT_LEN = 100;

function trim(text: string) {
  let trimText = text.slice(0, MAX_TEXT_LEN);

  if (text.length > MAX_TEXT_LEN) trimText += "...";
  return trimText;
}

interface PostLikeNotificationProps {
  post: PostProps | undefined;
}

function NotificationCardDetails({ children }) {
  return <div className="flex flex-1 flex-col gap-y-2">{children}</div>;
}

function FollowedNotification() {
  return (
    <NotificationCard href={""}>
      <div>
        <User className="fill-pri stroke-none" />
      </div>

      <NotificationCardDetails>
        <div className="flex gap-x-1">
          <div className="font-bold">John </div>
          <div className="font-normal">Followed you</div>
          <Period />
          <div className="text-faint">13h</div>
        </div>
      </NotificationCardDetails>
    </NotificationCard>
  );
}

function PostLikeNotification({ post }: PostLikeNotificationProps) {
  return (
    <NotificationCard href={""}>
      <div>
        <Heart className="fill-red-500 stroke-none" />
      </div>

      <NotificationCardDetails>
        <div className="flex justify-between">
          <div className="flex flex-col">
            <div className="flex gap-x-1">
              <div className="font-bold flex">Fred Hall</div>
              <div className="font-normal"> liked your post</div>
              <Period />
              <div className="text-faint">13h</div>
            </div>

            <div className="text-faint">{trim(`${post.caption}`)}</div>
          </div>

          <div>
            {post.mediaUrl && (
              <img
                src={post.mediaUrl}
                alt=""
                className="w-[180px] h-[50px] rounded-2xl"
              />
            )}
          </div>
        </div>
      </NotificationCardDetails>
    </NotificationCard>
  );
}

function CommentLikeNotification({ comment }) {
  return (
    <NotificationCard href={""}>
      <div>
        <Heart className="fill-red-500 stroke-none" />
      </div>

      <NotificationCardDetails>
        <div>
          <div className="flex gap-x-1">
            <div className="font-bold">John</div>
            <div className="font-normal"> liked your reply</div>
            <Period />
            <div className="text-faint">13h</div>
          </div>

          <div className="text-faint">{trim(`${comment?.content}`)}</div>
        </div>
      </NotificationCardDetails>
    </NotificationCard>
  );
}

function PostImg({ imgUrl }: { imgUrl: string }) {
  return <img className="h-7 w-7 rounded-full" src={imgUrl} alt="" />;
}

export function CommentNotification({
  comment,
  from,
  to
}: CommentNotificationProps) {
  return (
    <NotificationCard href={`/posts/${comment.postId}/comments/${comment.id}`}>
      <div>
        <PostImg imgUrl="/hero_page_image.jpg" />
      </div>

      <NotificationCardDetails>
        <div className="flex flex-col gap-y-2">
          <div>
            <span className="font-bold flex gap-x-2">
              {from?.name}{" "}
              <span className="font-normal text-faint flex gap-x-2">
                @{from?.username} <Period /> 3d
              </span>
            </span>
            <div className="text-faint">
              Replying to{" "}
              {to?.username && (
                <Link
                  onClick={(e) => e.stopPropagation()}
                  href={`/${to.username}`}
                  className="text-pri"
                >
                  {to.username}
                </Link>
              )}
            </div>
          </div>

          <div className="text-faint">{trim(`${comment?.content}`)}</div>
        </div>
      </NotificationCardDetails>
    </NotificationCard>
  );
}

export function NotificationCard({ children, href }) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(href)}
      className="flex gap-x-2 p-4 border-white-trans border"
    >
      {children}
    </div>
  );
}

function NotificationCardManager({ notification }: { notification: props }) {
  const { type, post, comment, from, to } = notification;

  return (
    <>
      {type === "FOLLOW" ? (
        <FollowedNotification />
      ) : type === "COMMENT" ? (
        <CommentNotification comment={comment} from={from} to={to} />
      ) : type === "POST_LIKE" ? (
        <PostLikeNotification post={post} />
      ) : type === "COMMENT_LIKE" ? (
        <CommentLikeNotification comment={comment} />
      ) : (
        ""
      )}
    </>
  );
}

export function NotificationContent({ notifications }) {
  return (
    <div className="mt-20">
      {notifications.map((notification, index) => (
        <NotificationCardManager notification={notification} key={index} />
      ))}
    </div>
  );
}

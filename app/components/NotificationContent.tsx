"use client";

import { Heart, User } from "lucide-react";
import { NotificationProps, Post } from "../utils/type";
import Link from "next/link";
import { Period } from "../components/Ui";
import { useRouter } from "next/navigation";
import { queryNotifications } from "../hooks-server";
import { queryKeys, TimeAgoFormatter, trim } from "../utils/helper";
import { useQueryClient } from "@tanstack/react-query";
import TimeAgo from "react-timeago";
import { NotificationListSkeleton } from "./Skeleton";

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
  id: string;
  createdAt: string;
  post?: Post;
  comment?: CommentProps;
  from?: UserProps;
  to?: UserProps;
};

interface CommentNotificationProps {
  comment: CommentProps | undefined;
  from: UserProps | undefined;
  to: UserProps | undefined;
}

interface PostLikeNotificationProps {
  post: Post;
  notificationId: string;
}

function NotificationCardDetails({ children }) {
  return <div className="flex flex-1 flex-col gap-y-2">{children}</div>;
}

function FollowedNotification({ from, id, createdAt }) {
  return (
    <NotificationCardLink href={`/${from.username}?notificationId=${id}`}>
      <div>
        <User className="fill-pri stroke-none" />
      </div>

      <NotificationCardDetails>
        <div className="">
          <span className="font-bold">{from.name} </span>
          <span className="font-normal">Followed you</span> <Period />{" "}
          <span className="text-faint">
            {" "}
            <TimeAgo date={createdAt} formatter={TimeAgoFormatter} />
          </span>
        </div>
      </NotificationCardDetails>
    </NotificationCardLink>
  );
}

function PostLikeNotification({
  post,
  notificationId,
  createdAt
}: PostLikeNotificationProps) {
  return (
    <NotificationCardLink
      href={`posts/${post.id}?notificationId=${notificationId}`}
    >
      <div>
        <Heart className="fill-red-500 stroke-none" />
      </div>

      <NotificationCardDetails>
        <div className="flex justify-between">
          <div className="flex flex-col">
            <div className="">
              <span className="font-bold">Fred Hall</span>
              <span className="font-normal"> liked your post</span> <Period />
              <span className="text-faint">
                {" "}
                <TimeAgo date={createdAt} formatter={TimeAgoFormatter} />
              </span>
            </div>

            <div className="text-faint">{trim(`${post.caption}`, 100)}</div>
          </div>

          <div>
            {post.mediaUrl && (
              <img
                src={post.mediaUrl}
                alt=""
                className="max-w-[100px] h-[50px] rounded-2xl"
              />
            )}
          </div>
        </div>
      </NotificationCardDetails>
    </NotificationCardLink>
  );
}

function CommentLikeNotification({ comment, id, createdAt }) {
  return (
    <NotificationCardLink
      href={`/posts/${comment.postId}/comments/${comment.id}?notificationId=${id}`}
    >
      <div>
        <Heart className="fill-red-500 stroke-none" />
      </div>

      <NotificationCardDetails>
        <div>
          <div className="">
            <span className="font-bold">John</span>
            <span className="font-normal"> liked your reply</span>
            <Period />
            <span className="text-faint">
              {" "}
              <TimeAgo date={createdAt} formatter={TimeAgoFormatter} />
            </span>
          </div>

          <div className="text-faint">{trim(`${comment?.content}`, 100)}</div>
        </div>
      </NotificationCardDetails>
    </NotificationCardLink>
  );
}

function PostImg({ imgUrl }: { imgUrl: string }) {
  return <img className="h-7 w-7 rounded-full" src={imgUrl} alt="" />;
}

export function CommentNotification({
  id,
  comment,
  from,
  to,
  createdAt
}: CommentNotificationProps) {
  return (
    <NotificationCardLink
      href={`/posts/${comment.postId}/comments/${comment.id}?notificationId=${id}`}
    >
      <Link
        onClick={(e) => e.stopPropagation()}
        href={`/${from?.username}?notificationId=${id}`}
      >
        <PostImg imgUrl={from?.profileImgUrl || ""} />
      </Link>

      <NotificationCardDetails>
        <div className="flex flex-col gap-y-2">
          <div>
            <div>
              <span className="font-bold">{from?.name} </span>
              <span className="font-normal text-faint">
                {from?.username} <Period />{" "}
                <TimeAgo date={createdAt} formatter={TimeAgoFormatter} />
              </span>
            </div>

            <div className="text-faint">
              Replying to{" "}
              {to?.username && (
                <Link
                  onClick={(e) => e.stopPropagation()}
                  href={`/${to.username}?notificationId=${id}`}
                  className="text-pri"
                >
                  {to.username}
                </Link>
              )}
            </div>
          </div>

          <div className="text-faint">{trim(`${comment?.content}`, 100)}</div>
        </div>
      </NotificationCardDetails>
    </NotificationCardLink>
  );
}

export function NotificationCardLink({ children, href }) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(href)}
      className="flex gap-x-2 p-4 border-white-trans border cursor-pointer"
    >
      {children}
    </div>
  );
}

function NotificationCardManager({ notification }: { notification: props }) {
  const { id, type, post, comment, from, to, createdAt } = notification;

  return (
    <>
      {type === "FOLLOW" ? (
        <FollowedNotification from={from} id={id} createdAt={createdAt} />
      ) : type === "COMMENT" ? (
        <CommentNotification
          comment={comment}
          from={from}
          to={to}
          id={id}
          createdAt={createdAt}
        />
      ) : type === "POST_LIKE" ? (
        <PostLikeNotification
          post={post}
          notificationId={id}
          createdAt={createdAt}
        />
      ) : type === "COMMENT_LIKE" ? (
        <CommentLikeNotification
          comment={comment}
          id={id}
          createdAt={createdAt}
        />
      ) : (
        ""
      )}
    </>
  );
}

export function NotificationContent() {
  const { data } = queryNotifications();

  if (!data) return <NotificationListSkeleton />;

  return (
    <div className="mt-20 flex-1  max-w-tablet m-auto">
      {data.map((notification, index) => (
        <NotificationCardManager notification={notification} key={index} />
      ))}
    </div>
  );
}

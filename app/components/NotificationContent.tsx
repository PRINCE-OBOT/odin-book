"use client";

import { Heart, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TimeAgo from "react-timeago";
import { JSX } from "react/jsx-runtime";
import { Period } from "../components/Ui";
import { queryNotifications } from "../hooks-server";
import { TimeAgoFormatter, trim } from "../utils/helper";
import {
  Comment,
  NotificationAuthorProps,
  NotificationPost,
  NotificationProps
} from "../utils/type";
import { NotificationListSkeleton } from "./Skeleton";

function NotificationCardDetails({ children }: { children: JSX.Element }) {
  return <div className="flex flex-1 flex-col gap-y-2">{children}</div>;
}

function FollowedNotification({
  from,
  id,
  createdAt
}: {
  from: NotificationAuthorProps;
  id: string;
  createdAt: Date;
}) {
  return (
    <NotificationCardLink href={`/${from.username}?notificationId=${id}`}>
      <>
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
      </>
    </NotificationCardLink>
  );
}

function PostLikeNotification({
  from,
  post,
  notificationId,
  createdAt
}: {
  from: NotificationAuthorProps;
  post: NotificationPost;
  notificationId: string;
  createdAt: Date;
}) {
  return (
    <NotificationCardLink
      href={`posts/${post.id}?notificationId=${notificationId}`}
    >
      <>
        <div>
          <Heart className="fill-red-500 stroke-none" />
        </div>

        <NotificationCardDetails>
          <div className="flex justify-between">
            <div className="flex flex-col">
              <div className="">
                <span className="font-bold">{from?.name}</span>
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
                  className="max-w-25 h-12.5 rounded-2xl"
                />
              )}
            </div>
          </div>
        </NotificationCardDetails>
      </>
    </NotificationCardLink>
  );
}

function CommentLikeNotification({
  from,
  comment,
  id,
  createdAt
}: {
  from: NotificationAuthorProps;
  comment: Comment;
  id: string;
  createdAt: Date;
}) {
  return (
    <NotificationCardLink
      href={`/posts/${comment.postId}/comments/${comment.id}?notificationId=${id}`}
    >
      <>
        <div>
          <Heart className="fill-red-500 stroke-none" />
        </div>

        <NotificationCardDetails>
          <div>
            <div className="">
              <span className="font-bold">{from?.name}</span>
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
      </>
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
}: {
  id: string;
  comment: Comment;
  from: NotificationAuthorProps;
  to: NotificationAuthorProps;
  createdAt: Date;
}) {
  return (
    <NotificationCardLink
      href={`/posts/${comment?.postId}/comments/${comment.id}?notificationId=${id}`}
    >
      <>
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
      </>
    </NotificationCardLink>
  );
}

export function NotificationCardLink({
  children,
  href
}: {
  children: JSX.Element;
  href: string;
}) {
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

function NotificationCardManager({
  notification
}: {
  notification: NotificationProps;
}) {
  const { id, type, post, comment, from, to, createdAt } = notification;

  return (
    <>
      {type === "FOLLOW" ? (
        <FollowedNotification from={from} id={id} createdAt={createdAt} />
      ) : type === "COMMENT" && comment ? (
        <CommentNotification
          comment={comment}
          from={from}
          to={to}
          id={id}
          createdAt={createdAt}
        />
      ) : type === "POST_LIKE" && post ? (
        <PostLikeNotification
          from={from}
          post={post}
          notificationId={id}
          createdAt={createdAt}
        />
      ) : type === "COMMENT_LIKE" && comment ? (
        <CommentLikeNotification
          from={from}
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

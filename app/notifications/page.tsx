import { Heart, User } from "lucide-react";
import { NotificationProps } from "../utils/type";
import Link from "next/link";
import { Period } from "../components/Ui";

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

const notifications: props[] = [
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "POST_LIKE",
    createdAt: "15h",
    post: {
      mediaUrl: "/shoe_belt_trouser.jpg",
      caption:
        "As a network administrator tasked with this evaluation, it becomes essential to assess the vulnerabilities associated with cloud environments, investigate best practices for securing data in the cloud, and design a comprehensive security plan tailored to the organization’s needs NIST"
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "COMMENT",
    createdAt: "15h",
    comment: {
      content: "Strong Authentication and Access Control "
    },
    from: {
      name: "Usman Ali",
      username: "john_bull",
      profileImgUrl: "/shoe_belt_trouser.jpg"
    },
    to: {
      username: "david_mark"
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "POST_LIKE",
    createdAt: "15h",
    post: {
      mediaUrl: "/hero_page_image.jpg",
      caption:
        "The rapid growth of cloud computing has transformed the way organizations store, manage, and secure their data. Cloud storage offers companies numerous benefits, including scalability, cost efficiency, and flexibility, making it an attractive alternative to traditional on-premises systems."
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "POST_LIKE",
    createdAt: "15h",
    post: {
      mediaUrl: "/hero_page_image.jpg",
      caption:
        "The rapid growth of cloud computing has transformed the way organizations store, manage, and secure their data. Cloud storage offers companies numerous benefits, including scalability, cost efficiency, and flexibility, making it an attractive alternative to traditional on-premises systems."
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "POST_LIKE",
    createdAt: "15h",
    post: {
      mediaUrl: "/hero_page_image.jpg",
      caption:
        "The rapid growth of cloud computing has transformed the way organizations store, manage, and secure their data. Cloud storage offers companies numerous benefits, including scalability, cost efficiency, and flexibility, making it an attractive alternative to traditional on-premises systems."
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "FOLLOW",
    createdAt: "15h"
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "COMMENT_LIKE",
    createdAt: "15h",
    comment: {
      content: "Unauthorized access to sensitive information"
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "COMMENT",
    createdAt: "15h",
    comment: {
      content: "Strong Authentication and Access Control "
    },
    from: {
      name: "John Bull",
      username: "john_bull",
      profileImgUrl: "/shoe_belt_trouser.jpg"
    },
    to: {
      username: "chris_maggie"
    }
  }
];

const MAX_TEXT_LEN = 100;

function trim(text: string) {
  let trimText = text.slice(0, MAX_TEXT_LEN);

  if (text.length > MAX_TEXT_LEN) trimText += "...";
  return trimText;
}

function NotificationImg({ imgUrl }: { imgUrl: string }) {
  return <img className="h-7 w-7 rounded-full" src={imgUrl} alt="" />;
}

interface PostLikeNotificationTypeProps {
  post: PostProps | undefined;
}

function PostLikeNotificationType({ post }: PostLikeNotificationTypeProps) {
  return (
    <>
      {post && (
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
      )}
    </>
  );
}

function CommentLikeNotificationType({
  comment
}: {
  comment: CommentProps | undefined;
}) {
  return (
    <div>
      <div className="flex gap-x-1">
        <div className="font-bold">John</div>
        <div className="font-normal"> liked your reply</div>
        <Period />
        <div className="text-faint">13h</div>
      </div>

      <div className="text-faint">{trim(`${comment?.content}`)}</div>
    </div>
  );
}

interface CommentNotificationTypeProps {
  comment: CommentProps | undefined;
  from: UserProps | undefined;
  to: UserProps | undefined;
}

function CommentNotificationType({
  comment,
  from,
  to
}: CommentNotificationTypeProps) {
  return (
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
            <Link href={`/${to.username}`} className="text-pri">
              {to.username}
            </Link>
          )}
        </div>
      </div>

      <div className="text-faint">{trim(`${comment?.content}`)}</div>
    </div>
  );
}

function FollowNotificationType() {
  return (
    <div className="flex gap-x-1">
      <div className="font-bold">John </div>
      <div className="font-normal">Followed you</div>
      <Period />
      <div className="text-faint">13h</div>
    </div>
  );
}

function Notification({ notification }: { notification: props }) {
  const { type, post, comment, from, to } = notification;

  return (
    <div className="flex gap-x-2 p-4 border-white-trans border">
      <div>
        {type === "FOLLOW" ? (
          <User className="fill-pri stroke-none" />
        ) : type === "COMMENT" ? (
          <NotificationImg imgUrl="/hero_page_image.jpg" />
        ) : (
          <Heart className="fill-red-500 stroke-none" />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-y-2">
        {type !== "COMMENT" && (
          <NotificationImg imgUrl="/hero_page_image.jpg" />
        )}

        {type === "POST_LIKE" ? (
          <PostLikeNotificationType post={post} />
        ) : type === "COMMENT_LIKE" ? (
          <CommentLikeNotificationType comment={comment} />
        ) : type === "COMMENT" ? (
          <CommentNotificationType from={from} to={to} comment={comment} />
        ) : type === "FOLLOW" ? (
          <FollowNotificationType />
        ) : (
          ""
        )}
      </div>
    </div>
  );
}

export default function NotificationPage() {
  return (
    <div className="mt-20">
      {notifications.map((notification, index) => (
        <Notification notification={notification} key={index} />
      ))}
    </div>
  );
}

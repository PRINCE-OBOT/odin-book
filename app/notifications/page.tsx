import { Heart, User } from "lucide-react";
import { NotificationProps } from "../utils/type";

type props = NotificationProps & {
  createdAt: string;
  post: {
    caption: string;
    mediaUrl: string;
  };
};

const notifications: props[] = [
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "POST_LIKE",
    table: "POST",
    rowId: "",
    createdAt: "15h",
    post: {
      mediaUrl: "/shoe_belt_trouser.jpg",
      caption: "The way of the superior man"
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "FOLLOW",
    table: "USER",
    rowId: "",
    createdAt: "15h",
    post: {
      mediaUrl: "/shoe_belt_trouser.jpg",
      caption: "The way of the superior man"
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "COMMENT_LIKE",
    table: "COMMENT",
    rowId: "",
    createdAt: "15h",
    post: {
      mediaUrl: "/shoe_belt_trouser.jpg",
      caption: "The way of the superior man"
    }
  },
  {
    from_id: "user-1d",
    to_id: "user-id-two",
    type: "FOLLOW",
    table: "USER",
    rowId: "",
    createdAt: "15h",
    post: {
      mediaUrl: "/shoe_belt_trouser.jpg",
      caption: "The way of the superior man"
    }
  }
];

const MAX_CAPTION_LEN = 100;

function trimPostCaption(caption: string) {
  return `${caption.slice(0, MAX_CAPTION_LEN)}${caption.length > MAX_CAPTION_LEN && "..."}`;
}

function NotificationImg({ imgUrl }: { imgUrl: string }) {
  return <img className="h-7 w-7 rounded-full" src={imgUrl} alt="" />;
}

function Notification({ notification }: { notification: props }) {
  const { type } = notification;

  return (
    <div className="flex gap-x-2 p-4 border-white-trans border">
      <div>
        {type === "FOLLOW" ? (
          <User className="fill-pri stroke-none" />
        ) : (
          <Heart className="fill-red-500 stroke-none" />
        )}
      </div>

      <div className="flex flex-col gap-y-2">
        <NotificationImg imgUrl="/hero_page_image.jpg" />

        <div>
          {type === "POST_LIKE" ? (
            <div>
              <span className="font-bold">
                John <span className="font-normal"> liked your post</span>
              </span>
              <div className="text-faint">
                {trimPostCaption(notification.post.caption)}
              </div>
            </div>
          ) : type === "COMMENT_LIKE" ? (
            <div>
              <span className="font-bold">
                John <span className="font-normal"> liked your comment</span>
              </span>
            </div>
          ) : type === "FOLLOW" ? (
            <div>
              <span className="font-bold">
                John <span className="font-normal">Followed you</span>
              </span>
            </div>
          ) : (
            ""
          )}
        </div>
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

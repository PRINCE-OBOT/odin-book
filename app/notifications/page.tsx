import { NotificationContent } from "../components/NotificationContent";
import { NotificationProps } from "../utils/type";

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

export default function NotificationPage() {
  return <NotificationContent notifications={notifications} />;
}

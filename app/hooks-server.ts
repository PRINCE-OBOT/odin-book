import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentPage, queryKeys } from "@/app/utils/helper";

import {
  getFollowingPosts,
  getForYouPosts,
  getPost,
  getPosts,
  getPostsLikedByMe,
  getPostsRepliedByMe,
  getPostsRepostedByMe
} from "./lib/actions/post";
import { authorObj, obj, obj2 } from "./(app)/page";
import { AuthorProps, Comment, NotificationProps, Post } from "./utils/type";
import { getNotifications } from "./lib/actions/notification";
import { notifications } from "./(app)/notifications/page";
import { useSearchParams } from "next/navigation";
import { getProfile } from "./lib/actions/profile";
import { getConversation, getConversations } from "./lib/actions/conversation.";
import { getMessage, getMessages } from "./lib/actions/message";
import { getBookmarks } from "./lib/actions/bookmark";
import { bookmarks } from "./query-mutations/bookmark-mutation";
import {
  getUnseenNotificationCount,
  resetUnseenNotificationCount
} from "./lib/actions/unseenNotificationCount";
import { getComments } from "./lib/actions/comment";

/* 
Rules:
1.  Only change `queryKeys.previousPosts` to `[...queryKey.currentPost] amongst the post(s) server custom hook
    e.g the above assignment should not be carried out inside queryPost, but in queryForYouPosts
*/

export function queryForYouPosts() {
  return useQuery({
    queryKey: queryKeys.forYou,

    queryFn: async () => {
      const response = await getForYouPosts(null);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      queryKeys.currentPosts = [...queryKeys.forYou];

      return response.posts;
      // return new Promise((res, rej) => {
      //   setTimeout(() => {

      //     res([obj, obj2]);
      //   }, 100);
      // });
    },

    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryFollowingPosts() {
  return useQuery({
    queryKey: queryKeys.following,

    queryFn: async () => {
      const response = await getFollowingPosts(null);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      queryKeys.currentPosts = [...queryKeys.following];
      return response.posts;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryPosts() {
  return useQuery({
    queryKey: queryKeys.myPosts,

    queryFn: async () => {
      const response = await getPosts(null);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      queryKeys.currentPosts = [...queryKeys.myPosts];
      return response.posts;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryComments(postId: string) {
  return useQuery({
    queryKey: queryKeys.comments(postId),

    queryFn: async () => {
      const response = await getComments(null, postId);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.comments;
    }
  });
}

export function queryPostsLikedByMe({ profileId }: { profileId: string }) {
  return useQuery({
    queryKey: queryKeys.postsLikedByMe,

    queryFn: async () => {
      const response = await getPostsLikedByMe(null, profileId);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      queryKeys.currentPosts = [...queryKeys.postsLikedByMe];
      return response.posts;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryPostsRepostedByMe({ profileId }: { profileId: string }) {
  return useQuery({
    queryKey: queryKeys.repostedByMe,

    queryFn: async () => {
      const response = await getPostsRepostedByMe(null, profileId);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      queryKeys.currentPosts = [...queryKeys.repostedByMe];
      return response.posts;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryPostsRepliedByMe({ profileId }: { profileId: string }) {
  return useQuery({
    queryKey: queryKeys.repliedByMe,

    queryFn: async () => {
      const response = await getPostsRepliedByMe(null, profileId);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      queryKeys.currentPosts = [...queryKeys.repliedByMe];
      return response.posts;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryBookmarks() {
  return useQuery({
    queryKey: queryKeys.bookmarks,

    queryFn: async () => {
      // const response = await getBookmarks(null);
      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // return response.bookmarks;

      return new Promise((res, rej) => {
        setTimeout(() => {
          res(bookmarks);
        }, 1000);
      });
    },
    placeholderData: () => {}
  });
}

export function queryProfile(username: string, { notificationId, postId }) {
  const queryClient = useQueryClient();

  return useQuery<AuthorProps, Error>({
    queryKey: queryKeys.profile(username),

    queryFn: async () => {
      const response = await getProfile(null, username);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }
      queryKeys.currentProfile = [username];

      return response.user;
    },

    placeholderData: () => {
      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        if (!notifications) return;

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        const profile =
          notification?.from?.username === username
            ? notification.from
            : notification.to;

        return profile;
      }

      if (postId) {
        const posts = queryClient.getQueryData<Post[]>(queryKeys.previousPosts);

        const profile = posts?.find((post) => post.id === postId)?.author;

        return profile;
      }
    }
  });
}

export function queryPost(postId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Post>({
    queryKey: [postId],

    queryFn: async () => {
      const response = await getPost(null, postId);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }
      queryKeys.currentPost = [postId];

      return response.post;
    },

    placeholderData: () => {
      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        return notification?.post;
      }

      const posts = queryClient.getQueryData<Post[]>(queryKeys.currentPosts);

      return posts?.find((post) => post.id === postId);
    }
  });
}

const comment = {
  id: "cmuqlaxab0001fwvnrjfxw8pa",
  content: "Test comment",
  authorId: "user-id",
  postId: "cmuqlaxa20000fwvn3qriox6n",
  createdAt: new Date("2026-10-02T06:36:22.403Z"),
  _count: { likes: 0 },
  likes: [],
  post: {
    caption: "Test caption",
    mediaType: null,
    mediaUrl: "/hero_page_image.jpg",
    _count: { comments: 1, likes: 0, reposts: 0, bookmarks: 0 },
    comments: [{}],
    likes: [],
    reposts: [],
    bookmarks: [],
    author: {
      name: "John",
      bio: null,
      username: "john123",
      coverImgUrl: null,
      createdAt: new Date("2026-10-02T06:36:22.337Z"),
      profileImgUrl: null,
      _count: [{}],
      followers: []
    }
  }
};

export function queryComment(commentId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Comment, Error>({
    queryKey: queryKeys.commentDetails(commentId),

    queryFn: async () => {
      // return domy comment;
      return new Promise((res, rej) => {
        setTimeout(() => {
          queryKeys.currentComment = [commentId];
          res(comment);
        }, 3000);
      });
    },

    placeholderData: () => {
      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        return notification?.comment;
      }
      const post = queryClient.getQueryData<Post>(queryKeys.currentPost);

      if (!post) return;
      return post.comments.find((comment) => comment.id === commentId);
    }
  });
}

export function queryNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications,

    queryFn: async () => {
      const response = await getNotifications(null);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.notifications;
    }
  });
}

export function queryUnseenNotificationCount() {
  return useQuery({
    queryKey: queryKeys.unseenNotificationCount,

    queryFn: async () => {
      const response = await getUnseenNotificationCount();

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }
      return response.unseenNotificationCount;
    }
  });
}

const chats = [
  {
    userId: "user-id",
    conversationId: "cmuuagmk40000bqvnjga5uw0r",
    conversation: {
      id: "cmuuaj7ey0000rjvn6amm79i7",
      createdAt: new Date("2026-10-04T20:45:57.706Z"),
      participants: [
        {
          userId: "user-id-three",
          conversationId: "cmuuasdfn0001imvnwb9wf6rh",
          user: [authorObj]
        }
      ],
      messages: [
        {
          id: "cmuuaumyy0002s4vng96jebyf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmuuaumyy0002s4vng96ebyf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id-two",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmuuaumyy00vng9byf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id-two",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmuuaumyy0002s4vng9byf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id-two",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmuuaumy4vng9byf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle. I like the way you move from the start to finish without having to loose yourself in the little battle. I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmaumy4g9byf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id-two",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmaumy4vng9byf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmuuaumyy0002s4yf",
          content:
            "I like the way you move from the start to finish without having to loose yourself in the little battle.. I like the way you move from the start to finish without having to loose yourself in the little battle.. I like the way you move from the start to finish without having to loose yourself in the little battle. . I like the way you move from the start to finish without having to loose yourself in the little battle.I like the way you move from the start to finish without having to loose yourself in the little battle.",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id-two",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        },
        {
          id: "cmuuaumyy004vng96jebyf",
          content: "Thank you ✅",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        }
      ]
    }
  },
  {
    userId: "user-id",
    conversationId: "cmuuagmkh0001bqvn98unh13u",
    conversation: {
      id: "cmuuaj7ey0000rjvn6amm79i7",
      createdAt: new Date("2026-10-04T20:45:57.706Z"),
      participants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuasdfe0000imvn1lyiirnz",
          user: [authorObj]
        }
      ],
      messages: [
        {
          id: "cmuuaumyy0002s4vng96jebyf",
          content: "foo",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        }
      ]
    }
  },
  {
    userId: "user-id",
    conversationId: "cmuuagmk001bqvn98unh13u",
    conversation: {
      id: "cmuuaj7ey0000rjvn6amm79i7",
      createdAt: new Date("2026-10-04T20:45:57.706Z"),
      participants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuasdfe0000imvn1lyiirnz",
          user: [authorObj]
        }
      ],
      messages: [
        {
          id: "cmuuaumyy0002s4vng96jebyf",
          content: "foo",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        }
      ]
    }
  },
  {
    userId: "user-id",
    conversationId: "cmuuagmk01bqvn98unh13u",
    conversation: {
      id: "cmuuaj7ey0000rjvn6amm79i7",
      createdAt: new Date("2026-10-04T20:45:57.706Z"),
      participants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuasdfe0000imvn1lyiirnz",
          user: [authorObj]
        }
      ],
      messages: [
        {
          id: "cmuuaumyy0002s4vng96jebyf",
          content: "foo",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        }
      ]
    }
  }
];

export function queryChats() {
  return useQuery({
    queryKey: queryKeys.chats,

    queryFn: async () => {
      // const response = await getConversations(null);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // return response.conversations;

      return new Promise((res, rej) => {
        setTimeout(() => {
          res(chats);
        }, 3000);
      });
    }
  });
}

export function queryConversation({
  conversationId
}: {
  conversationId: string;
}) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: queryKeys.conversation(conversationId),

    queryFn: async () => {
      // const response = await getConversation(null, conversationId);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // queryKeys.currentConversation.set(conversationId);
      // return response.conversation;

      return new Promise((res, rej) => {
        setTimeout(() => {
          queryKeys.currentConversation.set(conversationId);
          res(chats[0]);
        }, 5000);
      });
    },

    placeholderData: () => {
      const chats = queryClient.getQueryData(queryKeys.chats);

      return chats?.find((chat) => chat.conversationId === conversationId);
    }
  });
}

export function queryMessage({ messageId }: { messageId: string }) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: queryKeys.message(messageId),

    queryFn: async () => {
      // const response = await getMessage(null, messageId);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // return response.message;

      return new Promise((res, rej) => {
        setTimeout(() => {
          res(chats[0].conversation.messages[0]);
        }, 3000);
      });
    },

    placeholderData: () => {
      const conversationObj = queryClient.getQueryData(
        queryKeys.currentConversation.get()
      );

      return conversationObj?.conversation?.messages?.find(
        (message) => message.id === messageId
      );
    }
  });
}

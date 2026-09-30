import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentPage, queryKeys } from "@/app/utils/helper";

import { getFollowingPosts, getPost, getPosts } from "./lib/actions/post";
import { obj, obj2 } from "./page";
import { AuthorProps, Comment, NotificationProps, Post } from "./utils/type";
import { getNotifications } from "./lib/actions/notification";
import { notifications } from "./notifications/page";
import { useSearchParams } from "next/navigation";
import { getProfile } from "./lib/actions/profile";

export function useForYouPosts() {
  return useQuery({
    queryKey: queryKeys.forYou,

    queryFn: async () => {
      // const response = await getPosts(null);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // return response.posts;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res([obj, obj2]);
        }, 1000);
      });
    },

    placeholderData: () => {
      queryKeys.recentPosts = [...queryKeys.forYou];
    }
  });
}

export function useFollowingPosts() {
  return useQuery({
    queryKey: queryKeys.following,

    queryFn: async () => {
      //   const response = await getFollowingPosts(null);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // return response.posts;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res([obj, obj2]);
        }, 5000);
      });
    },
    placeholderData: () => {
      queryKeys.recentPosts = ["following"];
    }
  });
}

export function usePosts() {
  return useQuery({
    queryKey: queryKeys.myPosts,

    queryFn: async () => {
      // const response = await getPosts(null);
      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // return response.posts;

      return new Promise((res, rej) => {
        setTimeout(() => {
          res([obj, obj2]);
        }, 1000);
      });
    },
    placeholderData: () => {
      queryKeys.recentPosts = ["my-posts"];
    }
  });
}

const profileData = {
  id: "user-id-two",
  username: "grace123",
  email: "grace@example.com",
  name: "grace",
  bio: null,
  coverImgUrl: null,
  profileImgUrl: null,
  passwordHash: "$2b$10$0Wxn8sdZqDRrxXxmdizbS.tYYqXYjdJNj3irTcEQfj/fIqBML.o16",
  createdAt: new Date("2026-09-25T14:07:39.195Z"),
  emailVerified: null,
  image: null,
  posts: [{ post: "one" }],
  followers: [],
  _count: { followers: 0, followings: 1 }
};

export function useProfile(username: string) {
  const notificationId = useSearchParams().get("notificationId");

  const queryClient = useQueryClient();

  return useQuery<AuthorProps, Error>({
    queryKey: queryKeys.profile(username),

    queryFn: async () => {
      // const response = await getProfile(null, username);
      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // return response.user;

      return new Promise((res, rej) => {
        setTimeout(() => {
          res(profileData);
        }, 3000);
      });
    },
    placeholderData: () => {
      // add profile data later
      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        const profile =
          notification.from.username === username
            ? notification.from
            : notification.to;

        return profile;
      }
    }
  });
}

export function usePost(postId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Post, Error>({
    queryKey: queryKeys.postDetails(postId),

    queryFn: async () => {
      //   const response = await getPost(null, postId);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // return response.post;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res(obj);
        }, 100);
      });
    },

    placeholderData: () => {
      queryKeys.recentPost = [postId];

      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        return notification?.post;
      }

      const posts = queryClient.getQueryData<Post[]>(queryKeys.recentPosts);

      if (!Array.isArray(posts)) return;

      return posts?.find((post) => post.id === postId);
    }
  });
}

export function useCommentPlaceholder(commentId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Comment, Error>({
    queryKey: queryKeys.recentPost,

    queryFn: async () => {
      // return domy comment;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res(obj);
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
      const post = queryClient.getQueryData<Post>(queryKeys.recentPost);

      // mark recent post as stale
      if (!post) return;
      return post.comments.find((comment) => comment.id === commentId);
    }
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications,

    queryFn: async () => {
      // const response = await getNotifications(null);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // return response.notifications;

      return new Promise((res, rej) => {
        setTimeout(() => {
          res(notifications);
        }, 300);
      });
    }
  });
}

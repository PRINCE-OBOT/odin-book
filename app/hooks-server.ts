import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentPage, queryKeys } from "@/app/utils/helper";

import { getFollowingPosts, getPost, getPosts } from "./lib/actions/post";
import { obj, obj2 } from "./page";
import { AuthorProps, Comment, NotificationProps, Post } from "./utils/type";
import { getNotifications } from "./lib/actions/notification";
import { notifications } from "./notifications/page";
import { useSearchParams } from "next/navigation";
import { getProfile } from "./lib/actions/profile";

/* 
Rules:
1. Only change `queryKeys.previousPosts` to `[...queryKey.currentPost] amongst the posts sever custom hook
e.g the above assignment should not be carried out inside usePost, but in useForYouPosts
*/

export function useForYouPosts() {
  return useQuery({
    queryKey: queryKeys.forYou,

    queryFn: async () => {
      // const response = await getPosts(null);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // queryKeys.recentPosts = [...queryKeys.forYou];
      // return response.posts;
      return new Promise((res, rej) => {
        setTimeout(() => {
          queryKeys.currentPosts = [...queryKeys.forYou];
          res([obj, obj2]);
        }, 1000);
      });
    },

    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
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

      // queryKeys.recentPosts = ["following"];
      // return response.posts;
      return new Promise((res, rej) => {
        setTimeout(() => {
          queryKeys.currentPosts = [...queryKeys.following];
          res([obj, obj2]);
        }, 5000);
      });
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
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
      // queryKeys.recentPosts = ["my-posts"];
      // return response.posts;

      return new Promise((res, rej) => {
        setTimeout(() => {
          queryKeys.currentPosts = [...queryKeys.myPosts];
          res([obj, obj2]);
        }, 1000);
      });
    },
    placeholderData: () => {}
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

export function useProfile(username: string, { notificationId, postId }) {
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
          queryKeys.currentPosts = [...queryKeys.myPosts];

          res(profileData);
        }, 10000);
      });
    },

    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];

      // add profile data later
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

export function usePost(postId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Post, Error>({
    queryKey: [postId],

    queryFn: async () => {
      //   const response = await getPost(null, postId);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // queryKeys.recentPost = [postId];
      // return response.post;
      return new Promise((res, rej) => {
        setTimeout(() => {
          queryKeys.currentPost = [postId];
          res(obj);
        }, 2000);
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
    mediaUrl: '/hero_page_image.jpg',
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

export function useComment(commentId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Comment, Error>({
    queryKey: queryKeys.commentDetails(commentId),

    queryFn: async () => {
      // return domy comment;
      return new Promise((res, rej) => {
        setTimeout(() => {
          queryKeys.currentComment = [commentId]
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

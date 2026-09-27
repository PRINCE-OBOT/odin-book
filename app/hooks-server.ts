import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCurrentPage,
  notificationKeys,
  postKeys,
  queryKeys
} from "@/app/utils/helper";

import { getFollowingPosts, getPost, getPosts } from "./lib/actions/post";
import { obj, obj2 } from "./page";
import { Post } from "./utils/type";
import { getNotifications } from "./lib/actions/notification";
import { notifications } from "./notifications/page";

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
    },
    placeholderData: () => {
      queryKeys.recentPosts = ["my-posts"];
    }
  });
}

export function usePost(postId: string) {
  const queryClient = useQueryClient();

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery({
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
        }, 3000);
      });
    },

    placeholderData: () => {
      queryKeys.recentPost = [postId];

      const posts = queryClient.getQueryData<Post[]>(queryKeys.recentPosts);

      return posts?.find((post) => post.id === postId);
    }
  });
}

export function useComment() {
  const queryClient = useQueryClient();

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Post, Error>({
    queryKey: queryKeys.recentPost,

    queryFn: async () => {
      //   const response = await getPost(null, postId);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // return response.post;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res(obj);
        }, 3000);
      });
    },

    placeholderData: () => {
      const post = queryClient.getQueryData<Post>(queryKeys.recentPost);

      return post
    }
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: notificationKeys.all,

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

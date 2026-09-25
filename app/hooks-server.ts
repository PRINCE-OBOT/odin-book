import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentPage, postKeys } from "@/app/utils/helper";

import { getFollowingPosts, getPost, getPosts } from "./lib/actions/post";
import { obj, obj2 } from "./page";
import { Post } from "./utils/type";

export function useForYouPosts() {
  return useQuery({
    queryKey: postKeys.forYou(),

    queryFn: async () => {
      // const response = await getPosts(null);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // return response.posts;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res([obj, obj, obj2, obj2, obj2, obj2]);
        }, 1000);
      });
    }
  });
}

export function useFollowingPosts() {
  return useQuery({
    queryKey: postKeys.following(),

    queryFn: async () => {
      //   const response = await getFollowingPosts(null);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // return response.posts;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res([obj, obj, obj2, obj2, obj2, obj2]);
        }, 5000);
      });
    }
  });
}

export function usePosts() {
  return useQuery({
    queryKey: postKeys.myPosts(),

    queryFn: async () => {
      // const response = await getPosts(null);
      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }
      // return response.posts;
    }
  });
}

export function usePost(postId: string, previousPage: "forYou" | "following") {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: postKeys.detail({ postId, previousPage }),

    queryFn: async () => {
      //   const response = await getPost(null, postId);

      // if (!response.success) {
      //   throw new Error(response.error?.message, response.error);
      // }

      // return response.post;
      return new Promise((res, rej) => {
        setTimeout(() => {
          res(obj);
        }, 1000);
      });
    },

    placeholderData: () => {
      if (!previousPage) {
        return;
      }

      const page = postKeys[previousPage]();

      const posts = queryClient.getQueryData<Post[]>(page);

      return posts?.find((post) => post.id === postId);
    }
  });
}

/* 
the for you and following page only get there recent scroll when click
*/
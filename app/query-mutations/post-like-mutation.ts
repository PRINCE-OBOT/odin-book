import { queryKeys } from "@/app/utils/helper";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import {
  filterPostsAfterPostAction,
  mutatedBookmarks,
  mutatedPost,
  mutatedPosts
} from "../utils/mutation-helper";
import { Bookmark, Post } from "../utils/type";
import { InfinitePostProps } from "./bookmark-mutation";

// use this part to control the like and unlike of post
export function usePostLikeMutation({
  profileId,
  isUserMe
}: {
  profileId: string;
  isUserMe?: boolean;
}) {
  const queryClient = useQueryClient();
  const pathname = usePathname();

  return useMutation({
    mutationFn: async ({
      id: postId,
      liked
    }: {
      id: string;
      liked: boolean;
    }) => {
      if (liked) {
        const response = await undoPostLike(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      } else {
        const response = await createPostLike(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async ({ id: postId, liked }: { id: string; liked: boolean }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPost
      });

      await queryClient.cancelQueries({ queryKey: ["posts"] });

      if (pathname !== "/") {
        await queryClient.cancelQueries({ queryKey: ["profile-posts"] });
      }

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

      const previousPosts = queryClient.getQueriesData({ queryKey: ["posts"] });

      const previousProfilePosts = queryClient.getQueriesData({
        queryKey: ["profile-posts"]
      });

      const previousPostsLikedByMe = queryClient.getQueryData<Post[]>(
        queryKeys.postsLikedByMe
      );

      const previousBookmarks = queryClient.getQueryData<Bookmark[]>(
        queryKeys.bookmarks
      );

      queryClient.setQueryData<Post>(queryKeys.currentPost, (post) => {
        if (!post) return post;

        return mutatedPost({
          post,
          actionKey: "likes",
          actionDone: liked
        }) as Post;
      });

      queryClient.setQueriesData<InfinitePostProps>(
        { queryKey: ["posts"] },
        (postsObj) => {
          if (!postsObj) return postsObj;

          return mutatedPosts({
            postsObj,
            postId,
            actionKey: "likes",
            actionDone: liked
          }) as InfinitePostProps;
        }
      );

      if (pathname !== "/") {
        queryClient.setQueriesData<InfinitePostProps>(
          { queryKey: ["profile-posts"] },
          (postsObj) => {
            if (!postsObj) return postsObj;

            return mutatedPosts({
              postsObj,
              postId,
              actionKey: "likes",
              actionDone: liked
            }) as InfinitePostProps;
          }
        );
      }

      queryClient.setQueryData<InfinitePostProps>(
        queryKeys.postsLikedByMe,
        (postsObj) => {
          if (!postsObj) return postsObj;

          return {
            ...postsObj,
            pages: postsObj?.pages?.map((page) => {
              return {
                ...page,
                posts: page.posts.filter((post) => post?.id !== postId)
              };
            })
          } as InfinitePostProps;
        }
      );

      mutatedBookmarks({
        queryClient,
        actionDone: liked,
        actionKey: "likes",
        postId
      });

      queryClient.setQueryData<{ pages: { posts: Post[] }[] }>(
        queryKeys.postsLikedByMe,
        (postsObj) => {
          if (!postsObj || !isUserMe) return postsObj;

          return filterPostsAfterPostAction({ postsObj, postId });
        }
      );

      // This is passed to onError
      return {
        previousPosts,
        previousPost,
        previousBookmarks,
        previousProfilePosts,
        previousPostsLikedByMe
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      // Roll back home feed
      context?.previousPosts?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      if (pathname !== "/") {
        context?.previousProfilePosts?.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }

      queryClient.setQueryData(
        queryKeys.postsLikedByMe,
        context.previousPostsLikedByMe
      );

      queryClient.setQueryData(queryKeys.bookmarks, context.previousBookmarks);
    },

    // Runs after success OR failure
    onSettled: (_data, _error, _variable, context) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.bookmarks
      });

      context?.previousPosts?.forEach(([queryKey, data]) => {
        if (data) return;

        queryClient.invalidateQueries({
          queryKey
        });
      });

      if (pathname !== "/") {
        context?.previousProfilePosts?.forEach(([queryKey, data]) => {
          if (data) return;

          queryClient.invalidateQueries({
            queryKey
          });
        });
      }
    }
  });
}

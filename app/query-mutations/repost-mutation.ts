import { queryKeys } from "@/app/utils/helper";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { createRepost, undoRepost } from "../lib/actions/repost";
import {
  filterPostsAfterPostAction,
  mutatedBookmarks,
  mutatedPost,
  mutatedPosts
} from "../utils/mutation-helper";
import { Bookmark, Post } from "../utils/type";
import { InfinitePostProps } from "./bookmark-mutation";

// use this part to control the like and unlike of post
export function useRepostMutation({
  profileId,
  isUserMe
}: {
  profileId: string;
  isUserMe?: string;
}) {
  const queryClient = useQueryClient();
  const pathname = usePathname();

  return useMutation({
    mutationFn: async ({
      postId,
      reposted
    }: {
      postId: string;
      reposted: boolean;
    }) => {
      if (reposted) {
        const response = await undoRepost(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      } else {
        const response = await createRepost(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async ({
      postId,
      reposted
    }: {
      postId: string;
      reposted: boolean;
    }) => {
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

      const previousBookmarks = queryClient.getQueryData<Bookmark[]>(
        queryKeys.bookmarks
      );

      const previousPostsRepostedByMe = queryClient.getQueryData<Post[]>(
        queryKeys.repostedByMe
      );

      queryClient.setQueryData<Post>(queryKeys.currentPost, (post) => {
        if (!post) return post;

        return mutatedPost({
          post,
          actionKey: "reposts",
          actionDone: reposted
        }) as Post;
      });

      queryClient.setQueriesData<InfinitePostProps>(
        { queryKey: ["posts"] },
        (postsObj) => {
          if (!postsObj) return postsObj;

          return mutatedPosts({
            postsObj,
            postId,
            actionKey: "reposts",
            actionDone: reposted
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
              actionKey: "reposts",
              actionDone: reposted
            }) as InfinitePostProps;
          }
        );
      }

      queryClient.setQueryData<InfinitePostProps>(
        queryKeys.repostedByMe,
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
        actionDone: reposted,
        actionKey: "reposts",
        postId
      });

      queryClient.setQueryData<InfinitePostProps>(
        queryKeys.repostedByMe,
        (postsObj) => {
          if (!postsObj || !isUserMe) return postsObj;
          return filterPostsAfterPostAction({
            postsObj,
            postId
          }) as InfinitePostProps;
        }
      );

      // This is passed to onError
      return {
        previousPosts,
        previousPost,
        previousProfilePosts,
        previousBookmarks,
        previousPostsRepostedByMe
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

      queryClient.setQueryData(
        queryKeys.repostedByMe,
        context.previousPostsRepostedByMe
      );

      if (pathname !== "/") {
        context?.previousProfilePosts?.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }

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

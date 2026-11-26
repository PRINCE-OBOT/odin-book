import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Bookmark, Comment, Post } from "../utils/type";
import { createRepost, undoRepost } from "../lib/actions/repost";
import { createBookmark, undoBookmark } from "../lib/actions/bookmark";
import { authorObj, obj } from "../(app)/page";
import {
  cancelPostQueries,
  getPreviousPosts,
  mutatedPost,
  mutatedPosts,
  setCurrentPosts,
  setPreviousPosts
} from "../utils/mutation-helper";

interface BookmarkProps {
  id: string;
  authorId: string;
  postId: string;
  createdAt: Date;
  post: {
    id: string;
    caption: string;
    author: {
      id: string;
      username: string;
      email: string;
      name: string;
      bio: null;
      coverImgUrl: string;
    };
  };
}

export const bookmarks: BookmarkProps[] = [];

export function useBookmarkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      postId,
      bookmarked
    }: {
      postId: string;
      bookmarked: boolean;
    }) => {
      if (bookmarked) {
        const response = await undoBookmark(null, { postId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      } else {
        const response = await createBookmark(null, { postId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async ({
      postId,
      bookmarked
    }: {
      postId: string;
      bookmarked: boolean;
    }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPost
      });

      await cancelPostQueries({ queryClient });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

      const queryPreviousPosts = getPreviousPosts({ queryClient });

      const previousBookmarks = queryClient.getQueryData<Bookmark[]>(
        queryKeys.bookmarks
      );

      // Optimistically update the post detail
      queryClient.setQueryData<Post>(queryKeys.currentPost, (post) => {
        if (!post) return post;

        return mutatedPost({
          post,
          actionKey: "bookmarks",
          actionDone: bookmarked
        });
      });

      // Optimistically update the home feed - if updated useQuery runs and update the post data in components

      setCurrentPosts({
        queryClient,
        postId,
        actionKey: "bookmarks",
        actionDone: bookmarked
      });

      queryClient.setQueryData<Bookmark[]>(queryKeys.bookmarks, (bookmarks) => {
        if (!bookmarks) return bookmarks;

        return bookmarks.filter((bookmark) => bookmark?.post?.id !== postId);
      });

      // This is passed to onError
      return {
        previousPost,
        previousPosts,
        previousBookmarks
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);

      setPreviousPosts({ queryClient, context });

      queryClient.setQueryData(queryKeys.bookmarks, context.previousBookmarks);
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.bookmarks
      });
    }
  });
}

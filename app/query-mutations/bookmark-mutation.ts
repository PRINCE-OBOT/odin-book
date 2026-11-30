import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Bookmark, Comment, Post } from "../utils/type";
import { createRepost, undoRepost } from "../lib/actions/repost";
import { createBookmark, undoBookmark } from "../lib/actions/bookmark";
import { authorObj, obj } from "../(app)/page";
import { mutatedPost, mutatedPosts } from "../utils/mutation-helper";
import { usePathname } from "next/navigation";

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
  const pathname = usePathname();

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

      await queryClient.cancelQueries({ queryKey: ["posts"] });

      if (pathname !== "/") {
        await queryClient.cancelQueries({ queryKey: ["profile-posts"] });
      }

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

      const previousProfilePosts = queryClient.getQueriesData({
        queryKey: ["profile-posts"]
      });

      const previousBookmarks = queryClient.getQueryData<Bookmark[]>(
        queryKeys.bookmarks
      );

      const previousPosts = queryClient.getQueriesData({
        queryKey: ["posts"]
      });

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

      queryClient.setQueriesData<{ posts: Post[] }>(
        { queryKey: ["posts"] },
        (postsObj) => {
          if (!postsObj) return postsObj;

          return mutatedPosts({
            postsObj,
            postId,
            actionKey: "bookmarks",
            actionDone: bookmarked
          });
        }
      );

      if (pathname !== "/") {
        queryClient.setQueriesData<{ posts: Post[] }>(
          { queryKey: ["profile-posts"] },
          (postsObj) => {
            if (!postsObj) return postsObj;

            return mutatedPosts({
              postsObj,
              postId,
              actionKey: "bookmarks",
              actionDone: bookmarked
            });
          }
        );
      }

      queryClient.setQueryData<{ bookmarks: Bookmark[] }>(
        queryKeys.bookmarks,
        (bookmarkObj) => {
          if (!bookmarked) {
            queryClient.invalidateQueries({
              queryKey: queryKeys.bookmarks
            });
          } else {
            if (!bookmarkObj) return bookmarkObj;

            return {
              ...bookmarkObj,
              pages: bookmarkObj?.pages?.map((page) => {
                return {
                  ...page,
                  bookmarks: page.bookmarks.filter(
                    (bookmark) => bookmark?.post?.id !== postId
                  )
                };
              })
            };
          }
        }
      );

      // This is passed to onError
      return {
        previousPost,
        previousPosts,
        previousBookmarks,
        previousProfilePosts
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);

      context?.previousPosts?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      if (pathname !== "/") {
        context?.previousProfilePosts?.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }

      queryClient.setQueryData(queryKeys.bookmarks, context.previousBookmarks);
    },

    // Runs after success OR failure
    onSettled: (_data, _error, _variable, context) => {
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

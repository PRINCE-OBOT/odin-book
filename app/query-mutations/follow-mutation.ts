import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PostsQueryProps, queryKeys } from "@/app/utils/helper";
import { AuthorProps, Comment, Post } from "../utils/type";
import { createFollow, undoFollow } from "../lib/actions/follow";

export function useFollowMutation({
  notificationId,
  username,
  postId
}: {
  notificationId?: string | null;
  username?: string | null;
  postId?: string | null;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ followed, followerId }) => {
      if (followed) {
        const response = await undoFollow(null, followerId);
        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }
        return response;
      } else {
        const response = await createFollow(null, {
          followerId
        });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async ({
      postsQueryKey,
      followed
    }: {
      postsQueryKey: PostsQueryProps[];
      followed: boolean;
    }) => {
      if (notificationId) {
        await queryClient.cancelQueries({
          queryKey: queryKeys.profile(username as string)
        });
      }

      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPost
      });

      await queryClient.cancelQueries({
        queryKey: postsQueryKey
      });

      // Save current cache values for rollback

      const previousProfile = queryClient.getQueryData<Post>(
        queryKeys.profile(username as string)
      );

      const previousNotifications = queryClient.getQueryData<Post>(
        queryKeys.notifications
      );

      const previousComment = queryClient.getQueryData<Comment>(
        queryKeys.currentComment
      );

      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

      const previousPosts = queryClient.getQueryData<Post[]>(postsQueryKey);

      queryClient.setQueryData<Post[]>(postsQueryKey, (posts) => {
        if (!posts) return posts;

        return posts.map((post) => {
          if (post.id === postId) {
            if (followed) {
              return {
                ...post,
                author: {
                  ...post.author,
                  followers: []
                }
              };
            } else {
              return {
                ...post,
                author: {
                  ...post.author,
                  followers: [{ id: crypto.randomUUID() }]
                }
              };
            }
          }
          return post;
        });
      });
      // Optimistically update the post detail
      // Update the post[] to Notification[]
      queryClient.setQueryData<Post[]>(
        queryKeys.notifications,
        (notifications) => {
          if (!notifications) return notifications;

          return notifications.map((notification) => {
            if (notification.id === notificationId) {
              const from = notification.from;
              const to = notification.to;

              if (from.username === username) {
                if (followed)
                  return {
                    ...notification,
                    from: {
                      ...from,
                      followers: []
                    }
                  };
                else {
                  return {
                    ...notification,
                    from: {
                      ...from,
                      followers: [{ id: crypto.randomUUID() }]
                    }
                  };
                }
              } else {
                if (followed) {
                  return {
                    ...notification,
                    to: {
                      ...to,
                      followers: []
                    }
                  };
                } else {
                  return {
                    ...notification,
                    to: {
                      ...to,
                      followers: [{ id: crypto.randomUUID() }]
                    }
                  };
                }
              }
            }
            return notification;
          });
        }
      );

      queryClient.setQueryData<AuthorProps>(
        queryKeys.profile(username as string),
        (old) => {
          if (!old) return old;

          if (followed) {
            const newFollower = {
              ...old,
              followers: []
            };

            return newFollower;
          } else {
            const newFollower = {
              ...old,
              followers: [{ id: crypto.randomUUID() }]
            };

            return newFollower;
          }
        }
      );

      queryClient.setQueryData<Comment>(queryKeys.currentComment, (comment) => {
        if (!comment) return comment;

        const post = comment.post;

        if (followed) {
          return {
            ...comment,
            post: {
              ...post,
              author: {
                ...post.author,
                followers: []
              }
            }
          };
        } else {
          return {
            ...comment,
            post: {
              ...post,
              author: {
                ...post.author,
                followers: [{ id: crypto.randomUUID() }]
              }
            }
          };
        }
      });

      queryClient.setQueryData<Post>(queryKeys.currentPost, (old) => {
        if (!old) return old;

        if (followed) {
          return {
            ...old,
            author: {
              ...old.author,
              followers: []
            }
          };
        } else {
          return {
            ...old,
            author: {
              ...old.author,
              followers: [{ id: crypto.randomUUID() }]
            }
          };
        }
      });

      // Optimistically update the home feed - if updated useQuery runs and update the post data in components

      // This is passed to onError
      return {
        previousNotifications,
        previousProfile,
        previousPost,
        previousPosts,
        previousComment
      };
    },

    // Server request failed
    onError: (_error, { postsQueryKey }, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(
        queryKeys.notifications,
        context.previousNotifications
      );

      queryClient.setQueryData(
        queryKeys.profile(username as string),
        context.previousProfile
      );

      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      queryClient.setQueryData(
        queryKeys.currentComment,
        context.previousComment
      );

      // Roll back home feed
      queryClient.setQueryData(postsQueryKey, context.previousPosts);
    },

    // Runs after success OR failure
    onSettled: (
      _data,
      _error,
      { postsQueryKey }: { postsQueryKey: PostsQueryProps[] }
    ) => {
      // InvalidateQueries: Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)

      /* 
      The need for invalidating the below queries arises when we may later use the data

      e.g user-a click on profile of user-b and followed - now user-b profile is updated as followed from profile

      still user-a navigated to the home page, saw user-b and click on his post, and unfollow user-b
      now if we don't invalidate the profile too when the action from post was perform, clicking on the user-b profile would still carry followed instead following
      the following would have been gotten from the server via the fact that that profile would be marked as stale so it would be querying for another data for that user instead of still assuming the data is still fresh
      */
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile(username as string)
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.currentComment
      });

      // Mark home feed as stale and refetch if active
      queryClient.invalidateQueries({
        queryKey: postsQueryKey
      });
    }
  });
}

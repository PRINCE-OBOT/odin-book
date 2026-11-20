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

      // Save current cache values for rollback

      const previousProfile = queryClient.getQueryData<Post>(
        queryKeys.profile(username as string)
      );

      const previousNotifications = queryClient.getQueryData<Post>(
        queryKeys.notifications
      );

      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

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
        previousPost
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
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
    },

    // Runs after success OR failure
    onSettled: (_data, _error) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile(username as string)
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });
    }
  });
}

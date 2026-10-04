import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PostsQueryProps, queryKeys } from "@/app/utils/helper";
import { AuthorProps, Comment, Post } from "../utils/type";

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
    mutationFn: async ({ postsQueryKey }) => {
      // const posts = queryClient.getQueryData<Post[]>(postsQueryKey);
      // haven't work on the follow mutation in server of the section
      /* 
      Whether a post is like from the post detail or in the post list card
      this post list manages how it is been updated in the db

      not including post detail, because in some case 
      the post may not be open thus the query key will not be provided to use to check the condition of the post whether to like or unlike

      but the post list is always available, so it handles it
      */
      // if (!posts) return;
      // const post = posts.find((post) => post.id === postId);
      // if (!post) return;
      // if (post.likes.length > 0) {
      //   const response = await undoPostLike(null, postId);
      //   if (!response.success) {
      //     throw new Error(response?.error?.message, response.error);
      //   }
      //   return response;
      // } else {
      //   const response = await createPostLike(null, {
      //     postId,
      //     to_id: post.authorId
      //   });
      //   if (!response.success) {
      //     throw new Error(response?.error?.message, response.error);
      //   }
      //   return response;
      // }
    },

    onMutate: async ({
      postsQueryKey
    }: {
      postsQueryKey: PostsQueryProps[];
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
            if (post?.author?.followers.length > 0) {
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

          const notification = notifications?.find(
            (notification) => notification.id === notificationId
          );

          return notifications.map((notification) => {
            if (notification.id === notificationId) {
              const from = notification.from;
              const to = notification.to;

              if (from.username === username) {
                if (from.followers.length > 0)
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
                if (to.followers.length > 0) {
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

          if (old?.followers.length > 0) {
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

        if (post?.author?.followers.length > 0) {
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

        if (old?.author?.followers.length > 0) {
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

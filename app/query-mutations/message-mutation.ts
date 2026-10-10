import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";
import { createRepost, undoRepost } from "../lib/actions/repost";
import { undoBookmark } from "../lib/actions/bookmark";

// use this part to control the like and unlike of post
export function useMessageMutation({ messageId }: { messageId: string }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ action }) => {
      // const posts = queryClient.getQueryData<Post[]>(queryKeys.currentPost);
      // if (!posts) return;
      // const post = posts.find((post) => post.id === postId);
      // if (!post) return;
      // if (post.bookmarks.length > 0) {
      //   const response = await undoBookmark(null, postId);
      //   if (!response.success) {
      //     throw new Error(response.error?.message, response.error);
      //   }
      //   return response;
      // } else {
      //   const response = await createRepost(null, postId);
      //   if (!response.success) {
      //     throw new Error(response?.error?.message, response.error);
      //   }
      //   return response;
      // }
    },

    onMutate: async ({ action }: { action: string }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.message(messageId)
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.currentConversation.get()
      });

      // Save current cache values for rollback
      const previousMessage = queryClient.getQueryData(
        queryKeys.message(messageId)
      );

      const previousConversation = queryClient.getQueryData(
        queryKeys.currentConversation.get()
      );

      queryClient.setQueryData(queryKeys.message(messageId), (message) => {
        if (!message) return message;

        if (action === "delete") {
          queryClient.removeQueries({
            queryKey: queryKeys.message(messageId),
            exact: true
          });
        }
      });

      queryClient.setQueryData(
        queryKeys.currentConversation.get(),
        (conversationObj) => {
          if (!conversationObj) return conversationObj;

          const conversation = conversationObj.conversation;

          const messages =
            action === "delete"
              ? conversation.messages.filter(
                  (message) => message.id !== messageId
                )
              : [];

          return {
            ...conversationObj,
            conversation: {
              ...conversation,
              messages
            }
          };
        }
      );

      return {
        previousMessage,
        previousConversation
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back message
      queryClient.setQueryData(
        queryKeys.message(messageId),
        context.previousMessage
      );

      // Roll back conversation
      queryClient.setQueryData(
        queryKeys.currentConversation.get(),
        context.previousConversation
      );
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.message(messageId)
      });

      // Mark home feed as stale and refetch if active
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentConversation.get()
      });
    }
  });
}

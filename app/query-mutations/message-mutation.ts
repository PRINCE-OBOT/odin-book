import { queryKeys } from "@/app/utils/helper";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteMessage } from "../lib/actions/message";
import { ConversationProps, MessageProps } from "../utils/type";

// use this part to control the like and unlike of post
export function useMessageMutation({ messageId }: { messageId: string }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ action }) => {
      if (action === "delete") {
        const response = await deleteMessage(null, messageId);
        if (!response.success) {
          throw new Error(response.error?.message, response.error);
        }
      }
    },

    onMutate: async ({ action }: { action: string }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.message(messageId)
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.currentConversation
      });

      // Save current cache values for rollback
      const previousMessage = queryClient.getQueryData(
        queryKeys.message(messageId)
      );

      const previousConversation = queryClient.getQueryData(
        queryKeys.currentConversation
      );

      queryClient.setQueryData<MessageProps>(
        queryKeys.message(messageId),
        (message) => {
          if (!message) return message;

          if (action === "delete") {
            queryClient.removeQueries({
              queryKey: queryKeys.message(messageId),
              exact: true
            });
          }
        }
      );

      queryClient.setQueryData<ConversationProps>(
        queryKeys.currentConversation,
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
        queryKeys.currentConversation,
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
        queryKey: queryKeys.currentConversation
      });
    }
  });
}

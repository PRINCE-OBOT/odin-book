import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Post } from "../utils/type";
import { deleteConversation } from "../lib/actions/conversation.";
import { createMessage, MessageProps } from "../lib/actions/message";
import {
  mutateMessageInChats,
  mutateMessageInConversation
} from "../utils/mutation-helper";

export function useConversationMutation(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      message,
      action
    }: {
      message?: MessageProps;
      action: string;
    }) => {
      if (message) {
        const newMessage = { ...message };

        delete newMessage?.notSent;

        const response = await createMessage(null, newMessage);

        if (!response.success) {
          throw new Error(response.error?.message, response.error);
        }
        return response;
      }

      if (action === "delete") {
        const response = await deleteConversation(null, conversationId);

        if (!response.success) {
          throw new Error(response.error?.message, response.error);
        }
        return response;
      }
    },

    onMutate: async ({ message, action }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.conversation(conversationId)
      });

      const previousConversation = queryClient.getQueryData<Post[]>(
        queryKeys.conversation(conversationId)
      );

      const previousChats = queryClient.getQueryData(queryKeys.chats);

      // Optimistically update the post detail
      mutateMessageInConversation({
        queryClient,
        conversationId,
        message,
        messageId: "",
        action
      });

      mutateMessageInChats({ queryClient, conversationId, message, action });

      // This is passed to onError
      return {
        previousConversation,
        previousChats
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;
      // Roll back detail
      queryClient.setQueryData(
        queryKeys.conversation(conversationId),
        context.previousConversation
      );

      queryClient.setQueryData(queryKeys.chats, context.previousChats);
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversation(conversationId)
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.chats
      });
    }
  });
}

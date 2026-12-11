import { queryKeys } from "@/app/utils/helper";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  mutateMessageInChats,
  mutateMessageInConversation
} from "../utils/mutation-helper";
import { MessageProps, Post } from "../utils/type";

export function useReceivedConversationMutation(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      message: _message,
      action: _action
    }: {
      message: MessageProps;
      action?: string;
    }) => {},

    onMutate: async ({ message, action }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.currentConversation
      });

      const previousConversation = queryClient.getQueryData<Post[]>(
        queryKeys.currentConversation
      );

      const previousChats = queryClient.getQueryData(queryKeys.chats);

      // Optimistically update the post detail
      mutateMessageInConversation({
        queryClient,
        message,
        messageId: "",
        action
      });

      mutateMessageInChats({
        queryClient,
        conversationId,
        message,
        action
      });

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
        queryKeys.currentConversation,
        context.previousConversation
      );

      queryClient.setQueryData(queryKeys.chats, context.previousChats);
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentConversation
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.chats
      });
    }
  });
}

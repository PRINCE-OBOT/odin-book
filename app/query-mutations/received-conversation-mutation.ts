import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";

export function useReceivedConversationMutation(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {},

    onMutate: async ({ message }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.conversation(conversationId)
      });

      const previousConversation = queryClient.getQueryData<Post[]>(
        queryKeys.conversation(conversationId)
      );

      // Optimistically update the post detail
      queryClient.setQueryData(
        queryKeys.conversation(conversationId),
        (old) => {
          if (!old) return old;
          const conversation = old.conversation;

          return {
            ...old,
            conversation: {
              ...conversation,
              messages: [...conversation.messages, message]
            }
          };
        }
      );

      // This is passed to onError
      return {
        previousConversation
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
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversation(conversationId)
      });
    }
  });
}

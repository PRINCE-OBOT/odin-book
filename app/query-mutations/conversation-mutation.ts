import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Post } from "../utils/type";
import { deleteConversation } from "../lib/actions/conversation.";
import { createMessage } from "../lib/actions/message";

export function useConversationMutation(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ message, action }) => {
      // if (message) {
      // const newMessage = { ...message };
      // delete newMessage.notSent;
      // const response = await createMessage(null, newMessage);

      //   if (!response.success) {
      //     throw new Error(response.error?.message, response.error);
      //   }
      //   return response;
      // }

      // if (action === "delete") {
      //   const response = await deleteConversation(null, conversationId);

      //   if (!response.success) {
      //     throw new Error(response.error?.message, response.error);
      //   }
      //   return response;
      // }
    },

    onMutate: async ({ message, action }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.conversation(conversationId)
      });

      const previousConversation = queryClient.getQueryData<Post[]>(
        queryKeys.conversation(conversationId)
      );

      const previousChats = queryClient.getQueryData(queryKeys.chats);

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

      queryClient.setQueryData<Post[]>(queryKeys.chats, (chats) => {
        if (!chats) return chats;

        if (message) {
          return chats.map((chat) => {
            const conversation = chat.conversation;

            if (chat.conversationId === conversationId) {
              return {
                ...chat,
                conversation: {
                  ...conversation,
                  messages: [...conversation.messages, message]
                }
              };
            }
            return chat;
          });
        }

        if (action === "delete") {
          return chats.filter((chat) => chat.conversationId !== conversationId);
        }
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

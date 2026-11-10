import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PostsQueryProps, queryKeys } from "@/app/utils/helper";
import { AuthorProps, Comment, Post } from "../utils/type";
import { createFollow, undoFollow } from "../lib/actions/follow";

export function useUnseenNotificationCountMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {},

    onMutate: async ({ action }: { action: "increment" | "reset" }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.unseenNotificationCount
      });

      const previousUnseenNotificationCount = queryClient.getQueryData<Post[]>(
        queryKeys.unseenNotificationCount
      );

      queryClient.setQueryData<Post[]>(
        queryKeys.unseenNotificationCount,
        (unseenNotificationCount) => {
          console.log('before', unseenNotificationCount)
          if (!unseenNotificationCount) return unseenNotificationCount;
          console.log('after', unseenNotificationCount)

          const count =
            action === "increment"
              ? unseenNotificationCount?.count + 1
              : action === "reset"
                ? 0
                : 0;

          return { ...unseenNotificationCount, count };
        }
      );

      // This is passed to onError
      return {
        previousUnseenNotificationCount
      };
    },

    // Server request failed
    onError: (_error, _variable, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(
        queryKeys.unseenNotificationCount,
        context.previousUnseenNotificationCount
      );
    },

    onSettled: (_data, _error, _variable) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.unseenNotificationCount
      });
    }
  });
}

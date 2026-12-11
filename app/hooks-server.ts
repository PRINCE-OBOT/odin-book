import { queryKeys } from "@/app/utils/helper";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient
} from "@tanstack/react-query";

import { useSearchParams } from "next/navigation";
import { getBookmarks } from "./lib/actions/bookmark";
import { getComment, getComments } from "./lib/actions/comment";
import { getConversation, getConversations } from "./lib/actions/conversation.";
import { getMessage } from "./lib/actions/message";
import { getNotifications } from "./lib/actions/notification";
import {
  getFollowingPosts,
  getForYouPosts,
  getPost,
  getPosts,
  getPostsLikedByMe,
  getPostsRepliedByMe,
  getPostsRepostedByMe
} from "./lib/actions/post";
import { getProfile } from "./lib/actions/profile";
import { getUnseenNotificationCount } from "./lib/actions/unseenNotificationCount";
import { InfinitePostProps } from "./query-mutations/bookmark-mutation";
import {
  AuthorProps,
  Comment,
  ConversationProps,
  MessageProps,
  NotificationPost,
  NotificationProps,
  Post
} from "./utils/type";

export function queryForYouPosts({}) {
  return useInfiniteQuery({
    queryKey: queryKeys.forYou,

    initialPageParam: "",

    getNextPageParam: (lastPage: { nextCursor: string }) => {
      return lastPage?.nextCursor ?? undefined;
    },

    queryFn: async ({ pageParam }) => {
      const response = await getForYouPosts(null, { postCursor: pageParam });

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.postsObj!;
    },

    placeholderData: () => {
      // previousPosts is used by ProfilePage, where instead of using current posts which would now be my post,
      // it use the previousPost, from where the profile was clicked from

      queryKeys.previousPosts = queryKeys.forYou;
    }
  });
}

export function queryFollowingPosts({}) {
  return useInfiniteQuery({
    queryKey: queryKeys.following,

    initialPageParam: "",

    getNextPageParam: (lastPage: { nextCursor: string }) => {
      return lastPage?.nextCursor ?? undefined;
    },

    queryFn: async ({ pageParam }) => {
      const response = await getFollowingPosts(null, { postCursor: pageParam });

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.postsObj!;
    },
    placeholderData: () => {
      // previousPosts is used by ProfilePage, where instead of using current posts which would now be my post,
      // it use the previousPost, from where the profile was clicked from

      queryKeys.previousPosts = queryKeys.following;
    }
  });
}

export function queryPosts({ profileId }: { profileId: string }) {
  return useInfiniteQuery({
    queryKey: queryKeys.myPosts,

    initialPageParam: "",

    getNextPageParam: (lastPage: { nextCursor: string }) => {
      return lastPage?.nextCursor ?? undefined;
    },

    queryFn: async ({ pageParam }) => {
      const response = await getPosts(null, {
        postCursor: pageParam,
        profileId
      });

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.postsObj!;
    }
  });
}

export function queryComments(postId: string) {
  return useQuery({
    queryKey: queryKeys.comments(postId),

    queryFn: async () => {
      const response = await getComments(null, postId);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.comments;
    }
  });
}

export function queryPostsLikedByMe({ profileId }: { profileId: string }) {
  return useInfiniteQuery({
    queryKey: queryKeys.postsLikedByMe,

    initialPageParam: "",

    getNextPageParam: (lastPage: { nextCursor: string }) => {
      return lastPage?.nextCursor ?? undefined;
    },

    queryFn: async ({ pageParam }) => {
      const response = await getPostsLikedByMe(null, {
        postCursor: pageParam,
        profileId
      });

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.postsObj!;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryPostsRepostedByMe({ profileId }: { profileId: string }) {
  return useInfiniteQuery({
    queryKey: queryKeys.repostedByMe,

    initialPageParam: "",

    getNextPageParam: (lastPage: { nextCursor: string }) => {
      return lastPage?.nextCursor ?? undefined;
    },

    queryFn: async ({ pageParam }) => {
      const response = await getPostsRepostedByMe(null, {
        postCursor: pageParam,
        profileId
      });

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.postsObj!;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryPostsRepliedByMe({ profileId }: { profileId: string }) {
  return useInfiniteQuery({
    queryKey: queryKeys.repliedByMe,

    initialPageParam: "",

    getNextPageParam: (lastPage: { nextCursor: string }) => {
      return lastPage?.nextCursor ?? undefined;
    },

    queryFn: async ({ pageParam }) => {
      const response = await getPostsRepliedByMe(null, {
        postCursor: pageParam,
        profileId
      });

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.postsObj!;
    },
    placeholderData: () => {
      queryKeys.previousPosts = [...queryKeys.currentPosts];
    }
  });
}

export function queryBookmarks() {
  return useInfiniteQuery({
    queryKey: queryKeys.bookmarks,

    initialPageParam: "",

    getNextPageParam: (lastPage: { nextCursor: string }) => {
      return lastPage?.nextCursor ?? undefined;
    },

    queryFn: async ({ pageParam }) => {
      const response = await getBookmarks(null, { bookmarkCursor: pageParam });

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.bookmarksObj!;
    }
  });
}

export function queryProfile(
  username: string,
  { notificationId, postId }: { notificationId: string; postId: string }
) {
  const queryClient = useQueryClient();

  return useQuery<AuthorProps, Error>({
    queryKey: queryKeys.profile(username),

    queryFn: async () => {
      const response = await getProfile(null, username);
      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      if (!response.user) {
        throw new Error("Not found");
      }

      return response.user;
    },

    placeholderData: () => {
      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        if (!notifications) return;

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        const profile =
          notification?.from?.username === username
            ? notification?.from
            : notification?.to;

        return profile as AuthorProps;
      }

      if (postId) {
        const postsObj = queryClient.getQueryData<InfinitePostProps>(
          queryKeys.previousPosts
        );

        return postsObj?.pages
          ?.flatMap((page) => page?.posts)
          ?.find((post) => post?.id === postId)?.author;
      }
    }
  });
}

export function queryPost(postId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Post | NotificationPost>({
    queryKey: [postId],

    queryFn: async () => {
      if (!postId) throw new Error("Post id should not be undefined");

      const response = await getPost(null, postId);

      if (!response.success) {
        throw new Error(response?.error?.message, response.error);
      }

      return response.post!;
    },

    placeholderData: () => {
      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        return notification?.post!;
      }

      const postsObj = queryClient.getQueryData<{ pages: { posts: Post[] }[] }>(
        queryKeys.currentPosts
      );

      const post = postsObj?.pages
        .flatMap((page) => page.posts)
        .find((post) => post?.id === postId);

      queryClient.setQueryData<Post>([post?.id], () => post);

      return post!;
    }
  });
}

export function queryComment(commentId: string) {
  const queryClient = useQueryClient();

  const notificationId = useSearchParams().get("notificationId");

  // Use only postId as key, that way it can still get the cache when open in another page (forYou, following or my-posts)
  return useQuery<Comment, Error>({
    queryKey: queryKeys.comment(commentId),

    queryFn: async () => {
      const response = await getComment(null, commentId);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.comment!;
    },

    placeholderData: () => {
      if (notificationId) {
        const notifications = queryClient.getQueryData<NotificationProps[]>(
          queryKeys.notifications
        );

        const notification = notifications?.find(
          (notification) => notification.id === notificationId
        );

        return notification?.comment!;
      }
      const comments = queryClient.getQueryData<Comment[]>(
        queryKeys.currentComments
      );

      if (!comments) return;
      return comments.find((comment) => comment.id === commentId)!;
    }
  });
}

export function queryNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications,

    queryFn: async () => {
      const response = await getNotifications(null);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      if (!response.notifications)
        throw new Error("Notifications is undefined");

      return response.notifications;
    }
  });
}

export function queryUnseenNotificationCount() {
  return useQuery({
    queryKey: queryKeys.unseenNotificationCount,

    queryFn: async () => {
      const response = await getUnseenNotificationCount();

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }
      return response.unseenNotificationCount;
    }
  });
}

export function queryChats() {
  return useQuery({
    queryKey: queryKeys.chats,

    queryFn: async () => {
      const response = await getConversations(null);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }
      return response.conversations;
    }
  });
}

export function queryConversation({
  conversationId
}: {
  conversationId: string;
}) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ["conversation", conversationId],

    queryFn: async () => {
      const response = await getConversation(null, conversationId);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }

      return response.conversation as unknown as ConversationProps;
    },

    placeholderData: () => {
      const chats = queryClient.getQueryData<ConversationProps[]>(
        queryKeys.chats
      );

      return chats?.find((chat) => chat.conversationId === conversationId);
    }
  });
}

export function queryMessage({ messageId }: { messageId: string }) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: queryKeys.message(messageId),

    queryFn: async () => {
      const response = await getMessage(null, messageId);

      if (!response.success) {
        throw new Error(response.error?.message, response.error);
      }
      return response.message as unknown as MessageProps;
    },

    placeholderData: () => {
      const conversationObj = queryClient.getQueryData<ConversationProps>(
        queryKeys.currentConversation
      );

      return conversationObj?.conversation?.messages?.find(
        (message) => message.id === messageId
      );
    }
  });
}

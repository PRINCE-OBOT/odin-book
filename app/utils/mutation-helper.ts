import { queryKeys } from "./helper";
import { Bookmark, Post } from "./type";

export function mutatedBookmarks({
  bookmarks,
  actionDone,
  actionKey,
  postId
}: {
  bookmarks: Bookmark[];
  actionDone: boolean;
  actionKey: "likes" | "reposts";
  postId: string;
}) {
  return bookmarks.map((bookmark) => {
    const post = bookmark.post;

    if (postId === post?.id) {
      if (actionDone) {
        return {
          ...bookmark,
          post: {
            ...post,
            _count: {
              ...post?._count,
              [actionKey]: post?._count?.[actionKey]! - 1
            },
            [actionKey]: []
          }
        };
      } else {
        return {
          ...bookmark,
          post: {
            ...post,
            _count: {
              ...post?._count,
              [actionKey]: post?._count?.[actionKey]! + 1
            },
            [actionKey]: [{ id: crypto.randomUUID() }]
          }
        };
      }
    }
    return bookmark;
  });
}

export function mutatedPosts({
  posts,
  actionDone,
  actionKey,
  postId
}: {
  posts: Post[];
  actionDone: boolean;
  actionKey: "likes" | "reposts" | "bookmarks";
  postId: string;
}) {
  return posts.map((post) => {
    if (post.id === postId) {
      if (actionDone) {
        return {
          ...post,
          _count: {
            ...post._count,
            [actionKey]: post?._count?.[actionKey]! - 1
          },
          [actionKey]: []
        };
      } else {
        return {
          ...post,
          _count: {
            ...post._count,
            [actionKey]: post?._count?.[actionKey]! + 1
          },
          [actionKey]: [{ id: crypto.randomUUID() }]
        };
      }
    }
    return post;
  });
}

export function mutatedPost({
  post,
  actionDone,
  actionKey
}: {
  post: Post;
  actionDone: boolean;
  actionKey: "likes" | "reposts" | "bookmarks";
}) {
  if (actionDone) {
    return {
      ...post,
      _count: {
        ...post._count,
        [actionKey]: post?._count?.[actionKey]! - 1
      },
      [actionKey]: []
    };
  }
  return {
    ...post,
    _count: {
      ...post._count,
      [actionKey]: post?._count?.[actionKey]! + 1
    },
    [actionKey]: [{ id: crypto.randomUUID() }]
  };
}

export function mutateMessageInConversation({
  queryClient,
  messageId,
  message,
  action
}) {
  queryClient.setQueryData(queryKeys.currentConversation, (old) => {
    console.log("fuck old", old, messageId);
    if (!old) return old;

    const conversation = old.conversation;

    if (message) {
      return {
        ...old,
        conversation: {
          ...conversation,
          messages: [...conversation.messages, message]
        }
      };
    }

    if (action === "delete" && messageId) {
      const messages = conversation.messages.filter((message) => {
        if (message.id === messageId) {
          console.log(message);
        }
        return message.id !== messageId;
      });

      return {
        ...old,
        conversation: {
          ...conversation,
          messages
        }
      };
    }
  });
}

export function mutateMessageInChats({
  queryClient,
  conversationId,
  message,
  action
}) {
  queryClient.setQueryData(queryKeys.chats, (chats) => {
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
}

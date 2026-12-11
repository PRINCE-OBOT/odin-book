import { QueryClient } from "@tanstack/react-query";
import {
  InfiniteBookmarkProps,
  InfinitePostProps
} from "../query-mutations/bookmark-mutation";
import { queryKeys } from "./helper";
import { ConversationProps, MessageProps, Post } from "./type";

export function mutatedBookmarks({
  queryClient,
  actionDone,
  actionKey,
  postId
}: {
  queryClient: QueryClient;
  actionDone: boolean;
  actionKey: "likes" | "reposts" | "bookmarks";
  postId: string;
}) {
  queryClient.setQueryData<InfiniteBookmarkProps>(
    queryKeys.bookmarks,
    (bookmarkObj) => {
      if (!bookmarkObj) return bookmarkObj;

      return {
        ...bookmarkObj,
        pages: bookmarkObj?.pages?.map((page) => {
          return {
            ...page,
            bookmarks: page.bookmarks.map((bookmark) => {
              const post = bookmark.post;

              // console.log('post', post, )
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
                }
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
              return bookmark;
            })
          };
        })
      } as InfiniteBookmarkProps;
    }
  );
}

export function mutatedPosts({
  postsObj,
  actionDone,
  actionKey,
  postId
}: {
  postsObj: InfinitePostProps;
  actionDone: boolean;
  actionKey: "likes" | "reposts" | "bookmarks";
  postId: string;
}) {
  return {
    ...postsObj,
    pages: postsObj?.pages.map((page) => {
      return {
        ...page,
        posts: page.posts.map((post) => {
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
        })
      };
    })
  };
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
  const count = post?._count?.[actionKey];
  if (typeof count !== "number") return post;

  if (actionDone) {
    return {
      ...post,
      _count: {
        ...post._count,
        [actionKey]: count - 1
      },
      [actionKey]: []
    };
  }
  return {
    ...post,
    _count: {
      ...post._count,
      [actionKey]: count + 1
    },
    [actionKey]: [{ id: crypto.randomUUID() }]
  };
}

export function mutateMessageInConversation({
  queryClient,
  messageId,
  message,
  action
}: {
  queryClient: QueryClient;
  messageId: string | undefined;
  message: MessageProps | undefined;
  action: string | undefined;
}) {
  queryClient.setQueryData<ConversationProps>(
    queryKeys.currentConversation,
    (old) => {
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
    }
  );
}

export function mutateMessageInChats({
  queryClient,
  conversationId,
  message,
  action
}: {
  queryClient: QueryClient;
  conversationId: string | undefined;
  message: MessageProps | undefined;
  action: string | undefined;
}) {
  queryClient.setQueryData<ConversationProps[]>(queryKeys.chats, (chats) => {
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

export function filterPostsAfterPostAction({
  postsObj,
  postId
}: {
  postsObj: { pages: { posts: Post[] }[] };
  postId: string;
}) {
  return {
    ...postsObj,
    pages: postsObj?.pages?.map((page) => {
      return {
        ...page,
        posts: page.posts.filter((post) => post?.id !== postId)
      };
    })
  };
}

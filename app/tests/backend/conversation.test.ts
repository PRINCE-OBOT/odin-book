import { getProfile } from "@/app/lib/actions/profile";
import {
  createConversation,
  deleteConversation,
  getConversation,
  getConversations
} from "../../lib/actions/conversation.";
import {
  createMessage,
  deleteMessage,
  getMessages
} from "../../lib/actions/message";
import { createUser } from "../../lib/auth/signup";

interface Conversation {
  conversation: {
    participants: { userId: string }[];
    messages: { content: string }[];
  };
}

vi.mock("@/auth", () => ({
  auth: vi.fn().mockResolvedValue({
    user: {
      id: "user-id",
      email: "john@example.com",
      username: "john123"
    }
  })
}));

vi.mock("next/cache", () => ({
  updateTag: vi.fn(),
  cacheTag: vi.fn()
}));

describe("Conversation", () => {
  beforeEach(async () => {
    await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });
  });

  it.only("Should create a conversation for `user-id` and `user-id-two`, get two messages, and also include the last message sent in the conversation", async () => {
    // Arrange
    await createUser({
      id: "user-id-two",
      email: "grace@example.com",
      username: "grace123",
      name: "grace",
      password: "123"
    });

    const conversationId = (
      (await createConversation(null, [
        { userId: "user-id" },
        { userId: "user-id-two" }
      ])) as { conversation: { id: string } }
    ).conversation.id;

    const fn = await import("../../lib/actions/message");
    await fn.createMessage(null, {
      conversationId,
      content: "foo",
      senderId: "user-id"
    });

    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({
        user: {
          id: "user-id-two",
          email: "grace@example.com",
          username: "grace123"
        }
      })
    }));

    vi.resetModules();

    const fm = await import("../../lib/actions/message");
    await fm.createMessage(null, {
      conversationId,
      content: "bar",
      senderId: "user-id-two"
    });

    // Action
    const res = await getMessages(null, conversationId);
    const res2 = await getConversations(null);

    const conversation = (res2 as { conversations: Conversation[] })
      .conversations[0].conversation;

    const [otherParticipant] = conversation.participants;
    const messages = conversation.messages;

    const profileRes = await getProfile(null, "grace123");

    // Assert
    expect(res.messages).toHaveLength(2);
    expect(messages[0].content).toBe("bar");
    expect(otherParticipant.userId).toBe("user-id-two");
  });

  it("Should create a conversation for `user-id` and `user-id-two`, and out of two messages should delete one", async () => {
    // Arrange
    await createUser({
      id: "user-id-two",
      email: "grace@example.com",
      username: "grace123",
      name: "grace",
      password: "123"
    });

    const conversationId = (
      (await createConversation(null, [
        { userId: "user-id" },
        { userId: "user-id-two" }
      ])) as { conversation: { id: string } }
    ).conversation.id;

    await createMessage(null, {
      content: "foo",
      senderId: "user-id",
      conversationId
    });
    const messageId = (
      (await createMessage(null, {
        content: "bar",
        senderId: "user-id",
        conversationId
      })) as {
        message: { id: string };
      }
    ).message.id;

    // Action
    await deleteMessage(null, messageId);
    const res = await getMessages(null, conversationId);
    const res2 = await getConversations(null);

    const conversation = (res2 as { conversations: Conversation[] })
      .conversations[0].conversation;

    // Assert
    expect(res.messages).toHaveLength(1);
    expect(conversation.messages).toHaveLength(1);
  });

  it.only("Should create a conversation for `user-id` and `user-id-two`, and out of two messages should delete one", async () => {
    // Arrange
    await createUser({
      id: "user-id-two",
      email: "grace@example.com",
      username: "grace123",
      name: "grace",
      password: "123"
    });

    await createUser({
      id: "user-id-three",
      email: "kind@example.com",
      username: "kind123",
      name: "kind",
      password: "123"
    });

    const conversationId = (
      (await createConversation(null, [
        { userId: "user-id" },
        { userId: "user-id-two" }
      ])) as { conversation: { id: string } }
    ).conversation.id;

    const conversationIdTwo = (
      (await createConversation(null, [
        { userId: "user-id" },
        { userId: "user-id-three" }
      ])) as { conversation: { id: string } }
    ).conversation.id;

    await createMessage(null, {
      content: "bar",
      senderId: "user-id",
      conversationId
    });
    await createMessage(null, {
      content: "bar",
      senderId: "user-id",
      conversationId: conversationIdTwo
    });

    console.log(
      (await getConversation(null, conversationId)).conversation?.conversation
        .participants
    );
  });

  it("Should return an empty conversation after deleting conversation", async () => {
    // Arrange
    await createUser({
      id: "user-id-two",
      email: "grace@example.com",
      username: "grace123",
      name: "grace",
      password: "123"
    });

    const conversationId = (
      (await createConversation(null, [
        { userId: "user-id" },
        { userId: "user-id-two" }
      ])) as { conversation: { id: string } }
    ).conversation.id;

    // Action
    await deleteConversation(null, conversationId);
    const res = await getConversations(null);

    // Assert
    expect(res.conversations).toHaveLength(0);
  });
});

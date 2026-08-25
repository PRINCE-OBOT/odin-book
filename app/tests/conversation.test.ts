import { createComment, deleteComment } from "../lib/actions/comment";
import {
  createConversation,
  deleteConversation,
  getConversations
} from "../lib/actions/conversation.";
import { createMessage, getMessages } from "../lib/actions/message";
import { prisma } from "../lib/prisma";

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
      email: "john@example.com"
    }
  })
}));

vi.mock("@/app/lib/cloudinary", () => ({
  uploadToCloudinary: vi.fn().mockResolvedValue({
    secure_url: "http://foo.png"
  })
}));

vi.mock("next/cache", () => ({
  updateTag: vi.fn(),
  cacheTag: vi.fn()
}));

describe("Conversation", () => {
  beforeEach(async () => {
    await prisma.user.create({
      data: {
        id: "user-id",
        email: "john@example.com"
      }
    });
  });

  it.only("Should create a conversation for `user-id` and `user-id-two`, sending a total of two messages", async () => {
    // Arrange
    await prisma.user.create({
      data: {
        id: "user-id-two",
        email: "grace@example.com"
      }
    });

    const conversationId = (
      (await createConversation(null, [
        { userId: "user-id" },
        { userId: "user-id-two" }
      ])) as { conversation: { id: string } }
    ).conversation.id;

    const fn = await import("../lib/actions/message");
    await fn.createMessage(null, "foo", conversationId);

    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({
        user: {
          id: "user-id-two",
          email: "grace@example.com"
        }
      })
    }));

    vi.resetModules();

    const fn2 = await import("../lib/actions/message");
    await fn2.createMessage(null, "bar", conversationId);

    // Action
    const res = await getMessages(null, conversationId);
    const res2 = await getConversations(null);

    const conversation = (res2 as { conversations: Conversation[] })
      .conversations[0].conversation;

    const [participantOne, participantTwo] = conversation.participants;
    const messages = conversation.messages;

    // Assert
    expect(res.messages).toHaveLength(2);
    expect(messages[0].content).toBe("bar");
    expect(participantOne.userId).toBe("user-id");
    expect(participantTwo.userId).toBe("user-id-two");
  });

  it("Should return an empty conversation after deleting conversation", async () => {
    // Arrange
    await prisma.user.create({
      data: {
        id: "user-id-two",
        email: "grace@example.com"
      }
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

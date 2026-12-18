/**
 * Seed script for the Odin Book schema.
 *
 * Place at: prisma/seed.ts
 * Run:      npx tsx prisma/seed.ts --reset
 *
 * Needs:    npm i @faker-js/faker bcryptjs @prisma/adapter-pg pg dotenv
 *           npm i -D tsx
 *
 * Demo login: guest123@gmail.com  (username guest123, name "Guest User")
 * Password comes from the SEED_GUEST_PASSWORD env var (default "password123").
 * All other seeded users get random passwords nobody knows (safe for production).
 */
import "dotenv/config";
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
// Adjust this path if your generated client lives elsewhere
import { PrismaClient, NotificationType } from "./generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// ---------------------------------------------------------------- config
const CONFIG = {
  users: 30,
  postsPerUser: [2, 8] as [number, number],
  maxCommentsPerPost: 9,
  followsPerUser: [6, 16] as [number, number],
  conversations: 14,
  daysOfHistory: 120,
  // Change these if your app uses different strings for mediaType
  imageType: "image",
  videoType: "video",
  guestPassword: process.env.SEED_GUEST_PASSWORD ?? "password123",
};

faker.seed(42); // reproducible data; remove for fresh randomness each run

// ---------------------------------------------------------------- media
// Local files in public/seed/ created by prisma/download-media.ts.
// Counts must match download-media.ts. Set MEDIA_BASE_URL if files are hosted elsewhere.
const MEDIA_BASE = process.env.MEDIA_BASE_URL ?? "";
const MEDIA = { images: 40, covers: 12, avatarsPerGender: 15, videos: 6 };

const VIDEOS = Array.from(
  { length: MEDIA.videos },
  (_, i) => `${MEDIA_BASE}/seed/videos/video-${i + 1}.mp4`,
);

// Size args are ignored: the files are pre-sized by the download script
const imageUrl = (..._size: number[]) =>
  `${MEDIA_BASE}/seed/images/img-${rnd(1, MEDIA.images)}.jpg`;
const coverUrl = () => `${MEDIA_BASE}/seed/covers/cover-${rnd(1, MEDIA.covers)}.jpg`;
const avatarUrl = (sex: string) =>
  `${MEDIA_BASE}/seed/avatars/${sex === "male" ? "men" : "women"}-${rnd(1, MEDIA.avatarsPerGender)}.jpg`;

// ---------------------------------------------------------------- text bank
const HASHTAGS = [
  "#coding", "#webdev", "#typescript", "#react", "#nodejs", "#theodinproject",
  "#100DaysOfCode", "#travel", "#foodie", "#photography", "#fitness",
  "#music", "#gaming", "#weekend", "#goodvibes", "#nature", "#lagos",
  "#sunset", "#coffee", "#books",
];

const CAPTION_TEMPLATES = [
  () => `Just finished ${faker.hacker.ingverb()} my ${faker.hacker.noun()}. Feels so good! ${tag(2)}`,
  () => `${faker.lorem.sentence()} ${tag(2)}`,
  () => `${faker.lorem.sentences(2)} ${tag(1)}`,
  () => `Weekend plans: ${faker.lorem.words(4)}. What about you? ${tag(1)}`,
  () => `Can't believe it's already ${faker.date.weekday()}. ${faker.lorem.sentence()}`,
  () => `Hot take: ${faker.lorem.sentence()}`,
  () => `Day ${faker.number.int({ min: 3, max: 98 })} of learning something new. ${faker.lorem.sentence()} ${tag(2)}`,
  () => `${faker.lorem.sentence()} 😊`,
  () => `Throwback to ${faker.location.city()} 🌍 ${tag(2)}`,
  () => `Good morning everyone ☀️ ${faker.lorem.sentence()}`,
  () => `Anyone else obsessed with ${faker.commerce.productAdjective().toLowerCase()} ${faker.commerce.product().toLowerCase()}s lately? 😂`,
  () => `${faker.company.catchPhrase()}. Thoughts? 🤔`,
];

const COMMENT_BANK = [
  "This is awesome! 🔥", "Love this!", "Haha same 😂", "Great shot 📸",
  "Congrats!! 🎉", "Needed to see this today", "Wow, this is amazing",
  "Where was this taken?", "Totally agree with you", "This made my day 😊",
  "Can you share more details?", "Looks so good!", "Facts 💯", "Goals!",
  "Big respect 🙌", "I tried this last week and it worked great",
  "Nice one!", "You never miss 👏", "Following for more like this",
  "Honestly I didn't expect that 😅", "Lowkey jealous 😭",
  "Keep going, you're doing great", "This is so relatable",
];

const CHAT_BANK = [
  "Hey! How have you been?", "Long time, what's up?", "Did you see my latest post?",
  "Haha yes, loved it 😂", "We should catch up this weekend", "Sure, what time works?",
  "Saturday afternoon?", "Perfect, see you then", "Thanks for the follow!",
  "No problem 🙌", "Are you working on anything cool?", "Yeah, a side project actually",
  "Send me the link!", "Will do tonight", "That's awesome, congrats",
  "Lol that's hilarious", "Okay I'm heading out, talk later", "Sounds good 👍",
  "Happy to help anytime", "You're the best", "Let me know how it goes",
];

const BIOS = [
  () => `${faker.person.jobTitle()} • ${faker.location.city()} 📍`,
  () => `${faker.lorem.sentence({ min: 4, max: 8 })} ✨`,
  () => `${faker.hacker.phrase()}`,
  () => `Coffee ☕ | Code 💻 | ${faker.word.noun()}`,
  () => `${faker.person.jobTitle()}. ${faker.lorem.sentence({ min: 3, max: 6 })}`,
];

// ---------------------------------------------------------------- helpers
const now = new Date();
const startOfHistory = new Date(now.getTime() - CONFIG.daysOfHistory * 86_400_000);

const rnd = (min: number, max: number) => faker.number.int({ min, max });
const chance = (p: number) => Math.random() < p;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const sample = <T,>(arr: T[], n: number): T[] => faker.helpers.arrayElements(arr, Math.min(n, arr.length));
const dateBetween = (from: Date, to: Date) =>
  from >= to ? to : faker.date.between({ from, to });
const tag = (n: number) => sample(HASHTAGS, n).join(" ");
const chunk = <T,>(arr: T[], size = 1000): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};
async function insertAll<T>(rows: T[], fn: (batch: T[]) => Promise<unknown>) {
  for (const batch of chunk(rows)) await fn(batch);
}

// ---------------------------------------------------------------- main
async function main() {
  const reset = process.argv.includes("--reset");
  const force = process.argv.includes("--force");
  const dbUrl = process.env.DATABASE_URL ?? "";
  const isLocal = /localhost|127\.0\.0\.1/.test(dbUrl);

  // Safety: never wipe a non-local database unless explicitly forced
  if (reset && !isLocal && !force) {
    console.error(
      "Refusing to --reset a non-local database. If you really mean it, add --force.\n" +
        "This DELETES all users, posts, comments, etc.",
    );
    process.exit(1);
  }

  const existing = await prisma.user.count();

  if (existing > 0 && !reset) {
    console.error(`Database already has ${existing} users. Re-run with --reset to wipe and reseed.`);
    process.exit(1);
  }

  if (reset) {
    console.log("🧹 Clearing existing data…");
    await prisma.user.deleteMany(); // cascades to almost everything
    await prisma.conversation.deleteMany(); // conversations don't cascade from users
  }

  // ------------------------------------------------------------ users
  console.log("👤 Creating users…");
  const guestHash = await bcrypt.hash(CONFIG.guestPassword, 10);
  const otherHash = await bcrypt.hash(faker.internet.password({ length: 24 }), 10); // nobody can log in as these
  const usedUsernames = new Set<string>();

  const userRows = Array.from({ length: CONFIG.users }, (_, i) => {
    const sex = faker.person.sexType();
    const firstName = faker.person.firstName(sex);
    const lastName = faker.person.lastName();
    let username =
      i === 0
        ? "guest123"
        : faker.internet
            .username({ firstName, lastName })
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, "");
    while (usedUsernames.has(username)) username += rnd(1, 99);
    usedUsernames.add(username);

    const portrait = avatarUrl(sex);

    return {
      username,
      email: i === 0 ? "guest123@gmail.com" : `${username}@example.com`,
      name: i === 0 ? "Guest User" : `${firstName} ${lastName}`,
      bio: chance(0.9) ? pick(BIOS)() : null,
      profileImgUrl: portrait,
      image: portrait,
      coverImgUrl: coverUrl(),
      passwordHash: i === 0 ? guestHash : otherHash,
      emailVerified: new Date(),
      createdAt: dateBetween(
        new Date(startOfHistory.getTime() - 60 * 86_400_000),
        startOfHistory,
      ),
    };
  });

  await prisma.user.createMany({ data: userRows });
  const users = await prisma.user.findMany({ select: { id: true, createdAt: true, name: true } });
  const userIds = users.map((u) => u.id);
  const guestId = users.find((u) => u.name === "Guest User")!.id;
  // "influencers" get more follows/likes. The guest account is one so its feed looks busy.
  const popular = [guestId, ...sample(userIds.filter((id) => id !== guestId), 5)];

  await prisma.unseenNotificationCount.createMany({
    data: userIds.map((userId) => ({ userId, count: 0 })),
  });

  // ------------------------------------------------------------ follows
  console.log("🤝 Creating follows…");
  const followSet = new Set<string>();
  const followRows: { followerId: string; followingId: string; createdAt: Date }[] = [];
  const addFollow = (followerId: string, followingId: string) => {
    const key = `${followerId}:${followingId}`;
    if (followerId === followingId || followSet.has(key)) return;
    followSet.add(key);
    followRows.push({
      followerId,
      followingId,
      createdAt: dateBetween(startOfHistory, now),
    });
  };
  for (const uid of userIds) {
    for (const p of popular) if (chance(0.7)) addFollow(uid, p);
    for (const other of sample(userIds, rnd(...CONFIG.followsPerUser))) addFollow(uid, other);
  }
  await insertAll(followRows, (data) => prisma.follow.createMany({ data }));

  // ------------------------------------------------------------ posts
  console.log("📝 Creating posts…");
  const postRows: {
    authorId: string;
    caption: string | null;
    mediaUrl: string | null;
    mediaType: string | null;
    createdAt: Date;
  }[] = [];

  // "Creators" post lots of photos and short videos
  const creators = sample(userIds.filter((id) => id !== guestId), 8);

  for (const u of users) {
    const isGuest = u.id === guestId;
    const isCreator = creators.includes(u.id);
    const count = isGuest
      ? 12
      : rnd(...CONFIG.postsPerUser) + (popular.includes(u.id) ? 4 : 0) + (isCreator ? 4 : 0);
    const videoP = isCreator ? 0.4 : 0.1;
    const imageP = isCreator ? 0.45 : 0.4;

    for (let i = 0; i < count; i++) {
      let kind: "image" | "video" | "text";
      if (isGuest && i < 5) {
        // guarantee the guest account shows photos AND videos
        kind = (["image", "video", "image", "video", "image"] as const)[i];
      } else {
        const r = Math.random();
        kind = r < videoP ? "video" : r < videoP + imageP ? "image" : "text";
      }
      let mediaUrl: string | null = null;
      let mediaType: string | null = null;
      if (kind === "image") {
        mediaUrl = imageUrl();
        mediaType = CONFIG.imageType;
      } else if (kind === "video") {
        mediaUrl = pick(VIDEOS);
        mediaType = CONFIG.videoType;
      }
      const caption = mediaUrl && chance(0.1) ? null : pick(CAPTION_TEMPLATES)();
      postRows.push({
        authorId: u.id,
        caption,
        mediaUrl,
        mediaType,
        createdAt: dateBetween(new Date(Math.max(u.createdAt.getTime(), startOfHistory.getTime())), now),
      });
    }
  }
  const posts = (
    await Promise.all(
      chunk(postRows).map((data) =>
        prisma.post.createManyAndReturn({ data, select: { id: true, authorId: true, createdAt: true } }),
      ),
    )
  ).flat();

  // ------------------------------------------------------------ comments
  console.log("💬 Creating comments…");
  const commentRows: {
    content: string;
    authorId: string;
    postId: string;
    commentMediaUrl: string | null;
    commentMediaType: string | null;
    createdAt: Date;
  }[] = [];

  for (const post of posts) {
    const popularity = popular.includes(post.authorId) ? 1.8 : 1;
    const n = Math.min(
      CONFIG.maxCommentsPerPost * 2,
      Math.round(rnd(0, CONFIG.maxCommentsPerPost) * popularity * Math.random() * 1.5),
    );
    for (let i = 0; i < n; i++) {
      const hasImage = chance(0.12);
      commentRows.push({
        content: hasImage && chance(0.4) ? pick(["😂😂", "Look at this!", "My reaction 👇", "Me right now"]) : pick(COMMENT_BANK),
        authorId: pick(userIds),
        postId: post.id,
        commentMediaUrl: hasImage ? imageUrl(800, 600) : null,
        commentMediaType: hasImage ? CONFIG.imageType : null,
        createdAt: dateBetween(post.createdAt, now),
      });
    }
  }
  const comments = (
    await Promise.all(
      chunk(commentRows).map((data) =>
        prisma.comment.createManyAndReturn({
          data,
          select: { id: true, authorId: true, postId: true, createdAt: true },
        }),
      ),
    )
  ).flat();
  const postById = new Map(posts.map((p) => [p.id, p]));

  // ------------------------------------------------------------ likes
  console.log("❤️  Creating likes…");
  type Event = {
    from_id: string;
    to_id: string;
    type: NotificationType;
    postId?: string;
    commentId?: string;
    at: Date;
  };
  const events: Event[] = [];

  const postLikeRows: { authorId: string; postId: string }[] = [];
  for (const post of posts) {
    const base = popular.includes(post.authorId) ? 0.6 : 0.35;
    const rate = Math.random() ** 2 * base + 0.03;
    const likers = userIds.filter((id) => id !== post.authorId && chance(rate));
    for (const authorId of likers) {
      postLikeRows.push({ authorId, postId: post.id });
      events.push({
        from_id: authorId,
        to_id: post.authorId,
        type: NotificationType.POST_LIKE,
        postId: post.id,
        at: dateBetween(post.createdAt, now),
      });
    }
  }
  await insertAll(postLikeRows, (data) => prisma.postLike.createMany({ data }));

  const commentLikeRows: { authorId: string; commentId: string }[] = [];
  for (const c of comments) {
    if (!chance(0.35)) continue;
    for (const authorId of sample(userIds.filter((id) => id !== c.authorId), rnd(1, 5))) {
      commentLikeRows.push({ authorId, commentId: c.id });
      events.push({
        from_id: authorId,
        to_id: c.authorId,
        type: NotificationType.COMMENT_LIKE,
        postId: c.postId,
        commentId: c.id,
        at: dateBetween(c.createdAt, now),
      });
    }
  }
  await insertAll(commentLikeRows, (data) => prisma.commentLike.createMany({ data }));

  // comment notifications (to the post author)
  for (const c of comments) {
    const post = postById.get(c.postId)!;
    events.push({
      from_id: c.authorId,
      to_id: post.authorId,
      type: NotificationType.COMMENT,
      postId: c.postId,
      commentId: c.id,
      at: c.createdAt,
    });
  }

  // follow notifications
  for (const f of followRows) {
    events.push({ from_id: f.followerId, to_id: f.followingId, type: NotificationType.FOLLOW, at: f.createdAt });
  }

  // ------------------------------------------------------------ reposts & bookmarks
  console.log("🔁 Creating reposts & bookmarks…");
  const repostRows: { authorId: string; postId: string; createdAt: Date }[] = [];
  for (const post of posts) {
    if (!chance(0.18)) continue;
    for (const authorId of sample(userIds.filter((id) => id !== post.authorId), rnd(1, 3))) {
      repostRows.push({ authorId, postId: post.id, createdAt: dateBetween(post.createdAt, now) });
    }
  }
  await insertAll(repostRows, (data) => prisma.repost.createMany({ data }));

  const bookmarkRows: { authorId: string; postId: string; createdAt: Date }[] = [];
  for (const uid of userIds) {
    for (const post of sample(posts.filter((p) => p.authorId !== uid), rnd(3, 10))) {
      bookmarkRows.push({ authorId: uid, postId: post.id, createdAt: dateBetween(post.createdAt, now) });
    }
  }
  await insertAll(bookmarkRows, (data) => prisma.bookmark.createMany({ data }));

  // ------------------------------------------------------------ notifications
  console.log("🔔 Creating notifications…");
  const cutoff = now.getTime() - 3 * 86_400_000; // older than 3 days are mostly "opened"
  const notifRows = events
    .filter((e) => e.from_id !== e.to_id)
    .map((e) => ({
      from_id: e.from_id,
      to_id: e.to_id,
      type: e.type,
      postId: e.postId ?? null,
      commentId: e.commentId ?? null,
      createdAt: e.at,
      opened: e.at.getTime() < cutoff ? chance(0.95) : chance(0.3),
    }));
  await insertAll(notifRows, (data) => prisma.notification.createMany({ data }));

  const unseen = new Map<string, number>();
  for (const n of notifRows) if (!n.opened) unseen.set(n.to_id, (unseen.get(n.to_id) ?? 0) + 1);
  await Promise.all(
    [...unseen].map(([userId, count]) =>
      prisma.unseenNotificationCount.update({ where: { userId }, data: { count } }),
    ),
  );

  // ------------------------------------------------------------ conversations
  console.log("✉️  Creating conversations…");
  const pairSet = new Set<string>();
  // make sure the demo user has a few chats
  const demoId = guestId;
  const pairs: [string, string][] = [];
  const tryPair = (a: string, b: string) => {
    const key = [a, b].sort().join(":");
    if (a === b || pairSet.has(key)) return;
    pairSet.add(key);
    pairs.push([a, b]);
  };
  sample(userIds, 4).forEach((o) => tryPair(demoId, o));
  while (pairs.length < CONFIG.conversations) tryPair(pick(userIds), pick(userIds));

  for (const [a, b] of pairs) {
    const convo = await prisma.conversation.create({
      data: {
        createdAt: dateBetween(startOfHistory, now),
        participants: { create: [{ userId: a }, { userId: b }] },
      },
    });
    const total = rnd(4, 22);
    let t = convo.createdAt;
    const messages = Array.from({ length: total }, (_, i) => {
      t = new Date(t.getTime() + rnd(1, 90) * 60_000);
      if (t > now) t = new Date(now.getTime() - (total - i) * 1000);
      const senderId = chance(0.55) ? (i % 2 === 0 ? a : b) : pick([a, b]);
      return {
        conversationId: convo.id,
        senderId,
        content: pick(CHAT_BANK),
        createdAt: t,
      };
    });
    await prisma.message.createMany({ data: messages });
  }

  // ------------------------------------------------------------ summary
  console.log("\n✅ Seed complete");
  console.table({
    users: userIds.length,
    follows: followRows.length,
    posts: posts.length,
    "posts w/ media": postRows.filter((p) => p.mediaUrl).length,
    comments: comments.length,
    "comments w/ images": commentRows.filter((c) => c.commentMediaUrl).length,
    postLikes: postLikeRows.length,
    commentLikes: commentLikeRows.length,
    reposts: repostRows.length,
    bookmarks: bookmarkRows.length,
    notifications: notifRows.length,
    conversations: pairs.length,
  });
  console.log(`\nLogin with guest123@gmail.com / ${CONFIG.guestPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

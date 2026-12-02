type SkeletonProps = {
  /** Number of repeated rows to render. */
  count?: number;
  /** Optional className for the outer wrapper. */
  className?: string;
};

const pulse = "animate-pulse bg-[#e5e7eb] dark:bg-[#2f3336]";
const line = (width: string, height = "h-3") =>
  `${pulse} ${height} ${width} rounded-full`;

function Avatar({
  size = "h-10 w-10",
  className = ""
}: {
  size?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`${pulse} ${size} shrink-0 rounded-full ${className}`}
    />
  );
}


export function PostSkeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full px-4 py-3 dark:border-[#2f3336] ${className} max-w-tablet m-auto`}
    >
      <div className="flex gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center gap-2">
            <div className={line("w-28", "h-3.5")} />
            <div className={line("w-20", "h-3")} />
            <div className={line("w-8", "h-3")} />
          </div>

          <div className="space-y-2">
            <div className={line("w-[94%]")} />
            <div className={line("w-[68%]")} />
          </div>

          <div className={`${pulse} mt-3 aspect-video w-full rounded-2xl`} />

          <div className="mt-3 flex max-w-106.25 items-center justify-between px-1">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className={`${pulse} h-4 w-4 rounded-full`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PostListSkeleton({ count = 4, className = "" }: SkeletonProps) {
  return (
    <div className={`${className} max-w-tablet m-auto`}>
      {Array.from({ length: count }).map((_, index) => (
        <PostSkeleton key={index} />
      ))}
    </div>
  );
}

/** X profile header placeholder: banner, overlapping avatar, bio and tabs. */
export function ProfileSkeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full ${className} max-w-tablet m-auto`}
    >
      <div className={`${pulse} h-32 w-full sm:h-48`} />

      <div className="px-4 pb-3">
        <div className="flex items-start justify-between">
          <Avatar
            size="h-20 w-20 sm:h-32 sm:w-32"
            className="-mt-10 border-4 border-faint-lg dark:border-black"
          />
          <div className={`${pulse} mt-3 h-9 w-24 rounded-full`} />
        </div>

        <div className="mt-3 space-y-2">
          <div className={line("w-36", "h-4")} />
          <div className={line("w-24", "h-3")} />
          <div className="space-y-2 pt-1">
            <div className={line("w-[88%]")} />
            <div className={line("w-[58%]")} />
          </div>
          <div className="flex gap-5 pt-1">
            <div className={line("w-20")} />
            <div className={line("w-20")} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 border-b border-[#eff3f4] px-2 pt-4 dark:border-[#2f3336]">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex justify-center pb-3">
            <div className={line("w-14")} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** One notification row, useful on its own or inside NotificationListSkeleton. */
function NotificationCardSkeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex gap-3 border-b border-[#eff3f4] px-4 py-4 dark:border-[#2f3336] ${className}`}
    >
      <div className="flex w-7 shrink-0 justify-center pt-1">
        <div className={`${pulse} h-5 w-5 rounded-full`} />
      </div>
      <Avatar size="h-10 w-10" />
      <div className="min-w-0 flex-1 space-y-2 pt-1">
        <div className={line("w-[78%]")} />
        <div className={line("w-[94%]")} />
        <div className={line("w-[48%]")} />
      </div>
    </div>
  );
}

export function NotificationListSkeleton({
  count = 4,
  className = ""
}: SkeletonProps) {
  return (
    <div className={`${className} max-w-tablet m-auto`}>
      {Array.from({ length: count }).map((_, index) => (
        <NotificationCardSkeleton key={index} />
      ))}
    </div>
  );
}

/** One direct-message conversation row. */
export function ChatCardSkeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex w-full items-center gap-3 px-4 py-3 ${className}`}
    >
      <Avatar size="h-12 w-12" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div className={line("w-32", "h-3.5")} />
          <div className={line("w-10", "h-2.5")} />
        </div>
        <div className={line("w-[82%]", "h-3")} />
      </div>
    </div>
  );
}

export function ChatListSkeleton({ count = 6, className = "" }: SkeletonProps) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <ChatCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function CommentSkeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full border-b border-[#eff3f4] px-4 py-3 dark:border-[#2f3336]  max-w-tablet m-auto ${className}`}
    >
      <div className="flex gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center gap-2">
            <div className={line("w-28", "h-3.5")} />
            <div className={line("w-20", "h-3")} />
            <div className={line("w-8", "h-3")} />
          </div>

          <div className="space-y-2">
            <div className={line("w-[94%]")} />
            <div className={line("w-[68%]")} />
          </div>

          <div className="mt-3 flex max-w-[425px] items-center justify-between px-1">
            {Array.from({ length: 1 }).map((_, index) => (
              <div key={index} className={`${pulse} h-4 w-4 rounded-full`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CommentListSkeleton({
  count = 4,
  className = ""
}: SkeletonProps) {
  return (
    <div className={`${className} max-w-tablet m-auto`}>
      {Array.from({ length: count }).map((_, index) => (
        <CommentSkeleton key={index} />
      ))}
    </div>
  );
}

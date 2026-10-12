"use client";

import { useRouter } from "next/navigation";

export function ComingSoonContent() {
  const router = useRouter();

  function handleClick() {
    router.back();
  }

  return (
    <div onClick={handleClick} className="absolute inset-0 bg-black/70 flex items-center justify-center">
        <div className="font-bold text-pri">Feature Coming Soon...</div>
    </div>
  );
}

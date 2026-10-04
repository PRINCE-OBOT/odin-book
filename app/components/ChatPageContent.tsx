"use client";

import { ProfileImg } from "./Ui";

function ChatCard() {
  return (
    <div className="flex gap-x-2">
      <div>
        <ProfileImg profileImgUrl={`/hero_page_image.jpg`} />
      </div>
      <div className="flex-1">
        <div>Wisdom</div>
        <div className="text-faint">Preview</div>
      </div>
      <div className="text-faint">3w</div>
    </div>
  );
}

function ChatList() {
  return (
    <div className="flex flex-col gap-y-2">
      {[1, 2].map((chat, index) => (
        <ChatCard key={index} />
      ))}
    </div>
  );
}

export function ChatPageContent() {
  return (
    <div className="pt-30">
      <ChatList />
    </div>
  );
}

"use client";

import { useActionState } from "react";
import { createPost } from "../lib/actions/auth/post";

export function PostForm() {
  const [state, action, pending] = useActionState(createPost, null);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        console.log(e)
      }}
    >
      <input type="text" name="caption" placeholder="Caption" />
      <input type="file" name="media" accept="image/*" />
      <button type="submit">Create Post {pending ? "..." : "Submit"}</button>
      {/* <p>{state}</p> */}
    </form>
  );
}

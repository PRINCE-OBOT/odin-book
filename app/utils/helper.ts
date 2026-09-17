export const LOGGED_IN_MSG = "You must be logged in";

export const postKeys = {
  all: ["posts"] as const,

  home: () => [...postKeys.all, "home"] as const,

  detail: (id: string) =>
    [...postKeys.all, "detail", id] as const,
};
import PostDetailPage from "../../posts/[postId]/page";

export default function PostDetailIntercept({
  params
}: {
  params: { postId: string };
}) {
  return <PostDetailPage params={params} />;
}

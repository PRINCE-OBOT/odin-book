import PostDetailPage from "../../../posts/[postId]/page";

export default function PostDetailModal() {
  return (
    <div className="fixed inset-0 bg-black">
      <PostDetailPage />
    </div>
  );
}

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div>
      <div className="pt-2 grid grid-cols-[max-content_1fr_max-content] items-center flex-1">
        <Link href="/" className="pl-4 pr-8">
          {" "}
          <ArrowLeft />
        </Link>
        <div>
          <div className="text-black font-bold">Not found</div>
        </div>
      </div>

      <div className="flex justify-center flex-col items-center gap-y-4 pt-40">
        <p className="text-faint text-center">
          Hmm... this page doesn't exist. Try searching for something else.
        </p>
        <Link href="/" className="text-black font-bold p-2 bg-pri rounded-2xl">
          Search
        </Link>
      </div>
    </div>
  );
}

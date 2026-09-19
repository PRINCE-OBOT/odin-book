import { ProfileImg } from "@/app/components/Ui";
import { obj } from "@/app/page";
import { ArrowLeft } from "lucide-react";

function Header() {
  return (
    <div className="flex items-center gap-x-4">
      <button>
        <ArrowLeft />
      </button>
      <h2>Post</h2>
    </div>
  );
}

export default function PostDetailPage() {
  return (
    <div className="pt-4">
      <Header />
      <div className="pt-8">
        <div className="flex gap-x-2">
          <ProfileImg profileImgUrl ="/shoe_belt_trouser.jpg"/>
          <div>
            <div>{obj.author.name}</div>
            <div className="text-faint">{obj.author.username}</div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

import { CloseBackdrop } from "@/app/components/Ui";
import MessageOptionsPage from "../../../options/[messageId]/page";

export default function MessageOptionsPageModal({
  params
}: {
  params: Promise<{ messageId: string }>;
}) {
  return (
    <div className="absolute inset-0">
      <CloseBackdrop />
      <MessageOptionsPage params={params} />
    </div>
  );
}

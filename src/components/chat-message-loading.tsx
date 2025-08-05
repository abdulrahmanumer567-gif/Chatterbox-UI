import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot } from "lucide-react";

export function ChatMessageLoading() {
  return (
    <div className="flex items-start gap-4 animate-fade-in">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback className="bg-primary text-primary-foreground">
          <Bot size={20} />
        </AvatarFallback>
      </Avatar>
      <div className="max-w-[75%] w-full rounded-lg p-3 shadow-sm bg-card space-y-2">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

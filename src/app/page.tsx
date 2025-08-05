import { ChatInterface } from "@/components/chat-interface";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-3xl h-[90vh] flex flex-col shadow-2xl">
        <CardHeader className="border-b">
          <CardTitle>Chatterbox UI</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1">
            <ChatInterface />
        </CardContent>
      </Card>
    </main>
  );
}

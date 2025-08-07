
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, History, PlusSquare } from "lucide-react";
import { ChatMessage, type ChatMessageProps } from "./chat-message";
import { getAiResponse } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { ChatMessageLoading } from "./chat-message-loading";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { summarizeChatHistory } from "@/ai/flows/summarize-chat-history";


export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessageProps[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const userInput = input.trim();
    if (!userInput) return;

    setIsLoading(true);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userInput }]);

    const result = await getAiResponse({ userInput });

    if (result.error || !result.response) {
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: result.error || "Failed to get a response from the AI.",
      });
       setMessages(prev => prev.slice(0, -1)); // Remove user message on failure
    } else {
      setMessages((prev) => [...prev, { role: "model", content: result.response! }]);
    }
    
    setIsLoading(false);
  };
  
  const handleViewHistory = async () => {
    setIsSummarizing(true);
    setSummary("");
    
    const chatHistory = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');
    
    try {
      const result = await summarizeChatHistory({ chatHistory });
      setSummary(result.summary);
    } catch (error) {
      setSummary("Failed to generate summary.");
    }
    
    setShowSummary(true);
    setIsSummarizing(false);
  };

  const handleNewChat = () => {
    setMessages([]);
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        // The form attribute is not available on KeyboardEvent's currentTarget
        const form = (e.target as HTMLTextAreaElement).form;
        if(form) {
            handleSubmit(new (window as any).SubmitEvent("submit", { submitter: form }));
        }
    }
  };

  return (
    <div className="flex flex-col h-full">
       <AlertDialog open={showSummary} onOpenChange={setShowSummary}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Chat Summary</AlertDialogTitle>
            <AlertDialogDescription>
              {isSummarizing ? "Generating summary..." : summary}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowSummary(false)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6 pr-4">
          {messages.map((msg, index) => (
            <ChatMessage key={index} role={msg.role} content={msg.content} />
          ))}
          {isLoading && <ChatMessageLoading />}
        </div>
        <div ref={messagesEndRef} />
      </ScrollArea>
      <div className="p-4 bg-card border-t">
        <form onSubmit={handleSubmit} className="flex items-center gap-4">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="resize-none"
            rows={1}
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || !input.trim()} aria-label="Send message">
            {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
           <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={handleViewHistory}
            disabled={isSummarizing || messages.length === 0}
            aria-label="View chat history"
          >
            {isSummarizing ? <Loader2 className="animate-spin" /> : <History />}
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={handleNewChat}
            disabled={messages.length === 0}
            aria-label="Start new chat"
          >
            <PlusSquare />
          </Button>
        </form>
      </div>
    </div>
  );
}

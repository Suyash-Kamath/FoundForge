import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { MessageSquare, Send, ArrowLeft, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { Message, Item } from "@shared/schema";

interface ConversationGroup {
  itemId: number;
  item?: Item;
  messages: Message[];
  lastMessage: Message;
  unreadCount: number;
}

export default function MessagesPage() {
  const { toast } = useToast();
  const [selectedConversation, setSelectedConversation] = useState<ConversationGroup | null>(null);
  const [newMessage, setNewMessage] = useState("");

  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { itemId: number; content: string }) => {
      return await apiRequest("POST", "/api/messages", {
        itemId: data.itemId,
        content: data.content,
        senderType: "owner",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setNewMessage("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const conversations: ConversationGroup[] = Object.values(
    messages.reduce((acc, message) => {
      const itemId = message.itemId;
      if (!acc[itemId]) {
        acc[itemId] = {
          itemId,
          item: items.find((i) => i.id === itemId),
          messages: [],
          lastMessage: message,
          unreadCount: 0,
        };
      }
      acc[itemId].messages.push(message);
      if (!message.isRead && message.senderType === "finder") {
        acc[itemId].unreadCount++;
      }
      if (new Date(message.createdAt!) > new Date(acc[itemId].lastMessage.createdAt!)) {
        acc[itemId].lastMessage = message;
      }
      return acc;
    }, {} as Record<number, ConversationGroup>)
  ).sort((a, b) => new Date(b.lastMessage.createdAt!).getTime() - new Date(a.lastMessage.createdAt!).getTime());

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;
    sendMessageMutation.mutate({
      itemId: selectedConversation.itemId,
      content: newMessage,
    });
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Messages</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6" data-testid="text-messages-title">Messages</h1>
        <div className="text-center py-16">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Messages Yet</h3>
          <p className="text-muted-foreground">
            When someone scans your QR code and sends a message, it will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 h-[calc(100vh-4rem)]">
      <div className="flex h-full gap-6">
        <div className={`w-full md:w-80 flex-shrink-0 ${selectedConversation ? 'hidden md:block' : ''}`}>
          <h1 className="text-2xl font-bold mb-4" data-testid="text-messages-title">Messages</h1>
          <ScrollArea className="h-[calc(100%-3rem)]">
            <div className="space-y-2 pr-4">
              {conversations.map((conv) => (
                <Card
                  key={conv.itemId}
                  className={`cursor-pointer hover-elevate ${
                    selectedConversation?.itemId === conv.itemId ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedConversation(conv)}
                  data-testid={`conversation-${conv.itemId}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        {conv.item?.imageUrl ? (
                          <img src={conv.item.imageUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <Package className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium truncate">{conv.item?.name || `Item #${conv.itemId}`}</p>
                          {conv.unreadCount > 0 && (
                            <Badge className="bg-primary text-primary-foreground text-xs">{conv.unreadCount}</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {conv.lastMessage.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(conv.lastMessage.createdAt!), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {selectedConversation ? (
          <Card className="flex-1 flex flex-col">
            <CardHeader className="border-b px-6 py-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setSelectedConversation(null)}
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  {selectedConversation.item?.imageUrl ? (
                    <img 
                      src={selectedConversation.item.imageUrl} 
                      alt="" 
                      className="w-full h-full object-cover rounded-lg" 
                    />
                  ) : (
                    <Package className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <CardTitle className="text-lg">
                    {selectedConversation.item?.name || `Item #${selectedConversation.itemId}`}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Conversation with finder
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0 flex flex-col">
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                  {selectedConversation.messages
                    .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime())
                    .map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderType === 'owner' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                            message.senderType === 'owner'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.senderType === 'owner' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                          }`}>
                            {formatDistanceToNow(new Date(message.createdAt!), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </ScrollArea>
              <form onSubmit={handleSendMessage} className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1"
                    data-testid="input-message"
                  />
                  <Button 
                    type="submit" 
                    disabled={!newMessage.trim() || sendMessageMutation.isPending}
                    data-testid="button-send-message"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center text-muted-foreground">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a conversation to view messages</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

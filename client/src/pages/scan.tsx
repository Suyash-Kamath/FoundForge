import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { 
  Mail, 
  Phone, 
  MessageSquare, 
  MapPin, 
  Truck, 
  DollarSign,
  QrCode,
  Shield,
  AlertCircle,
  Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/theme-toggle";

interface ScanPageData {
  item: {
    id: number;
    name: string;
    description?: string;
    category?: string;
    imageUrl?: string;
    recoveryMessage?: string;
    estimatedValue?: string;
  };
  owner: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    pickupAddress?: string;
    showEmail: boolean;
    showPhone: boolean;
    showAddress: boolean;
    privacyMode: string;
  };
  qrCode: string;
}

export default function ScanPage() {
  const { code } = useParams<{ code: string }>();
  const { toast } = useToast();
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false);
  const [isTipDialogOpen, setIsTipDialogOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [finderSessionId, setFinderSessionId] = useState("");

  useEffect(() => {
    let sessionId = localStorage.getItem("finder_session_id");
    if (!sessionId) {
      sessionId = `finder_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      localStorage.setItem("finder_session_id", sessionId);
    }
    setFinderSessionId(sessionId);
  }, []);

  const { data, isLoading, error } = useQuery<ScanPageData>({
    queryKey: ["/api/scan", code],
    enabled: !!code,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest("POST", `/api/scan/${code}/message`, {
        content,
        finderSessionId,
      });
    },
    onSuccess: () => {
      setIsMessageDialogOpen(false);
      setMessage("");
      toast({
        title: "Message Sent",
        description: "The owner has been notified and will respond soon.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const requestDeliveryMutation = useMutation({
    mutationFn: async (address: string) => {
      return await apiRequest("POST", `/api/scan/${code}/delivery`, {
        pickupAddress: address,
        finderSessionId,
      });
    },
    onSuccess: () => {
      setIsDeliveryDialogOpen(false);
      setPickupAddress("");
      toast({
        title: "Delivery Requested",
        description: "The owner will arrange for pickup. Thank you!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to request delivery. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <QrCode className="w-16 h-16 mx-auto mb-4 animate-pulse text-primary" />
          <p className="text-muted-foreground">Loading item information...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b py-4 px-6">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <QrCode className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">LostAndFoundQR</span>
            </div>
            <ThemeToggle />
          </div>
        </header>
        
        <div className="max-w-2xl mx-auto p-6 text-center py-16">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-destructive opacity-70" />
          <h1 className="text-2xl font-bold mb-2">Invalid QR Code</h1>
          <p className="text-muted-foreground mb-6">
            This QR code is not valid or has been deactivated. 
            If you believe this is an error, please try scanning again.
          </p>
          <Button variant="outline" asChild>
            <a href="/">Learn about LostAndFoundQR</a>
          </Button>
        </div>
      </div>
    );
  }

  const { item, owner } = data;
  const isPrivate = owner.privacyMode === "private";
  const suggestedTip = item.estimatedValue 
    ? (parseFloat(item.estimatedValue) * 0.05).toFixed(2) 
    : "5.00";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b py-4 px-6 sticky top-0 bg-background/80 backdrop-blur-lg z-10">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <QrCode className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">LostAndFoundQR</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6 pb-32 space-y-6">
        {item.imageUrl && (
          <div className="relative aspect-video rounded-xl overflow-hidden bg-muted">
            <img 
              src={item.imageUrl} 
              alt={item.name} 
              className="w-full h-full object-cover"
            />
            <Badge className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm">
              {item.category || "Item"}
            </Badge>
          </div>
        )}

        <div className="space-y-2">
          <h1 className="text-3xl font-bold" data-testid="text-item-name">{item.name}</h1>
          {item.description && (
            <p className="text-muted-foreground text-lg">{item.description}</p>
          )}
        </div>

        {item.recoveryMessage && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <p className="text-sm">{item.recoveryMessage}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Contact the Owner
            </CardTitle>
            <CardDescription>
              Thank you for finding this item! Please contact the owner to arrange its return.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isPrivate && owner.showEmail && owner.email && (
              <a 
                href={`mailto:${owner.email}?subject=Found your ${item.name}`}
                className="flex items-center gap-4 p-4 rounded-lg border hover-elevate"
                data-testid="link-email-owner"
              >
                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Mail className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">{owner.email}</p>
                </div>
              </a>
            )}

            {!isPrivate && owner.showPhone && owner.phone && (
              <a 
                href={`tel:${owner.phone}`}
                className="flex items-center gap-4 p-4 rounded-lg border hover-elevate"
                data-testid="link-call-owner"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <Phone className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium">Phone</p>
                  <p className="text-sm text-muted-foreground">{owner.phone}</p>
                </div>
              </a>
            )}

            {!isPrivate && owner.showPhone && owner.phone && (
              <a 
                href={`https://wa.me/${owner.phone.replace(/\D/g, '')}?text=Hi! I found your ${encodeURIComponent(item.name)}.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-lg border hover-elevate"
                data-testid="link-whatsapp-owner"
              >
                <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">WhatsApp</p>
                  <p className="text-sm text-muted-foreground">Send a message</p>
                </div>
              </a>
            )}

            <button 
              onClick={() => setIsMessageDialogOpen(true)}
              className="flex items-center gap-4 p-4 rounded-lg border hover-elevate w-full text-left"
              data-testid="button-in-app-message"
            >
              <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="font-medium">In-App Message</p>
                <p className="text-sm text-muted-foreground">Send a secure message through our platform</p>
              </div>
            </button>

            {!isPrivate && owner.showAddress && owner.pickupAddress && (
              <>
                <Separator />
                <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
                  <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium mb-1">Preferred Pickup Location</p>
                    <p className="text-sm text-muted-foreground">{owner.pickupAddress}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Can't Meet in Person?</CardTitle>
            <CardDescription>
              Request a delivery and the owner will arrange for pickup.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => setIsDeliveryDialogOpen(true)}
              data-testid="button-request-delivery"
            >
              <Truck className="w-4 h-4 mr-2" />
              Request Delivery Pickup
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              Reward for Returning
            </CardTitle>
            <CardDescription>
              The owner may offer a tip to thank you for returning their item.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4">
              <p className="text-3xl font-bold text-emerald-600">${suggestedTip}</p>
              <p className="text-sm text-muted-foreground mt-1">Suggested tip (5% of item value)</p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground pt-4">
          <p>Protected by <span className="font-semibold text-foreground">LostAndFoundQR</span></p>
          <p className="mt-1">
            <a href="/" className="underline">Learn how to protect your valuables</a>
          </p>
        </div>
      </main>

      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send a Message</DialogTitle>
            <DialogDescription>
              Your message will be sent securely to the owner. They will receive a notification.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="message">Your Message</Label>
              <Textarea
                id="message"
                placeholder="Hi! I found your item and would like to return it..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-2"
                rows={4}
                data-testid="input-finder-message"
              />
            </div>
            <Button
              className="w-full"
              onClick={() => sendMessageMutation.mutate(message)}
              disabled={!message.trim() || sendMessageMutation.isPending}
              data-testid="button-send-finder-message"
            >
              {sendMessageMutation.isPending ? "Sending..." : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeliveryDialogOpen} onOpenChange={setIsDeliveryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Delivery Pickup</DialogTitle>
            <DialogDescription>
              Enter the location where the item can be picked up. The owner will arrange for a courier.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="pickup">Pickup Address</Label>
              <Textarea
                id="pickup"
                placeholder="Enter the full address for pickup..."
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                className="mt-2"
                rows={3}
                data-testid="input-pickup-address"
              />
            </div>
            <Button
              className="w-full"
              onClick={() => requestDeliveryMutation.mutate(pickupAddress)}
              disabled={!pickupAddress.trim() || requestDeliveryMutation.isPending}
              data-testid="button-submit-delivery"
            >
              {requestDeliveryMutation.isPending ? "Submitting..." : (
                <>
                  <Truck className="w-4 h-4 mr-2" />
                  Submit Request
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

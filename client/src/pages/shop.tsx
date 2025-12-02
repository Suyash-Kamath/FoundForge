import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ShoppingCart, Check, Minus, Plus, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

const stickerPacks = [
  {
    id: "starter",
    name: "Starter Pack",
    quantity: 5,
    price: 9.99,
    description: "Perfect for individuals",
    features: ["5 QR stickers", "Standard designs", "Free shipping"],
    popular: false,
  },
  {
    id: "family",
    name: "Family Bundle",
    quantity: 15,
    price: 24.99,
    description: "Protect the whole family",
    features: ["15 QR stickers", "Premium designs", "Priority shipping", "Gift box"],
    popular: true,
  },
  {
    id: "business",
    name: "Business Pro",
    quantity: 100,
    price: 99.99,
    description: "For teams and enterprises",
    features: ["100 QR stickers", "Custom branding", "Bulk discount", "Dedicated support"],
    popular: false,
  },
];

const stickerDesigns = [
  { id: "minimalist", name: "Minimalist", description: "Clean and simple" },
  { id: "colorful", name: "Colorful", description: "Vibrant and eye-catching" },
  { id: "premium", name: "Premium", description: "Elegant gold finish", extra: 2.00 },
];

const materials = [
  { id: "standard", name: "Standard", description: "Durable paper" },
  { id: "waterproof", name: "Waterproof", description: "Weather resistant", extra: 1.00 },
  { id: "vinyl", name: "Heavy Duty Vinyl", description: "Maximum durability", extra: 2.00 },
];

export default function ShopPage() {
  const { toast } = useToast();
  const [selectedPack, setSelectedPack] = useState<typeof stickerPacks[0] | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [design, setDesign] = useState("minimalist");
  const [material, setMaterial] = useState("standard");
  const [shippingAddress, setShippingAddress] = useState("");
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const createOrderMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/orders", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/qr-codes"] });
      setIsCheckoutOpen(false);
      setSelectedPack(null);
      toast({
        title: "Order Placed!",
        description: "Your QR stickers are on their way. Check your email for confirmation.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const calculateTotal = () => {
    if (!selectedPack) return 0;
    let total = selectedPack.price * quantity;
    const selectedDesign = stickerDesigns.find(d => d.id === design);
    const selectedMaterial = materials.find(m => m.id === material);
    if (selectedDesign?.extra) total += selectedDesign.extra * quantity;
    if (selectedMaterial?.extra) total += selectedMaterial.extra * quantity;
    return total;
  };

  const handleCheckout = () => {
    if (!selectedPack || !shippingAddress.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createOrderMutation.mutate({
      quantity: selectedPack.quantity * quantity,
      stickerDesign: design,
      material: material,
      totalAmount: calculateTotal().toFixed(2),
      shippingAddress: shippingAddress,
    });
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-shop-title">Buy QR Stickers</h1>
        <p className="text-muted-foreground mt-1">Choose a pack and customize your stickers.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {stickerPacks.map((pack) => (
          <Card
            key={pack.id}
            className={`cursor-pointer transition-all ${
              selectedPack?.id === pack.id 
                ? 'ring-2 ring-primary' 
                : 'hover-elevate'
            } ${pack.popular ? 'border-primary' : ''}`}
            onClick={() => {
              setSelectedPack(pack);
              setQuantity(1);
            }}
            data-testid={`pack-${pack.id}`}
          >
            {pack.popular && (
              <div className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 text-center">
                Most Popular
              </div>
            )}
            <CardHeader className="text-center">
              <CardTitle>{pack.name}</CardTitle>
              <CardDescription>{pack.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">${pack.price}</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {pack.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button 
                className="w-full mt-6" 
                variant={selectedPack?.id === pack.id ? "default" : "outline"}
              >
                {selectedPack?.id === pack.id ? "Selected" : "Select Pack"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedPack && (
        <Card>
          <CardHeader>
            <CardTitle>Customize Your Order</CardTitle>
            <CardDescription>Personalize your QR stickers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <Label>Quantity</Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  data-testid="button-decrease-qty"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  data-testid="button-increase-qty"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <span className="text-muted-foreground">
                = {selectedPack.quantity * quantity} stickers
              </span>
            </div>

            <div>
              <Label className="mb-3 block">Design Style</Label>
              <RadioGroup value={design} onValueChange={setDesign} className="grid grid-cols-3 gap-4">
                {stickerDesigns.map((d) => (
                  <div key={d.id}>
                    <RadioGroupItem value={d.id} id={d.id} className="peer sr-only" />
                    <Label
                      htmlFor={d.id}
                      className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-card p-4 hover:bg-muted/50 peer-data-[state=checked]:border-primary cursor-pointer"
                    >
                      <span className="font-medium">{d.name}</span>
                      <span className="text-xs text-muted-foreground">{d.description}</span>
                      {d.extra && (
                        <Badge variant="secondary" className="mt-2">+${d.extra}</Badge>
                      )}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div>
              <Label className="mb-3 block">Material</Label>
              <RadioGroup value={material} onValueChange={setMaterial} className="grid grid-cols-3 gap-4">
                {materials.map((m) => (
                  <div key={m.id}>
                    <RadioGroupItem value={m.id} id={m.id} className="peer sr-only" />
                    <Label
                      htmlFor={m.id}
                      className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-card p-4 hover:bg-muted/50 peer-data-[state=checked]:border-primary cursor-pointer"
                    >
                      <span className="font-medium">{m.name}</span>
                      <span className="text-xs text-muted-foreground">{m.description}</span>
                      {m.extra && (
                        <Badge variant="secondary" className="mt-2">+${m.extra}</Badge>
                      )}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">${calculateTotal().toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedPack.quantity * quantity} stickers total
                </p>
              </div>
              <Button size="lg" onClick={() => setIsCheckoutOpen(true)} data-testid="button-checkout">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Proceed to Checkout
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Your Order</DialogTitle>
            <DialogDescription>
              Enter your shipping address to receive your QR stickers.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="address">Shipping Address</Label>
              <Textarea
                id="address"
                placeholder="Enter your full shipping address..."
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="mt-2"
                data-testid="input-shipping-address"
              />
            </div>

            <div className="bg-muted p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span>{selectedPack?.name} x{quantity}</span>
                <span>${(selectedPack?.price || 0) * quantity}</span>
              </div>
              {design !== "minimalist" && (
                <div className="flex justify-between text-sm">
                  <span>Design upgrade</span>
                  <span>+${(stickerDesigns.find(d => d.id === design)?.extra || 0) * quantity}</span>
                </div>
              )}
              {material !== "standard" && (
                <div className="flex justify-between text-sm">
                  <span>Material upgrade</span>
                  <span>+${(materials.find(m => m.id === material)?.extra || 0) * quantity}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={handleCheckout}
              disabled={createOrderMutation.isPending || !shippingAddress.trim()}
              data-testid="button-place-order"
            >
              {createOrderMutation.isPending ? (
                "Processing..."
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Place Order
                </>
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              By placing this order, you agree to our terms of service.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

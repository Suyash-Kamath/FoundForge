import { ShoppingBag, Tag, Scan, MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    icon: ShoppingBag,
    title: "1. Purchase Stickers",
    description: "Choose from our beautiful, durable QR stickers. Each one is unique and linked to your account.",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    icon: Tag,
    title: "2. Attach & Map",
    description: "Stick them on your valuables - bags, keys, laptops. Link each to an item with photos and details.",
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: Scan,
    title: "3. Finder Scans",
    description: "If lost, anyone can scan the QR code with their phone camera. No app needed.",
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  {
    icon: MessageCircle,
    title: "4. Connect & Recover",
    description: "Finder sees your contact options. Arrange pickup or delivery - with optional tipping!",
    color: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-muted/30">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Four simple steps to protect your valuables and ensure they always find their way back to you.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <Card key={index} className="relative border-0 bg-card hover-elevate">
              <CardContent className="p-6">
                <div className={`w-14 h-14 rounded-xl ${step.color} flex items-center justify-center mb-5`}>
                  <step.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

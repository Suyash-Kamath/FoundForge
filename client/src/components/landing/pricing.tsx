import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const plans = [
  {
    name: "Starter Pack",
    price: "$9.99",
    description: "Perfect for individuals",
    features: [
      "5 QR stickers",
      "Standard designs",
      "Unlimited item mapping",
      "Basic analytics",
      "In-app messaging",
      "Email support",
    ],
    popular: false,
  },
  {
    name: "Family Bundle",
    price: "$24.99",
    description: "Protect the whole family",
    features: [
      "15 QR stickers",
      "Premium designs",
      "Multiple user profiles",
      "Advanced analytics",
      "Priority support",
      "Delivery integration",
    ],
    popular: true,
  },
  {
    name: "Business Pro",
    price: "$99.99",
    description: "For teams and enterprises",
    features: [
      "100 QR stickers",
      "Custom branding",
      "Bulk CSV upload",
      "Team management",
      "API access",
      "Dedicated support",
    ],
    popular: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-24">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose the pack that fits your needs. All stickers are durable, waterproof, and backed by our recovery promise.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative ${plan.popular ? 'border-primary shadow-lg scale-105' : 'border'}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground ml-1">one-time</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3">
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full mt-6" 
                  variant={plan.popular ? "default" : "outline"}
                  asChild
                >
                  <a href="/api/login" data-testid={`button-buy-${plan.name.toLowerCase().replace(' ', '-')}`}>
                    Get Started
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

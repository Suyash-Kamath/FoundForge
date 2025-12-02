import { Briefcase, Users, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const useCases = {
  personal: {
    icon: Briefcase,
    title: "Personal Use",
    description: "Protect everyday items you can't afford to lose",
    items: [
      "Luggage & travel bags",
      "Keys & keychains",
      "Laptops & tablets",
      "Wallets & purses",
      "Headphones & AirPods",
      "Cameras & equipment",
    ],
  },
  family: {
    icon: Users,
    title: "Family",
    description: "Keep your family's valuables safe together",
    items: [
      "Kids' backpacks & lunchboxes",
      "School equipment",
      "Pet collars & tags",
      "Sports gear",
      "Musical instruments",
      "Shared electronics",
    ],
  },
  business: {
    icon: Building2,
    title: "Business",
    description: "Asset management at scale with bulk QR codes",
    items: [
      "Company laptops & devices",
      "Tools & equipment",
      "Conference room gear",
      "Vehicle keys",
      "Samples & prototypes",
      "Inventory tracking",
    ],
  },
};

export function UseCases() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Perfect For Everyone</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From individuals to enterprises, our solution scales to meet your needs.
          </p>
        </div>
        
        <Tabs defaultValue="personal" className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="personal" className="gap-2" data-testid="tab-personal">
              <Briefcase className="w-4 h-4" />
              Personal
            </TabsTrigger>
            <TabsTrigger value="family" className="gap-2" data-testid="tab-family">
              <Users className="w-4 h-4" />
              Family
            </TabsTrigger>
            <TabsTrigger value="business" className="gap-2" data-testid="tab-business">
              <Building2 className="w-4 h-4" />
              Business
            </TabsTrigger>
          </TabsList>
          
          {Object.entries(useCases).map(([key, useCase]) => (
            <TabsContent key={key} value={key}>
              <Card className="border-0 bg-card">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                      <useCase.icon className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">{useCase.title}</CardTitle>
                      <p className="text-muted-foreground">{useCase.description}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {useCase.items.map((item, index) => (
                      <div 
                        key={index} 
                        className="flex items-center gap-2 p-3 rounded-lg bg-muted/50"
                      >
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

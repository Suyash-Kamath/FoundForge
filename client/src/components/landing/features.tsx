import { 
  QrCode, 
  Eye, 
  MapPin, 
  MessageSquare, 
  Truck, 
  DollarSign,
  BarChart3,
  RefreshCw
} from "lucide-react";

const features = [
  {
    icon: QrCode,
    title: "Dynamic QR Codes",
    description: "Update linked info anytime without reprinting. Deactivate when items are recovered or sold.",
  },
  {
    icon: Eye,
    title: "Privacy Controls",
    description: "Choose what finders see - show email only, hide phone, or communicate through our secure app.",
  },
  {
    icon: MapPin,
    title: "Scan Analytics",
    description: "See where and when your QR was scanned. Track potential theft patterns with location data.",
  },
  {
    icon: MessageSquare,
    title: "In-App Messaging",
    description: "Private communication channel between you and the finder. No personal info shared.",
  },
  {
    icon: Truck,
    title: "Delivery Integration",
    description: "Can't pick up? Book delivery directly through our platform with pre-filled addresses.",
  },
  {
    icon: DollarSign,
    title: "Reward Tipping",
    description: "Thank finders with tips calculated at 5% of item value. 100% goes to them.",
  },
  {
    icon: BarChart3,
    title: "Dashboard Analytics",
    description: "Monitor all your protected items, scan history, and recovery statistics in one place.",
  },
  {
    icon: RefreshCw,
    title: "Bulk Operations",
    description: "Business users can upload Excel files to create thousands of QR codes instantly.",
  },
];

export function Features() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to protect your valuables and ensure seamless recovery.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div key={index} className="p-6 rounded-xl border bg-card hover-elevate">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

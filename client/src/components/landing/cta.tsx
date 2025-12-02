import { Button } from "@/components/ui/button";
import { ArrowRight, Shield } from "lucide-react";

export function CTA() {
  return (
    <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/90" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-sm font-medium mb-8">
            <Shield className="w-4 h-4" />
            Join 50,000+ protected users
          </div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Start Protecting Your Valuables Today
          </h2>
          
          <p className="text-lg md:text-xl opacity-90 mb-10 max-w-xl mx-auto">
            Don't wait until something is lost. Get your QR stickers now and have peace of mind wherever you go.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              className="text-lg px-8 py-6 gap-2 bg-white text-primary hover:bg-white/90"
              asChild
            >
              <a href="/api/login" data-testid="button-cta-get-started">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </a>
            </Button>
          </div>
          
          <p className="text-sm opacity-70 mt-6">
            No credit card required. Start with free stickers.
          </p>
        </div>
      </div>
    </section>
  );
}

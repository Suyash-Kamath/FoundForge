import { useQuery } from "@tanstack/react-query";
import { Truck, Package, Clock, CheckCircle, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import type { DeliveryRequest, Item } from "@shared/schema";

export default function DeliveriesPage() {
  const { data: deliveries = [], isLoading } = useQuery<DeliveryRequest[]>({
    queryKey: ["/api/deliveries"],
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const getItemForDelivery = (itemId: number) => {
    return items.find((item) => item.id === itemId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      case 'confirmed':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
      case 'in_transit':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
      case 'delivered':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return Clock;
      case 'confirmed':
        return Package;
      case 'in_transit':
        return Truck;
      case 'delivered':
        return CheckCircle;
      default:
        return Package;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Deliveries</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (deliveries.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6" data-testid="text-deliveries-title">Deliveries</h1>
        <div className="text-center py-16">
          <Truck className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No Deliveries Yet</h3>
          <p className="text-muted-foreground">
            When someone arranges to return your lost item via delivery, it will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-deliveries-title">Deliveries</h1>
        <p className="text-muted-foreground mt-1">Track incoming item deliveries.</p>
      </div>

      <div className="space-y-4">
        {deliveries.map((delivery) => {
          const item = getItemForDelivery(delivery.itemId);
          const StatusIcon = getStatusIcon(delivery.status || 'pending');

          return (
            <Card key={delivery.id} data-testid={`delivery-${delivery.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                    {item?.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{item?.name || `Item #${delivery.itemId}`}</h3>
                      <Badge className={getStatusColor(delivery.status || 'pending')}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {delivery.status?.replace('_', ' ') || 'pending'}
                      </Badge>
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">Pickup Location</p>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                          <p>{delivery.pickupAddress}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Delivery To</p>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground" />
                          <p>{delivery.dropoffAddress}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                      <span>Created {formatDistanceToNow(new Date(delivery.createdAt!), { addSuffix: true })}</span>
                      {delivery.trackingNumber && (
                        <span className="font-mono">Tracking: {delivery.trackingNumber}</span>
                      )}
                      {delivery.estimatedCost && (
                        <span>Cost: ${Number(delivery.estimatedCost).toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    {delivery.trackingNumber && (
                      <Button variant="outline" size="sm">
                        Track Package
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

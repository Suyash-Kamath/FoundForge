import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Smartphone, Clock, MapPin } from "lucide-react";
import type { ScanLog } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface ScanActivityProps {
  scans: ScanLog[];
  isLoading?: boolean;
}

export function ScanActivity({ scans, isLoading }: ScanActivityProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Scans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-lg bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (scans.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Scans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Smartphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No scans yet</p>
            <p className="text-sm">Your QR codes haven't been scanned recently</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Scans</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {scans.map((scan) => (
            <div key={scan.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">
                  QR Code Scanned
                </p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {scan.scannedAt 
                      ? formatDistanceToNow(new Date(scan.scannedAt), { addSuffix: true })
                      : 'Unknown'
                    }
                  </span>
                  {(scan.city || scan.country) && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {[scan.city, scan.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                {scan.deviceType || 'Unknown device'}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

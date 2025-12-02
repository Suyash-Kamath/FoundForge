import { useQuery } from "@tanstack/react-query";
import { QrCode, Package, Scan, DollarSign, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ScanActivity } from "@/components/dashboard/scan-activity";
import { ItemCard } from "@/components/dashboard/item-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import type { QrCode as QrCodeType, Item, ScanLog } from "@shared/schema";

export default function Dashboard() {
  const { data: qrCodes = [], isLoading: qrLoading } = useQuery<QrCodeType[]>({
    queryKey: ["/api/qr-codes"],
  });

  const { data: items = [], isLoading: itemsLoading } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const { data: scans = [], isLoading: scansLoading } = useQuery<ScanLog[]>({
    queryKey: ["/api/scans"],
  });

  const stats = {
    totalQrCodes: qrCodes.length,
    mappedQrCodes: qrCodes.filter(qr => qr.status === 'mapped').length,
    totalItems: items.length,
    totalScans: scans.length,
  };

  const recentItems = items.slice(0, 3);
  const recentScans = scans.slice(0, 5);

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back! Here's an overview of your protected items.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href="/qr-codes" data-testid="button-manage-qr">
              <QrCode className="w-4 h-4 mr-2" />
              Manage QR Codes
            </Link>
          </Button>
          <Button asChild>
            <Link href="/shop" data-testid="button-buy-more">
              <Plus className="w-4 h-4 mr-2" />
              Buy Stickers
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total QR Codes"
          value={stats.totalQrCodes}
          description={`${stats.mappedQrCodes} mapped to items`}
          icon={QrCode}
        />
        <StatsCard
          title="Protected Items"
          value={stats.totalItems}
          icon={Package}
        />
        <StatsCard
          title="Total Scans"
          value={stats.totalScans}
          description="All-time scans"
          icon={Scan}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Recovery Rate"
          value="95%"
          description="Items recovered"
          icon={DollarSign}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle className="text-lg">Recent Items</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/items">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {itemsLoading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-48 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : recentItems.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recentItems.map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">No items yet</p>
                  <p className="text-sm">Map your QR codes to items to get started</p>
                  <Button variant="outline" className="mt-4" asChild>
                    <Link href="/qr-codes">Add Your First Item</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-3 gap-4">
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/qr-codes">
                    <QrCode className="w-6 h-6" />
                    <span>Manage QR Codes</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/items">
                    <Package className="w-6 h-6" />
                    <span>View All Items</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                  <Link href="/analytics">
                    <Scan className="w-6 h-6" />
                    <span>View Analytics</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <ScanActivity scans={recentScans} isLoading={scansLoading} />
        </div>
      </div>
    </div>
  );
}

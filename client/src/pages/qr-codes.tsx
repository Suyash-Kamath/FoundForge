import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { QrCode, Plus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrCard } from "@/components/dashboard/qr-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ItemForm } from "@/components/forms/item-form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import type { QrCode as QrCodeType, Item } from "@shared/schema";

export default function QrCodesPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedQr, setSelectedQr] = useState<QrCodeType | null>(null);
  const [isMapDialogOpen, setIsMapDialogOpen] = useState(false);

  const { data: qrCodes = [], isLoading } = useQuery<QrCodeType[]>({
    queryKey: ["/api/qr-codes"],
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const mapItemMutation = useMutation({
    mutationFn: async (data: { qrCodeId: number; item: any }) => {
      return await apiRequest("POST", "/api/items", {
        ...data.item,
        qrCodeId: data.qrCodeId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qr-codes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      setIsMapDialogOpen(false);
      setSelectedQr(null);
      toast({
        title: "Item Mapped",
        description: "Your QR code has been linked to the item successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to map item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getItemForQr = (qrCodeId: number): Item | undefined => {
    return items.find((item) => item.qrCodeId === qrCodeId);
  };

  const filteredQrCodes = qrCodes.filter((qr) => {
    const matchesSearch = qr.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || qr.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleMapItem = (values: any) => {
    if (!selectedQr) return;
    mapItemMutation.mutate({ qrCodeId: selectedQr.id, item: values });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-qr-codes-title">My QR Codes</h1>
          <p className="text-muted-foreground mt-1">Manage and map your QR code stickers.</p>
        </div>
        <Button asChild>
          <Link href="/shop" data-testid="button-buy-stickers">
            <Plus className="w-4 h-4 mr-2" />
            Buy More Stickers
          </Link>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by QR code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-qr"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="unmapped">Unmapped</SelectItem>
            <SelectItem value="mapped">Mapped</SelectItem>
            <SelectItem value="deactivated">Deactivated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-muted rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filteredQrCodes.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredQrCodes.map((qr) => (
            <QrCard
              key={qr.id}
              qrCode={qr}
              item={getItemForQr(qr.id)}
              onEdit={() => {
                setSelectedQr(qr);
                setIsMapDialogOpen(true);
              }}
              onView={() => {
                const item = getItemForQr(qr.id);
                if (item) {
                  window.location.href = `/items/${item.id}`;
                }
              }}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <QrCode className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No QR Codes Found</h3>
          <p className="text-muted-foreground mb-6">
            {searchQuery || statusFilter !== "all"
              ? "No QR codes match your filters."
              : "You haven't purchased any QR stickers yet."}
          </p>
          <Button asChild>
            <Link href="/shop">Buy Stickers</Link>
          </Button>
        </div>
      )}

      <Dialog open={isMapDialogOpen} onOpenChange={setIsMapDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Map QR Code to Item</DialogTitle>
            <DialogDescription>
              Link your QR code <span className="font-mono">{selectedQr?.code}</span> to an item.
            </DialogDescription>
          </DialogHeader>
          <ItemForm
            onSubmit={handleMapItem}
            isLoading={mapItemMutation.isPending}
            submitLabel="Map to Item"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

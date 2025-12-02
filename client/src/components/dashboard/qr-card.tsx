import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreVertical, QrCode, Eye, Edit, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { QrCode as QrCodeType, Item } from "@shared/schema";

interface QrCardProps {
  qrCode: QrCodeType;
  item?: Item | null;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function QrCard({ qrCode, item, onView, onEdit, onDelete }: QrCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'mapped':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
      case 'unmapped':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      case 'deactivated':
        return 'bg-red-500/10 text-red-600 dark:text-red-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card className="hover-elevate" data-testid={`qr-card-${qrCode.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
            {item?.imageUrl ? (
              <img 
                src={item.imageUrl} 
                alt={item.name} 
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <QrCode className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={`qr-menu-${qrCode.id}`}>
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onView}>
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Mapping
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Deactivate
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="space-y-3">
          <div>
            <p className="text-sm text-muted-foreground">QR Code</p>
            <p className="font-mono text-sm font-medium">{qrCode.code}</p>
          </div>
          
          {item ? (
            <div>
              <p className="text-sm text-muted-foreground">Linked Item</p>
              <p className="font-medium">{item.name}</p>
            </div>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground">Not yet mapped</p>
              <Button variant="outline" size="sm" className="mt-2" onClick={onEdit}>
                Map to Item
              </Button>
            </div>
          )}
          
          <Badge className={getStatusColor(qrCode.status || 'unmapped')}>
            {qrCode.status || 'unmapped'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreVertical, Package, Eye, Edit, Trash2, AlertCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Item } from "@shared/schema";

interface ItemCardProps {
  item: Item;
  onView?: () => void;
  onEdit?: () => void;
  onMarkLost?: () => void;
  onDelete?: () => void;
}

export function ItemCard({ item, onView, onEdit, onMarkLost, onDelete }: ItemCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
      case 'lost':
        return 'bg-red-500/10 text-red-600 dark:text-red-400';
      case 'found':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
      case 'recovered':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getCategoryIcon = (category: string | null) => {
    return <Package className="w-8 h-8 text-muted-foreground" />;
  };

  return (
    <Card className="hover-elevate" data-testid={`item-card-${item.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="w-20 h-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
            {item.imageUrl ? (
              <img 
                src={item.imageUrl} 
                alt={item.name} 
                className="w-full h-full object-cover"
              />
            ) : (
              getCategoryIcon(item.category)
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={`item-menu-${item.id}`}>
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
                Edit Item
              </DropdownMenuItem>
              {item.status === 'active' && (
                <DropdownMenuItem onClick={onMarkLost}>
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Mark as Lost
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="space-y-2">
          <h3 className="font-semibold text-lg">{item.name}</h3>
          {item.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
          )}
          
          <div className="flex items-center gap-2 flex-wrap pt-2">
            <Badge className={getStatusColor(item.status || 'active')}>
              {item.status || 'active'}
            </Badge>
            {item.category && (
              <Badge variant="outline">{item.category}</Badge>
            )}
            {item.estimatedValue && (
              <Badge variant="outline">${Number(item.estimatedValue).toFixed(0)}</Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

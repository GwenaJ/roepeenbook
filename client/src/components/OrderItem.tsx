import { Minus, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface OrderItemProps {
  id: string;
  title: string;
  author: string;
  quantity: number;
  onQuantityChange: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

export default function OrderItem({
  id,
  title,
  author,
  quantity,
  onQuantityChange,
  onRemove,
}: OrderItemProps) {
  return (
    <Card className="p-4" data-testid={`order-item-${id}`}>
      <div className="flex items-center gap-4 justify-between">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-card-foreground truncate" data-testid="text-title">
            {title}
          </h4>
          <p className="text-xs text-muted-foreground truncate" data-testid="text-author">
            {author}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="outline"
            className="h-9 w-9"
            onClick={() => onQuantityChange(id, -1)}
            disabled={quantity <= 1}
            data-testid="button-decrease"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="text-base font-medium w-8 text-center" data-testid="text-quantity">
            {quantity}
          </span>
          <Button
            size="icon"
            variant="outline"
            className="h-9 w-9"
            onClick={() => onQuantityChange(id, 1)}
            data-testid="button-increase"
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-9 w-9 text-destructive"
            onClick={() => onRemove(id)}
            data-testid="button-remove"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

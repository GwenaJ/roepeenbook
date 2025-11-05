import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface QuantityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: (quantity: number) => void;
  defaultQuantity?: number;
}

export default function QuantityDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  defaultQuantity = 1,
}: QuantityDialogProps) {
  const [quantity, setQuantity] = useState<string>(defaultQuantity.toString());
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (open) {
      setQuantity(defaultQuantity.toString());
      setError("");
    }
  }, [open, defaultQuantity]);

  const validateQuantity = (value: string): boolean => {
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 1) {
      setError("Voer een geldig aantal in (minimaal 1)");
      return false;
    }
    setError("");
    return true;
  };

  const handleConfirm = () => {
    if (validateQuantity(quantity)) {
      onConfirm(parseInt(quantity, 10));
      onOpenChange(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-md"
        data-testid="dialog-quantity"
        onKeyDown={handleKeyDown}
      >
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">{title}</DialogTitle>
          <DialogDescription data-testid="text-dialog-description">
            {description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="quantity">Aantal</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                if (error) validateQuantity(e.target.value);
              }}
              onBlur={(e) => validateQuantity(e.target.value)}
              placeholder="1"
              autoFocus
              data-testid="input-quantity"
            />
            {error && (
              <p className="text-sm text-destructive" data-testid="text-error">
                {error}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel"
          >
            Annuleer
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            data-testid="button-confirm"
          >
            Bevestig
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

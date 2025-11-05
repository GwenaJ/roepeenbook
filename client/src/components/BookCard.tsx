import { useState } from "react";
import { ExternalLink, ShoppingCart, Package } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format as formatDate } from "date-fns";
import { nl } from "date-fns/locale";
import QuantityDialog from "./QuantityDialog";
import CoverImageDialog from "./CoverImageDialog";

interface BookCardProps {
  isbn: string;
  title: string;
  author: string;
  coverUrl?: string | null;
  bookFormat?: string | null;
  language?: string | null;
  price?: string | null;
  releaseDate?: string | null;
  publisher?: string | null;
  storeStock: number;
  branch?: string;
  status?: string | null;
  cbStock?: number | null;
  deliveryTime?: string | null;
  librisUrl?: string;
  onSelect?: () => void;
  onOrder?: (quantity: number) => void;
  onInventory?: (quantity: number) => void;
}

export default function BookCard({
  isbn,
  title,
  author,
  coverUrl,
  bookFormat,
  language,
  price,
  releaseDate,
  publisher,
  storeStock,
  branch,
  status,
  cbStock,
  deliveryTime,
  librisUrl,
  onSelect,
  onOrder,
  onInventory,
}: BookCardProps) {
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [showInventoryDialog, setShowInventoryDialog] = useState(false);
  const [showCoverDialog, setShowCoverDialog] = useState(false);

  const formatReleaseDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return null;
    
    try {
      // Handle format like "13/10/20" (dd/MM/yy)
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1; // 0-indexed
        let year = parseInt(parts[2]);
        
        // Convert 2-digit year to 4-digit
        if (year < 100) {
          year += year < 50 ? 2000 : 1900;
        }
        
        const date = new Date(year, month, day);
        return formatDate(date, 'd MMMM yyyy', { locale: nl });
      }
    } catch (e) {
      console.error("Date parsing error:", e);
    }
    
    return dateStr;
  };

  const getStockColor = () => {
    if (storeStock > 0) {
      return "bg-green-600/10 text-green-700 dark:bg-green-600/20 dark:text-green-400";
    }
    return "bg-red-600/10 text-red-700 dark:bg-red-600/20 dark:text-red-400";
  };

  const buildCBLine = () => {
    const parts = [];
    
    // Add cb_stock if present (including 0)
    if (cbStock !== null && cbStock !== undefined) {
      parts.push(`${cbStock} stuks`);
    }
    
    // Always show status, default to "onbekend" if missing
    parts.push(status || "onbekend");
    
    // Add delivery_time if present
    if (deliveryTime) {
      parts.push(deliveryTime);
    }
    
    return parts.join(' – ');
  };

  return (
    <Card
      className="p-4 overflow-hidden"
      data-testid={`card-book-${isbn}`}
    >
      {/* Desktop: content + action buttons side by side, Mobile: stacked */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Main content area - clickable */}
        <div 
          className="flex-1 flex flex-col md:flex-row gap-4 hover-elevate active-elevate-2 cursor-pointer transition-all rounded p-2 -m-2"
          onClick={onSelect}
        >
        {/* Cover Image - clickable to show full-screen view */}
        {coverUrl && (
          <div 
            className="flex-shrink-0 w-full md:w-32"
            onClick={(e) => {
              e.stopPropagation();
              setShowCoverDialog(true);
            }}
          >
            <img
              src={coverUrl}
              alt={`Cover van ${title}`}
              className="w-full md:w-32 h-auto object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
              data-testid="img-book-cover"
              onError={(e) => {
                // Hide image if it fails to load
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 space-y-2">
          {/* Title and Author */}
          <div>
            <h3 className="font-medium text-base text-card-foreground leading-tight" data-testid="text-title">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1" data-testid="text-author">
              {author}
            </p>
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-isbn">
              ISBN: {isbn}
            </p>
          </div>

          {/* Format + Language + Price */}
          {(bookFormat || language || price) && (
            <div className="flex items-center gap-2 flex-wrap text-sm" data-testid="text-format-line">
              {bookFormat && <span className="text-muted-foreground" data-testid="text-format">{bookFormat}</span>}
              {bookFormat && (language || price) && <span className="text-muted-foreground">•</span>}
              {language && <span className="text-muted-foreground" data-testid="text-language">{language}</span>}
              {language && price && <span className="text-muted-foreground">•</span>}
              {price && <span className="font-medium" data-testid="text-price">€{price}</span>}
            </div>
          )}

          {/* Release Date */}
          {releaseDate && (
            <p className="text-sm text-muted-foreground" data-testid="text-release-date">
              {formatReleaseDate(releaseDate)}
            </p>
          )}

          {/* Publisher */}
          {publisher && (
            <p className="text-sm text-muted-foreground" data-testid="text-publisher">
              Uitgever: {publisher}
            </p>
          )}

          {/* Store Stock with color */}
          <div className="flex items-center gap-2">
            <Badge 
              className={`${getStockColor()} font-normal`}
              data-testid="badge-store-stock"
            >
              Op voorraad: {storeStock}
            </Badge>
            {branch && (
              <span className="text-xs text-muted-foreground" data-testid="text-branch">
                @ {branch}
              </span>
            )}
          </div>

          {/* CB Line */}
          <p className="text-sm text-muted-foreground" data-testid="text-cb-info">
            CB: {buildCBLine()}
          </p>
        </div>
        </div>

        {/* Action Buttons - Right side on desktop, bottom on mobile */}
        <div className="flex flex-col gap-2 lg:w-32 lg:flex-shrink-0">
          {/* Libris Button */}
          {librisUrl && (
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={(e) => {
                e.stopPropagation();
                window.open(librisUrl, "_blank");
              }}
              data-testid="button-libris-link"
            >
              <ExternalLink className="h-4 w-4" />
              Bekijk op Libris
            </Button>
          )}
          {onOrder && (
            <Button
              variant="default"
              size="sm"
              className="w-full gap-2"
              onClick={(e) => {
                e.stopPropagation();
                setShowOrderDialog(true);
              }}
              data-testid="button-order"
            >
              <ShoppingCart className="h-4 w-4" />
              Bestel
            </Button>
          )}
          {onInventory && (
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={(e) => {
                e.stopPropagation();
                setShowInventoryDialog(true);
              }}
              data-testid="button-inventory"
            >
              <Package className="h-4 w-4" />
              Inventaris
            </Button>
          )}
        </div>
      </div>

      {/* Order Quantity Dialog */}
      <QuantityDialog
        open={showOrderDialog}
        onOpenChange={setShowOrderDialog}
        title="Aantal bestellen"
        description={`Hoeveel exemplaren van "${title}" wilt u bestellen?`}
        onConfirm={(quantity) => onOrder?.(quantity)}
      />

      {/* Inventory Quantity Dialog */}
      <QuantityDialog
        open={showInventoryDialog}
        onOpenChange={setShowInventoryDialog}
        title="Aantal inventariseren"
        description={`Hoeveel exemplaren van "${title}" zijn er geteld?`}
        onConfirm={(quantity) => onInventory?.(quantity)}
      />

      {/* Cover Image Dialog */}
      {coverUrl && (
        <CoverImageDialog
          open={showCoverDialog}
          onOpenChange={setShowCoverDialog}
          coverUrl={coverUrl}
          title={title}
        />
      )}
    </Card>
  );
}

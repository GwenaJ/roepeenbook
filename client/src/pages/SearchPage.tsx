import { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import VoiceButton, { VoiceState } from "@/components/VoiceButton";
import BookCard from "@/components/BookCard";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, Loader2, Check, RotateCcw, AlertCircle, Mic } from "lucide-react";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import { parseIntent, type ParsedIntent } from "@/lib/intentParser";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Book, Order } from "@shared/schema";
import librisLogo from "@assets/Libris logo.png";
import blzLogo from "@assets/Blz logo.jpeg";

export default function SearchPage() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const urlParams = new URLSearchParams(searchString);
  const titleParam = urlParams.get('title') || '';
  const authorParam = urlParams.get('author') || '';
  const orderQuantity = urlParams.get('order');
  const inventoryQuantity = urlParams.get('inventory');
  const retryParam = urlParams.get('retry') === 'true';
  
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [pendingIntent, setPendingIntent] = useState<ParsedIntent | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [inputValue, setInputValue] = useState("");
  const [showUnknownError, setShowUnknownError] = useState(false);
  const [showRetryDialog, setShowRetryDialog] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Update input display when URL params change
  useEffect(() => {
    if (titleParam && authorParam) {
      setInputValue(`${titleParam} - ${authorParam}`);
    } else if (titleParam || authorParam) {
      setInputValue(titleParam || authorParam);
    } else {
      setInputValue('');
    }
  }, [titleParam, authorParam]);

  // Handle retry parameter - show dialog and auto-focus input
  useEffect(() => {
    if (retryParam) {
      setShowRetryDialog(true);
      // Auto-focus the search input after a short delay to ensure it's rendered
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [retryParam]);

  // Build API query directly from URL params (not state) for immediate reactivity
  const apiParams = new URLSearchParams();
  if (titleParam) apiParams.set('title', titleParam);
  if (authorParam) apiParams.set('author', authorParam);
  const apiQuery = apiParams.toString();

  const { data: books = [], isLoading } = useQuery<Book[]>({
    queryKey: [`/api/books/search?${apiQuery}`],
    enabled: apiQuery.length > 0,
  });

  const pendingAction = orderQuantity 
    ? { type: 'order' as const, quantity: parseInt(orderQuantity) }
    : inventoryQuantity
    ? { type: 'inventory' as const, quantity: parseInt(inventoryQuantity) }
    : null;

  const createOrderMutation = useMutation({
    mutationFn: async (bookData: { book: Book; quantity: number }) => {
      const orderRes = await apiRequest('POST', '/api/orders', {});
      const order = await orderRes.json() as Order;
      await apiRequest('POST', `/api/orders/${order.id}/items`, {
        isbn: bookData.book.isbn,
        title: bookData.book.title,
        author: bookData.book.author,
        quantity: bookData.quantity,
      });
      return order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      setLocation('/orders');
    },
  });

  const createInventoryMutation = useMutation({
    mutationFn: async (data: { book: Book; quantity: number }) => {
      const res = await apiRequest('POST', '/api/inventory', {
        isbn: data.book.isbn,
        title: data.book.title,
        author: data.book.author,
        countedQuantity: data.quantity,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      setLocation('/inventory');
    },
  });

  const handleBookSelect = (book: Book) => {
    if (pendingAction?.type === 'order') {
      createOrderMutation.mutate({ book, quantity: pendingAction.quantity });
    } else if (pendingAction?.type === 'inventory') {
      createInventoryMutation.mutate({ book, quantity: pendingAction.quantity });
    } else {
      window.open(book.librisUrl || `https://libris.nl/zoek?q=${book.isbn}`, '_blank');
    }
  };

  const { isListening, startListening, stopListening } = useVoiceRecognition(
    (result) => {
      if (result.isFinal) {
        // If transcript is empty, show error dialog
        if (!result.transcript || result.transcript.trim() === '') {
          console.log("Empty transcript received, showing error dialog");
          setShowUnknownError(true);
          setVoiceState("idle");
          return;
        }

        const parsedIntent = parseIntent(result.transcript);
        
        if (parsedIntent.type === 'unknown') {
          setShowUnknownError(true);
          setVoiceState("idle");
        } else {
          // Show confirmation dialog
          setPendingIntent(parsedIntent);
          setVoiceState("idle");
        }
      }
    },
    "nl-NL"
  );

  useEffect(() => {
    if (isListening) {
      setVoiceState("listening");
    } else if (voiceState === "listening") {
      setVoiceState("idle");
    }
  }, [isListening, voiceState]);

  const handleVoiceToggle = () => {
    if (voiceState === "idle") {
      startListening();
    } else if (voiceState === "listening") {
      stopListening();
    }
  };

  const handleConfirm = () => {
    if (!pendingIntent) return;

    // Build search params with separate title and author
    const params = new URLSearchParams();
    if (pendingIntent.title) params.set('title', pendingIntent.title);
    if (pendingIntent.author) params.set('author', pendingIntent.author);

    if (pendingIntent.type === 'search') {
      // Just update the URL params to trigger a new search
      setLocation(`/search?${params.toString()}`);
    } else if (pendingIntent.type === 'order') {
      params.set('order', String(pendingIntent.quantity || 1));
      setLocation(`/search?${params.toString()}`);
    } else if (pendingIntent.type === 'inventory') {
      params.set('inventory', String(pendingIntent.quantity || 1));
      setLocation(`/search?${params.toString()}`);
    }
    
    setPendingIntent(null);
  };

  const handleCancel = () => {
    setPendingIntent(null);
  };

  const handleRetry = () => {
    setShowUnknownError(false);
    startListening();
  };

  const formatConfirmationText = () => {
    if (!pendingIntent) return "";
    
    const titlePart = pendingIntent.title || "";
    const authorPart = pendingIntent.author ? ` van ${pendingIntent.author}` : "";
    
    if (pendingIntent.type === 'search') {
      return `zoek ${titlePart}${authorPart}`;
    } else if (pendingIntent.type === 'order') {
      const qty = pendingIntent.quantity || 1;
      return `bestel ${qty} stuks van ${titlePart}${authorPart}`;
    } else if (pendingIntent.type === 'inventory') {
      const qty = pendingIntent.quantity || 1;
      return `inventaris ${titlePart}${authorPart} ${qty} stuks`;
    }
    return "";
  };

  const handleInputSubmit = (text: string) => {
    if (!text.trim()) return;

    // Parse the input through intent parser
    const parsedIntent = parseIntent(text);

    if (parsedIntent.type === 'unknown') {
      // Treat as plain search - support "title - author" pattern
      const params = new URLSearchParams();
      const trimmed = text.trim();
      
      // Check if input contains " - " separator (common pattern: "title - author")
      if (trimmed.includes(' - ')) {
        const parts = trimmed.split(' - ');
        const titlePart = parts[0].trim();
        const authorPart = parts.slice(1).join(' - ').trim(); // Handle multiple dashes
        
        if (titlePart) params.set('title', titlePart);
        if (authorPart) params.set('author', authorPart);
      } else {
        // No separator - treat as title only
        params.set('title', trimmed);
      }
      
      setLocation(`/search?${params.toString()}`);
    } else {
      // Show confirmation dialog for all valid commands
      setPendingIntent(parsedIntent);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleInputSubmit(inputValue);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {showUnknownError && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-5 z-50">
          <Card className="w-full max-w-md p-6 space-y-4 bg-card border-destructive" data-testid="error-dialog">
            <div className="text-left">
              <p className="font-medium text-foreground">
                Sorry, ik heb je niet goed begrepen, wil je het herhalen ajb?
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleRetry}
                className="flex-1 gap-2"
                data-testid="button-retry"
              >
                <Mic className="h-4 w-4" />
                Opnieuw spreken
              </Button>
              <Button
                onClick={() => setShowUnknownError(false)}
                variant="outline"
                className="flex-1"
                data-testid="button-close-error"
              >
                Sluiten
              </Button>
            </div>
          </Card>
        </div>
      )}

      {pendingIntent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-5 z-50">
          <Card className="w-full max-w-md p-6 space-y-4 bg-card border-accent" data-testid="confirmation-dialog">
            <div className="text-left">
              <p className="font-medium text-foreground">
                Bedoel je:
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                <span className="font-semibold text-foreground">{formatConfirmationText()}</span>?
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleConfirm}
                className="flex-1 gap-2"
                data-testid="button-confirm"
              >
                <Check className="h-4 w-4" />
                Bevestig
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1 gap-2"
                data-testid="button-cancel"
              >
                <RotateCcw className="h-4 w-4" />
                Opnieuw
              </Button>
            </div>
          </Card>
        </div>
      )}

      {showRetryDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-5 z-50">
          <Card className="w-full max-w-md p-6 space-y-4 bg-card border-accent" data-testid="retry-dialog">
            <div className="text-left">
              <p className="font-medium text-foreground">
                Ik begrijp het nog steeds niet, typ hier de titel en auteur...
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setShowRetryDialog(false);
                  // Remove retry parameter from URL
                  setLocation('/search');
                }}
                className="flex-1"
                data-testid="button-close-retry"
              >
                Sluiten
              </Button>
              <Button
                onClick={() => {
                  setShowRetryDialog(false);
                  setLocation('/');
                }}
                variant="outline"
                className="flex-1 gap-2"
                data-testid="button-back-home"
              >
                <RotateCcw className="h-4 w-4" />
                Opnieuw proberen
              </Button>
            </div>
          </Card>
        </div>
      )}

      {errorMessage && (
        <div className="fixed top-4 left-4 right-4 z-40">
          <Alert variant="destructive" data-testid="alert-error">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        </div>
      )}

      <div className="p-5 pt-6 space-y-6">
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3">
            <img 
              src={librisLogo} 
              alt="Libris" 
              className="h-12 w-auto object-contain"
              data-testid="img-libris-logo"
            />
            <img 
              src={blzLogo} 
              alt="Blz" 
              className="h-12 w-auto object-contain"
              data-testid="img-blz-logo"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Spreek in → Controleer → Selecteer → Tel/Bestel
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-base font-medium text-card-foreground" data-testid="text-search-prompt">
            Naar welk boek ben je op zoek?
          </p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              placeholder="Typ hier bijvoorbeeld: Voorraad 3 stuks van Max Havelaar van Multatuli"
              className="pl-10"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleInputKeyDown}
              data-testid="input-search"
            />
          </div>
        </div>

        {pendingAction && (
          <Card className="p-4 bg-accent/10 border-accent" data-testid="pending-action-alert">
            <p className="text-sm font-medium">
              {pendingAction.type === 'order' 
                ? `Klik op een boek om ${pendingAction.quantity}× te bestellen`
                : `Klik op een boek om ${pendingAction.quantity} stuks te tellen`}
            </p>
          </Card>
        )}

        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : books.length > 0 ? (
            books.map((book) => (
              <BookCard
                key={book.isbn}
                isbn={book.isbn}
                title={book.title}
                author={book.author}
                coverUrl={book.coverUrl}
                bookFormat={book.format}
                language={book.language}
                price={book.price}
                releaseDate={book.releaseDate}
                publisher={book.publisher}
                storeStock={book.storeStock}
                branch={book.branch || 'Amsterdam'}
                status={book.status}
                cbStock={book.cbStock}
                deliveryTime={book.deliveryTime}
                librisUrl={book.librisUrl || `https://libris.nl/zoek?q=${book.isbn}`}
                onSelect={() => handleBookSelect(book)}
                onOrder={(quantity) => {
                  createOrderMutation.mutate({ book, quantity });
                }}
                onInventory={(quantity) => {
                  createInventoryMutation.mutate({ book, quantity });
                }}
              />
            ))
          ) : (titleParam || authorParam) ? (
            <p className="text-center text-muted-foreground py-12" data-testid="text-no-results">
              Geen boeken gevonden voor "{titleParam && authorParam ? `${titleParam} - ${authorParam}` : titleParam || authorParam}"
            </p>
          ) : null}
        </div>
      </div>

      <VoiceButton state={voiceState} onToggle={handleVoiceToggle} />
    </div>
  );
}

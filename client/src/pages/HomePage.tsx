import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ShoppingCart, Package, Mic, Loader2, Info, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import { parseIntent, type ParsedIntent } from "@/lib/intentParser";

type VoiceState = "idle" | "listening" | "processing" | "error";

export default function HomePage() {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [, setLocation] = useLocation();
  const [parsedCommand, setParsedCommand] = useState<string>("");
  const [pendingIntent, setPendingIntent] = useState<ParsedIntent | null>(null);
  const [showUnknownError, setShowUnknownError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const { isListening, transcript, startListening, stopListening, isSupported, error, errorCode } = useVoiceRecognition(
    (result) => {
      if (result.isFinal) {
        // If transcript is empty, show error dialog
        if (!result.transcript || result.transcript.trim() === '') {
          console.log("Empty transcript received, showing error dialog");
          const newRetryCount = retryCount + 1;
          setRetryCount(newRetryCount);
          
          if (newRetryCount >= 3) {
            // After 3 failed attempts, navigate to search
            setLocation('/search?retry=true');
          } else {
            setShowUnknownError(true);
            setVoiceState("idle");
          }
          return;
        }

        const intent = parseIntent(result.transcript);
        console.log("Parsed intent:", intent);
        
        setParsedCommand(result.transcript);
        
        if (intent.type === 'unknown') {
          const newRetryCount = retryCount + 1;
          setRetryCount(newRetryCount);
          
          if (newRetryCount >= 3) {
            // After 3 failed attempts, navigate to search
            setLocation('/search?retry=true');
          } else {
            setShowUnknownError(true);
            setVoiceState("idle");
          }
        } else {
          // Reset retry count on successful recognition
          setRetryCount(0);
          // Show confirmation dialog
          setPendingIntent(intent);
          setVoiceState("idle");
        }
      }
    },
    "nl-NL"
  );

  const handleConfirm = () => {
    if (!pendingIntent) return;

    // Build search params with separate title and author
    const params = new URLSearchParams();
    if (pendingIntent.title) params.set('title', pendingIntent.title);
    if (pendingIntent.author) params.set('author', pendingIntent.author);

    if (pendingIntent.type === 'search') {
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
    setParsedCommand("");
  };

  const handleRetry = () => {
    setShowUnknownError(false);
    setParsedCommand("");
    startListening();
  };

  useEffect(() => {
    console.log("isListening changed:", isListening);
    if (isListening) {
      setVoiceState("listening");
    } else if (voiceState === "listening") {
      setVoiceState("idle");
    }
  }, [isListening, voiceState]);

  useEffect(() => {
    if (error) {
      setVoiceState("error");
      setParsedCommand(`Fout: ${error}`);
    }
  }, [error]);

  const handleVoiceToggle = () => {
    console.log("Voice toggle clicked, current state:", voiceState);
    if (voiceState === "idle") {
      console.log("Starting voice recognition...");
      startListening();
    } else if (voiceState === "listening") {
      console.log("Stopping voice recognition...");
      stopListening();
    }
  };

  const statusText = !isSupported
    ? "Spraakherkenning niet ondersteund in deze browser. Probeer Chrome of Safari."
    : voiceState === "listening" 
    ? "Ik luister…" 
    : voiceState === "processing"
    ? "Verwerken…"
    : voiceState === "error"
    ? parsedCommand
    : "Tik op de microfoon om te starten";

  const getMicButtonStyles = () => {
    switch (voiceState) {
      case "listening":
        return "border-success bg-success";
      case "processing":
        return "border-accent bg-accent";
      case "error":
        return "border-destructive bg-destructive";
      default:
        return "border-primary bg-background animate-pulse";
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="space-y-6">
          <button
            onClick={handleVoiceToggle}
            disabled={!isSupported}
            className={`mx-auto w-40 h-40 rounded-full border-4 flex items-center justify-center transition-all ${getMicButtonStyles()} ${!isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
            data-testid="button-voice-toggle"
          >
            {voiceState === "processing" ? (
              <Loader2 className="h-16 w-16 animate-spin text-accent-foreground" />
            ) : (
              <Mic className={`h-16 w-16 ${voiceState === "listening" ? "text-success-foreground" : "text-primary"}`} />
            )}
          </button>
          
          <div className="space-y-2">
            <h2 className="text-xl font-medium text-foreground" data-testid="text-helper">
              Waar kan ik je mee helpen?
            </h2>
            <p className="text-sm text-muted-foreground" data-testid="text-status">
              {statusText}
            </p>
          </div>
        </div>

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
                  {pendingIntent.type === 'search' && (
                    <>zoek <span className="font-semibold text-foreground">
                      {pendingIntent.title}
                      {pendingIntent.author && ` van ${pendingIntent.author}`}
                    </span>?</>
                  )}
                  {pendingIntent.type === 'order' && (
                    <>bestel <span className="font-semibold text-foreground">
                      {pendingIntent.quantity} stuks van {pendingIntent.title}
                      {pendingIntent.author && ` van ${pendingIntent.author}`}
                    </span>?</>
                  )}
                  {pendingIntent.type === 'inventory' && (
                    <>inventaris <span className="font-semibold text-foreground">
                      {pendingIntent.quantity} stuks van {pendingIntent.title}
                      {pendingIntent.author && ` van ${pendingIntent.author}`}
                    </span>?</>
                  )}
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

        <div className="pt-8 space-y-6">
          <p className="text-sm text-muted-foreground" data-testid="text-example">
            Zeg bijvoorbeeld: Bestel 3× De avond is ongemak
          </p>

          {!isSupported && (
            <Alert className="text-left">
              <Info className="h-4 w-4" />
              <AlertDescription>
                Spraakherkenning werkt alleen in Chrome of Safari. Open deze app in een van deze browsers om de spraakfunctie te gebruiken.
              </AlertDescription>
            </Alert>
          )}

          {isSupported && errorCode && (errorCode === 'not-allowed' || errorCode === 'permission-denied') && (
            <Alert className="text-left">
              <Info className="h-4 w-4" />
              <AlertDescription>
                Geef de browser toegang tot je microfoon wanneer daarom gevraagd wordt. De app werkt alleen met een actieve internetverbinding.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 gap-2 h-12"
              onClick={() => setLocation("/orders")}
              data-testid="button-bestellijst"
            >
              <ShoppingCart className="h-5 w-5" />
              Bestellijst
            </Button>
            <Button
              variant="outline"
              className="flex-1 gap-2 h-12"
              onClick={() => setLocation("/inventory")}
              data-testid="button-inventaris"
            >
              <Package className="h-5 w-5" />
              Inventaris
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

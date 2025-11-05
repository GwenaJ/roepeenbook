import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandFeedbackProps {
  recognizedText: string;
  intent?: string;
  isError?: boolean;
  show: boolean;
}

export default function CommandFeedback({
  recognizedText,
  intent,
  isError,
  show,
}: CommandFeedbackProps) {
  if (!show) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-sm border-b border-card-border p-4 shadow-sm animate-in slide-in-from-top">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex-shrink-0 mt-0.5",
              isError ? "text-destructive" : "text-success"
            )}
          >
            {isError ? (
              <X className="h-5 w-5" data-testid="icon-error" />
            ) : (
              <Check className="h-5 w-5" data-testid="icon-success" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground" data-testid="text-recognized">
              {recognizedText}
            </p>
            {intent && (
              <p className="text-lg font-medium text-primary mt-1" data-testid="text-intent">
                {intent}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

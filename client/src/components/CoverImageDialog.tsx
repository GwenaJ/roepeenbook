import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface CoverImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coverUrl: string;
  title: string;
}

export default function CoverImageDialog({
  open,
  onOpenChange,
  coverUrl,
  title,
}: CoverImageDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-full h-screen w-screen p-0 bg-black/95 border-0"
        data-testid="dialog-cover-image"
      >
        <VisuallyHidden>
          <DialogTitle>Boekcover: {title}</DialogTitle>
          <DialogDescription>Vergrote weergave van de boekcover</DialogDescription>
        </VisuallyHidden>
        
        {/* Close button - fixed to screen top right corner */}
        <Button
          variant="ghost"
          size="icon"
          className="fixed top-4 right-4 h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 text-white z-[100]"
          onClick={() => onOpenChange(false)}
          data-testid="button-close-cover"
        >
          <X className="h-6 w-6" />
        </Button>

        {/* Cover image container */}
        <div className="w-full h-full flex items-center justify-center p-8">
          <img
            src={coverUrl}
            alt={`Cover van ${title}`}
            className="max-w-full max-h-full object-contain"
            data-testid="img-cover-fullscreen"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Download, CheckCircle, Loader2, Mail } from "lucide-react";
import * as XLSX from 'xlsx-js-style';
import OrderItem from "@/components/OrderItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import VoiceButton, { VoiceState } from "@/components/VoiceButton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import { parseIntent } from "@/lib/intentParser";
import { useLocation } from "wouter";
import type { InventoryCount } from "@shared/schema";

export default function InventoryPage() {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [, setLocation] = useLocation();

  const { data: inventory = [], isLoading } = useQuery<InventoryCount[]>({
    queryKey: ['/api/inventory'],
  });

  const deleteInventoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/inventory/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
    },
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      const res = await apiRequest('PATCH', `/api/inventory/${itemId}`, { quantity });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
    },
  });

  const { isListening, startListening, stopListening } = useVoiceRecognition(
    (result) => {
      if (result.isFinal) {
        const intent = parseIntent(result.transcript);
        setVoiceState("processing");

        if (intent.type === 'inventory') {
          const query = intent.author 
            ? `${intent.title} ${intent.author}`.trim()
            : intent.title || '';
          setLocation(`/search?q=${encodeURIComponent(query)}&inventory=${intent.quantity || 1}`);
        } else {
          setTimeout(() => setVoiceState("idle"), 1500);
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

  const handleQuantityChange = (id: string, delta: number) => {
    const item = inventory.find(i => i.id === id);
    if (item) {
      const newQuantity = Math.max(1, item.countedQuantity + delta);
      updateQuantityMutation.mutate({ itemId: id, quantity: newQuantity });
    }
  };

  const handleRemove = (id: string) => {
    deleteInventoryMutation.mutate(id);
  };

  const handleVoiceToggle = () => {
    if (voiceState === "idle") {
      startListening();
    } else if (voiceState === "listening") {
      stopListening();
    }
  };

  const createExcelFile = (): Blob => {
    const headers = ['isbn', 'Title', 'author', 'quantity'];
    const exportData = inventory.map(item => ({
      'isbn': item.isbn || '',
      'Title': item.title,
      'author': item.author,
      'quantity': item.countedQuantity,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData, { header: headers });
    
    const columnWidths = headers.map((header) => {
      const headerLength = header.length;
      const maxDataLength = exportData.reduce((max, row) => {
        const value = String(row[header as keyof typeof row] || '');
        return Math.max(max, value.length);
      }, 0);
      return { wch: Math.max(headerLength, maxDataLength) + 2 };
    });
    worksheet['!cols'] = columnWidths;
    
    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (worksheet[cellAddress]) {
        worksheet[cellAddress].s = {
          font: { bold: true }
        };
      }
    }
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventaris');
    
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  };

  const handleExportExcel = () => {
    const blob = createExcelFile();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const today = new Date().toISOString().split('T')[0];
    a.download = `Inventaris_${today}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEmailInventory = () => {
    const blob = createExcelFile();
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().split('T')[0];
    const fileName = `Inventaris_${today}.xlsx`;
    
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = fileName;
    downloadLink.click();
    
    setTimeout(() => {
      const uniqueTitles = inventory.length;
      const totalCounted = totalItems;
      const now = new Date();
      const dateDDMMYYYY = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
      
      const subject = encodeURIComponent(`Inventarisoverzicht – [Winkelnaam] – ${dateDDMMYYYY}`);
      const body = encodeURIComponent(
        `Beste [naam/collega],\n\n` +
        `Bij deze stuur ik het actuele inventarisoverzicht voor [Winkelnaam]. In de bijlage vind je het Excel-bestand ${fileName}.\n\n` +
        `Samenvatting\n` +
        `Aantal unieke titels: ${uniqueTitles}\n` +
        `Totaal getelde items: ${totalCounted}\n` +
        `Peildatum: ${dateDDMMYYYY}\n\n` +
        `Wil je laten weten als er vragen zijn of als er nog iets ontbreekt? Alvast dank!\n\n` +
        `Met vriendelijke groet,\n[Naam]`
      );
      
      const emailLink = document.createElement('a');
      emailLink.href = `mailto:?subject=${subject}&body=${body}`;
      emailLink.click();
      
      URL.revokeObjectURL(url);
    }, 500);
  };

  const totalItems = inventory.reduce((sum, item) => sum + item.countedQuantity, 0);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="p-5 pt-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Inventaris
          </h1>
          <p className="text-sm text-muted-foreground">
            Tel voorraad met stem of handmatig
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : inventory.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Geen voorraad items</p>
          </Card>
        ) : (
          <>
            <div className="space-y-3">
              {inventory.map((item) => (
                <OrderItem
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  author={item.author}
                  quantity={item.countedQuantity}
                  onQuantityChange={handleQuantityChange}
                  onRemove={handleRemove}
                />
              ))}
            </div>

            <Card className="p-4 bg-success/10">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <span className="font-medium text-foreground">Totaal geteld:</span>
                </div>
                <span className="text-lg font-bold text-success" data-testid="text-total">
                  {totalItems}
                </span>
              </div>
            </Card>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={handleExportExcel}
                data-testid="button-export-excel"
              >
                <Download className="h-4 w-4" />
                Excel
              </Button>
              <Button
                variant="outline"
                className="flex-1 gap-2"
                onClick={handleEmailInventory}
                data-testid="button-send-email"
              >
                <Mail className="h-4 w-4" />
                Verzenden
              </Button>
            </div>
          </>
        )}
      </div>

      <VoiceButton state={voiceState} onToggle={handleVoiceToggle} />
    </div>
  );
}

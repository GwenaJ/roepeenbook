import { useQuery, useMutation } from "@tanstack/react-query";
import { Download, Loader2, Mail } from "lucide-react";
import * as XLSX from 'xlsx-js-style';
import OrderItem from "@/components/OrderItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Order, OrderItem as OrderItemType } from "@shared/schema";

type OrderWithItems = Order & { items: OrderItemType[] };

export default function OrdersPage() {
  const { data: orders = [], isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ['/api/orders'],
  });

  const deleteOrderItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      await apiRequest('DELETE', `/api/order-items/${itemId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      const res = await apiRequest('PATCH', `/api/order-items/${itemId}`, { quantity });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
  });

  const handleQuantityChange = (id: string, delta: number) => {
    const item = allOrderItems.find(i => i.id === id);
    if (item) {
      const newQuantity = Math.max(1, item.quantity + delta);
      updateQuantityMutation.mutate({ itemId: id, quantity: newQuantity });
    }
  };

  const handleRemove = (itemId: string) => {
    deleteOrderItemMutation.mutate(itemId);
  };

  const createExcelFile = (): Blob => {
    const headers = ['isbn', 'Title', 'author', 'quantity'];
    const exportData = allOrderItems.map(item => ({
      'isbn': item.isbn || '',
      'Title': item.title,
      'author': item.author,
      'quantity': item.quantity,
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
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Bestellijst');
    
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  };

  const handleExportExcel = () => {
    const blob = createExcelFile();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const today = new Date().toISOString().split('T')[0];
    a.download = `Bestellijst_${today}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEmailOrder = () => {
    const blob = createExcelFile();
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().split('T')[0];
    const fileName = `Bestellijst_${today}.xlsx`;
    
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = fileName;
    downloadLink.click();
    
    setTimeout(() => {
      const totalQuantity = allOrderItems.reduce((sum, item) => sum + item.quantity, 0);
      const now = new Date();
      const dateDDMMYYYY = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
      
      const subject = encodeURIComponent(`Bestellijst – [Winkelnaam] – ${dateDDMMYYYY}`);
      const body = encodeURIComponent(
        `Beste [naam/collega],\n\n` +
        `Bij deze stuur ik de bestellijst voor [Winkelnaam]. In de bijlage vind je het Excel-bestand ${fileName}.\n\n` +
        `Samenvatting\n` +
        `Totaal aantal items: ${totalQuantity}\n` +
        `Datum: ${dateDDMMYYYY}\n\n` +
        `Laat het weten als er vragen zijn of iets ontbreekt.\n\n` +
        `Met vriendelijke groet,`
      );
      
      const emailLink = document.createElement('a');
      emailLink.href = `mailto:?subject=${subject}&body=${body}`;
      emailLink.click();
      
      URL.revokeObjectURL(url);
    }, 500);
  };

  const allOrderItems = orders.flatMap(order => order.items);
  const totalItems = allOrderItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="p-5 pt-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Bestellingen
          </h1>
          <p className="text-sm text-muted-foreground">
            Beheer je bestellijst
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : orders.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Geen bestellingen</p>
          </Card>
        ) : (
          <>
            <div className="space-y-3">
              {allOrderItems.map((item) => (
                <OrderItem
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  author={item.author}
                  quantity={item.quantity}
                  onQuantityChange={handleQuantityChange}
                  onRemove={() => handleRemove(item.id)}
                />
              ))}
            </div>

            <Card className="p-4 bg-primary/5">
              <div className="flex justify-between items-center">
                <span className="font-medium text-foreground">Totaal items:</span>
                <span className="text-lg font-bold text-primary" data-testid="text-total">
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
                onClick={handleEmailOrder}
                data-testid="button-send-email"
              >
                <Mail className="h-4 w-4" />
                Verzenden
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

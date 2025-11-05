import { useState } from "react";
import OrderItem from "../OrderItem";

export default function OrderItemExample() {
  const [items, setItems] = useState([
    { id: "1", title: "Harry Potter en de Steen der Wijzen", author: "J.K. Rowling", quantity: 3 },
    { id: "2", title: "De Alchemist", author: "Paulo Coelho", quantity: 1 },
  ]);

  const handleQuantityChange = (id: string, delta: number) => {
    setItems(items.map(item =>
      item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    ));
  };

  const handleRemove = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  return (
    <div className="p-4 space-y-3 bg-background">
      {items.map(item => (
        <OrderItem
          key={item.id}
          {...item}
          onQuantityChange={handleQuantityChange}
          onRemove={handleRemove}
        />
      ))}
    </div>
  );
}

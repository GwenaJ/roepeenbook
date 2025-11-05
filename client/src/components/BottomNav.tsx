import { Search, ShoppingCart, Package, Settings } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: Search, label: "Zoeken" },
  { path: "/orders", icon: ShoppingCart, label: "Bestellingen" },
  { path: "/inventory", icon: Package, label: "Voorraad" },
  { path: "/settings", icon: Settings, label: "Instellingen" },
];

export default function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border z-30">
      <div className="flex items-center justify-around max-w-2xl mx-auto">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location === path;
          return (
            <Link key={path} href={path}>
              <div
                className={cn(
                  "flex flex-col items-center gap-1 py-3 px-4 min-w-[72px] transition-colors hover-elevate relative",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
                data-testid={`nav-${label.toLowerCase()}`}
              >
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-primary rounded-full" />
                )}
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

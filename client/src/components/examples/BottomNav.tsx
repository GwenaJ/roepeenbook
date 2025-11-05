import { Route, Switch } from "wouter";
import BottomNav from "../BottomNav";

export default function BottomNavExample() {
  return (
    <div className="relative h-24 bg-background">
      <Switch>
        <Route path="/" />
        <Route path="/orders" />
        <Route path="/inventory" />
        <Route path="/settings" />
      </Switch>
      <BottomNav />
    </div>
  );
}

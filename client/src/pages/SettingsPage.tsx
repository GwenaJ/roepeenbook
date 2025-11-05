import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="p-5 pt-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Instellingen
          </h1>
          <p className="text-sm text-muted-foreground">
            Pas je voorkeuren aan
          </p>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="voice-enabled">Spraakherkenning</Label>
                  <p className="text-sm text-muted-foreground">
                    Schakel stembesturing in/uit
                  </p>
                </div>
                <Switch id="voice-enabled" defaultChecked data-testid="switch-voice" />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-confirm">Automatisch bevestigen</Label>
                  <p className="text-sm text-muted-foreground">
                    Bevestig commando's automatisch
                  </p>
                </div>
                <Switch id="auto-confirm" data-testid="switch-auto-confirm" />
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="branch">Vestiging</Label>
                <Select defaultValue="amsterdam">
                  <SelectTrigger id="branch" data-testid="select-branch">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="amsterdam">Amsterdam</SelectItem>
                    <SelectItem value="rotterdam">Rotterdam</SelectItem>
                    <SelectItem value="utrecht">Utrecht</SelectItem>
                    <SelectItem value="den-haag">Den Haag</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Taal</Label>
                <Select defaultValue="nl">
                  <SelectTrigger id="language" data-testid="select-language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nl">Nederlands</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="space-y-2">
              <h3 className="font-medium">Over</h3>
              <p className="text-sm text-muted-foreground">
                Roep-een-boek v1.0
              </p>
              <p className="text-sm text-muted-foreground">
                Verbonden met Libris BestelHub
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

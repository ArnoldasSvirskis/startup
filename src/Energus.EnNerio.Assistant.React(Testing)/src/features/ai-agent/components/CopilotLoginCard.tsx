import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCopilotSession } from "../hooks/useCopilotSession";

export function CopilotLoginCard() {
  const {
    username,
    customerId,
    currentDate,
    setUsername,
    setCustomerId,
    setCurrentDate,
    startSession,
  } = useCopilotSession();
  const canStart = username.trim().length > 0 && customerId.trim().length > 0;

  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center">
      <Card className="w-full max-w-xl">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-xl">Set your context</CardTitle>
              <CardDescription>Provide user and customer scope to align answers.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              startSession();
            }}
            className="grid gap-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="copilot-username">Username</Label>
                <Input
                  id="copilot-username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="e.g., alice"
                  autoComplete="off"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="copilot-customer-id">Customer ID</Label>
                <Input
                  id="copilot-customer-id"
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value)}
                  placeholder="e.g., 75"
                  autoComplete="off"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="copilot-current-date">Current date</Label>
              <Input
                id="copilot-current-date"
                type="datetime-local"
                value={currentDate.slice(0, 16)}
                onChange={(event) =>
                  setCurrentDate(
                    event.target.value ? new Date(event.target.value).toISOString() : new Date().toISOString()
                  )
                }
              />
            </div>
            <Button type="submit" disabled={!canStart}>
              Start session
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

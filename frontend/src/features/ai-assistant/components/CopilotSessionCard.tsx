import { User } from "lucide-react";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from "@energus/ennerio-ui";
import { useCopilotSession } from "../hooks/useCopilotSession";

export function CopilotSessionCard() {
  const {
    username,
    customerId,
    setCustomerId,
    startSession,
  } = useCopilotSession();
  const hasUserId = username.trim().length > 0;
  const canStart = hasUserId && customerId.trim().length > 0;

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center">
      <Card className="w-full max-w-xl">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <CardTitle className="text-xl">Select customer</CardTitle>
              <CardDescription>Customer scope is required to start the assistant.</CardDescription>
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
            {!hasUserId ? (
              <p className="text-xs text-muted-foreground">Waiting for user identity from your session token.</p>
            ) : null}
            <Button type="submit" disabled={!canStart}>
              Start session
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

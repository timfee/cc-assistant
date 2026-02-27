import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

/**
 * Basic CC-Assistant Dashboard.
 */
export default function Dashboard() {
  return (
    <div className="p-8 space-y-8">
      <header>
        <h1 className="text-4xl font-bold">CC-Assistant</h1>
        <p className="text-muted-foreground">Self-hosted scheduling management.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Pending Drafts</CardTitle>
          </CardHeader>
          <CardContent>
            <p>No pending drafts to review.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Calendar Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Connected to primary calendar.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

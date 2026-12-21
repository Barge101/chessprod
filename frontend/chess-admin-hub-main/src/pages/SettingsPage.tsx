import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Save } from "lucide-react";

const feePlans = [
  { name: "Monthly", amount: "₹5,000" },
  { name: "Quarterly", amount: "₹13,500" },
  { name: "Half-Yearly", amount: "₹25,000" },
  { name: "Yearly", amount: "₹48,000" },
];

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your academy preferences</p>
        </div>

        <Card className="card-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Fee Plans</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {feePlans.map((plan) => (
              <div key={plan.name} className="flex items-center justify-between py-2">
                <span className="text-sm font-medium">{plan.name}</span>
                <Input defaultValue={plan.amount} className="w-32 text-right" />
              </div>
            ))}
            <Button size="sm" className="mt-2"><Save className="h-4 w-4 mr-2" /> Save Plans</Button>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Payment reminders", desc: "Send SMS/email before due date", default: true },
              { label: "Attendance alerts", desc: "Notify parents if student is absent", default: true },
              { label: "New enquiry alerts", desc: "Get notified for new enquiries", default: false },
              { label: "Monthly reports", desc: "Auto-send monthly reports via email", default: true },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">{item.label}</Label>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Switch defaultChecked={item.default} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Academy Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Academy Name</Label><Input defaultValue="Gambit Chess Academy" className="mt-1.5" /></div>
            <div><Label>Contact Email</Label><Input defaultValue="admin@chessmaster.in" className="mt-1.5" /></div>
            <div><Label>Phone</Label><Input defaultValue="+91 98765 43210" className="mt-1.5" /></div>
            <Button><Save className="h-4 w-4 mr-2" /> Save Changes</Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

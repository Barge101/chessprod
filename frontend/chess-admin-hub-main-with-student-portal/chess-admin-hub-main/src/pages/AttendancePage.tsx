import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save } from "lucide-react";

const studentsInBatch = [
  { name: "Arjun Mehta", present: true },
  { name: "Sneha Patel", present: true },
  { name: "Karan Desai", present: false },
  { name: "Meera Joshi", present: true },
  { name: "Ananya Singh", present: true },
  { name: "Ravi Kumar", present: false },
  { name: "Priya Nair", present: true },
];

export default function AttendancePage() {
  const [attendance, setAttendance] = useState(
    studentsInBatch.map((s) => ({ ...s }))
  );

  const toggle = (index: number) => {
    setAttendance((prev) =>
      prev.map((s, i) => (i === index ? { ...s, present: !s.present } : s))
    );
  };

  const presentCount = attendance.filter((s) => s.present).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Attendance</h1>
          <p className="text-sm text-muted-foreground mt-1">Mark daily attendance for batches</p>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-5">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="w-56">
                <Label>Select Batch</Label>
                <Select defaultValue="mb">
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mb">Morning Beginners</SelectItem>
                    <SelectItem value="ma">Morning Advanced</SelectItem>
                    <SelectItem value="ak">Afternoon Kids</SelectItem>
                    <SelectItem value="ei">Evening Intermediate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-44">
                <Label>Date</Label>
                <Input type="date" defaultValue="2026-03-23" className="mt-1.5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">
                Morning Beginners — {presentCount}/{attendance.length} Present
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {attendance.map((s, i) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium ${s.present ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                      {s.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <span className="text-sm font-medium">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs ${s.present ? "text-success" : "text-muted-foreground"}`}>
                      {s.present ? "Present" : "Absent"}
                    </span>
                    <Switch checked={s.present} onCheckedChange={() => toggle(i)} />
                  </div>
                </div>
              ))}
            </div>
            <Button className="mt-4"><Save className="h-4 w-4 mr-2" /> Save Attendance</Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

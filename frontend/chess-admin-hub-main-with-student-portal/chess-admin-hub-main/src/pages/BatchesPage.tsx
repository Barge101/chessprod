import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";

const batches = [
  { name: "Morning Beginners", coach: "GM Rajesh Kumar", timing: "7:00 - 8:30 AM", capacity: "15/20", status: "Active" },
  { name: "Morning Advanced", coach: "IM Priya Sharma", timing: "9:00 - 10:30 AM", capacity: "12/15", status: "Active" },
  { name: "Afternoon Kids", coach: "FM Arjun Nair", timing: "2:00 - 3:30 PM", capacity: "18/20", status: "Active" },
  { name: "Evening Intermediate", coach: "GM Rajesh Kumar", timing: "5:00 - 6:30 PM", capacity: "20/20", status: "Full" },
  { name: "Evening Advanced", coach: "IM Priya Sharma", timing: "7:00 - 8:30 PM", capacity: "14/18", status: "Active" },
  { name: "Weekend Adults", coach: "FM Arjun Nair", timing: "Sat-Sun 10:00 AM", capacity: "10/12", status: "Active" },
];

export default function BatchesPage() {
  const [open, setOpen] = useState(false);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Batches</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your coaching batches</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Create New Batch</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Batch</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Batch Name</Label><Input placeholder="e.g., Morning Beginners" className="mt-1.5" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Schedule</Label><Input type="date" className="mt-1.5" /></div>
                  <div><Label>Timing</Label><Input placeholder="7:00 - 8:30 AM" className="mt-1.5" /></div>
                </div>
                <div><Label>Assign Coach</Label>
                  <Select><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select coach" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rajesh">GM Rajesh Kumar</SelectItem>
                      <SelectItem value="priya">IM Priya Sharma</SelectItem>
                      <SelectItem value="arjun">FM Arjun Nair</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Max Students</Label><Input type="number" placeholder="20" className="mt-1.5" /></div>
                  <div><Label>Fee Plan</Label>
                    <Select><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monthly - ₹5,000</SelectItem>
                        <SelectItem value="quarterly">Quarterly - ₹13,500</SelectItem>
                        <SelectItem value="yearly">Yearly - ₹48,000</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full" onClick={() => setOpen(false)}>Create Batch</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Batch Name</TableHead>
                  <TableHead>Coach</TableHead>
                  <TableHead>Timing</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((b) => (
                  <TableRow key={b.name}>
                    <TableCell className="font-medium">{b.name}</TableCell>
                    <TableCell>{b.coach}</TableCell>
                    <TableCell className="text-muted-foreground">{b.timing}</TableCell>
                    <TableCell>{b.capacity}</TableCell>
                    <TableCell>
                      <Badge variant={b.status === "Full" ? "destructive" : "secondary"} className={b.status === "Active" ? "bg-success/10 text-success border-0" : ""}>
                        {b.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

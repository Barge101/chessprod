import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search } from "lucide-react";

const students = [
  { name: "Arjun Mehta", age: 14, batch: "Morning Advanced", contact: "+91 98765 43210", fee: "Paid" },
  { name: "Sneha Patel", age: 12, batch: "Morning Beginners", contact: "+91 87654 32109", fee: "Due" },
  { name: "Ravi Kumar", age: 16, batch: "Evening Advanced", contact: "+91 76543 21098", fee: "Paid" },
  { name: "Ananya Singh", age: 10, batch: "Afternoon Kids", contact: "+91 65432 10987", fee: "Paid" },
  { name: "Vikram Rao", age: 35, batch: "Weekend Adults", contact: "+91 54321 09876", fee: "Due" },
  { name: "Meera Joshi", age: 11, batch: "Afternoon Kids", contact: "+91 43210 98765", fee: "Paid" },
  { name: "Karan Desai", age: 15, batch: "Evening Intermediate", contact: "+91 32109 87654", fee: "Paid" },
  { name: "Priya Nair", age: 13, batch: "Morning Advanced", contact: "+91 21098 76543", fee: "Due" },
];

export default function StudentsPage() {
  const [open, setOpen] = useState(false);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Students</h1>
            <p className="text-sm text-muted-foreground mt-1">{students.length} total students enrolled</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Student</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Add New Student</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Full Name</Label><Input placeholder="Student name" className="mt-1.5" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Age</Label><Input type="number" placeholder="12" className="mt-1.5" /></div>
                  <div><Label>Contact</Label><Input placeholder="+91 XXXXX XXXXX" className="mt-1.5" /></div>
                </div>
                <div><Label>Assign Batch</Label>
                  <Select><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select batch" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mb">Morning Beginners</SelectItem>
                      <SelectItem value="ma">Morning Advanced</SelectItem>
                      <SelectItem value="ak">Afternoon Kids</SelectItem>
                      <SelectItem value="ei">Evening Intermediate</SelectItem>
                      <SelectItem value="ea">Evening Advanced</SelectItem>
                      <SelectItem value="wa">Weekend Adults</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Parent/Guardian Contact</Label><Input placeholder="+91 XXXXX XXXXX" className="mt-1.5" /></div>
                <Button className="w-full" onClick={() => setOpen(false)}>Add Student</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="card-shadow">
          <div className="p-4 border-b">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search students..." className="pl-9 bg-secondary border-0" />
            </div>
          </div>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Fee Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((s) => (
                  <TableRow key={s.name}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.age}</TableCell>
                    <TableCell>{s.batch}</TableCell>
                    <TableCell className="text-muted-foreground">{s.contact}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={s.fee === "Paid" ? "bg-success/10 text-success border-0" : "bg-destructive/10 text-destructive border-0"}>
                        {s.fee}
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

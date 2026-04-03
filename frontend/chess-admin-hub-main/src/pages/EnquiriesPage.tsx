import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus } from "lucide-react";

const enquiries = [
  { name: "Amit Verma", phone: "+91 98123 45678", message: "Interested in evening batch for my son (age 10)", date: "2026-03-23" },
  { name: "Deepa Gupta", phone: "+91 87654 12345", message: "Looking for adult weekend coaching", date: "2026-03-22" },
  { name: "Rahul Saxena", phone: "+91 76543 98765", message: "Want to know about advanced batch fees", date: "2026-03-21" },
  { name: "Kavita Iyer", phone: "+91 65432 87654", message: "Can my daughter (8 yrs) join beginners?", date: "2026-03-20" },
  { name: "Suresh Reddy", phone: "+91 54321 76543", message: "Group discount for 3 kids?", date: "2026-03-19" },
];

export default function EnquiriesPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Enquiries</h1>
          <p className="text-sm text-muted-foreground mt-1">{enquiries.length} pending enquiries</p>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enquiries.map((e) => (
                  <TableRow key={e.name}>
                    <TableCell className="font-medium">{e.name}</TableCell>
                    <TableCell className="text-muted-foreground">{e.phone}</TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{e.message}</TableCell>
                    <TableCell className="text-muted-foreground">{e.date}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm"><UserPlus className="h-3.5 w-3.5 mr-1" /> Convert to Student</Button>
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

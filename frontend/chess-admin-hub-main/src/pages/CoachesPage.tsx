import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus } from "lucide-react";

const coaches = [
  { name: "GM Rajesh Kumar", email: "rajesh@chess.com", rating: 2450, batches: ["Morning Beginners", "Evening Intermediate"], students: 35 },
  { name: "IM Priya Sharma", email: "priya@chess.com", rating: 2320, batches: ["Morning Advanced", "Evening Advanced"], students: 26 },
  { name: "FM Arjun Nair", email: "arjun@chess.com", rating: 2180, batches: ["Afternoon Kids", "Weekend Adults"], students: 28 },
];

export default function CoachesPage() {
  const [open, setOpen] = useState(false);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Coaches</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your coaching staff</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Coach</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Add New Coach</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div><Label>Full Name</Label><Input placeholder="Coach name" className="mt-1.5" /></div>
                <div><Label>Email</Label><Input type="email" placeholder="coach@chess.com" className="mt-1.5" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Title</Label><Input placeholder="GM, IM, FM..." className="mt-1.5" /></div>
                  <div><Label>Rating</Label><Input type="number" placeholder="2200" className="mt-1.5" /></div>
                </div>
                <div><Label>Phone</Label><Input placeholder="+91 XXXXX XXXXX" className="mt-1.5" /></div>
                <Button className="w-full" onClick={() => setOpen(false)}>Add Coach</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coaches.map((c) => (
            <Card key={c.name} className="card-shadow hover:card-shadow-hover transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold">{c.name}</h3>
                    <p className="text-sm text-muted-foreground">{c.email}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">Rating: {c.rating}</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <p className="text-xs text-muted-foreground mb-2">Assigned Batches</p>
                  <div className="flex flex-wrap gap-1.5">
                    {c.batches.map((b) => (
                      <Badge key={b} variant="secondary" className="text-xs font-normal">{b}</Badge>
                    ))}
                  </div>
                  <p className="text-sm mt-3"><span className="font-medium">{c.students}</span> <span className="text-muted-foreground">students</span></p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

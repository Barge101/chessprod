import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, MapPin, Calendar, Edit2, GraduationCap } from "lucide-react";
import { useState } from "react";

const profile = {
  name: "Arjun Mehta",
  age: 14,
  email: "arjun.mehta@email.com",
  phone: "+91 98765 43210",
  parentPhone: "+91 98765 00000",
  address: "42 Park Avenue, Mumbai",
  batch: "Morning Advanced",
  coachName: "GM Vishal Anand",
  joinedDate: "March 2025",
  rating: 1450,
  level: "Intermediate",
};

export default function StudentProfilePage() {
  const [editing, setEditing] = useState(false);

  return (
    <StudentLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-semibold">My Profile</h1>
          <p className="text-sm text-muted-foreground mt-1">View and manage your personal information</p>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex items-start gap-6">
              <Avatar className="h-20 w-20 text-xl">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">AM</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">{profile.name}</h2>
                    <p className="text-muted-foreground text-sm mt-0.5">Age {profile.age} · Joined {profile.joinedDate}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setEditing(!editing)}>
                    <Edit2 className="h-4 w-4 mr-1.5" /> {editing ? "Cancel" : "Edit Profile"}
                  </Button>
                </div>
                <div className="flex gap-2 mt-3">
                  <Badge className="bg-primary/10 text-primary border-0">{profile.level}</Badge>
                  <Badge variant="secondary">Rating: {profile.rating}</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="card-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {editing ? (
                <>
                  <div><Label>Email</Label><Input defaultValue={profile.email} className="mt-1.5" /></div>
                  <div><Label>Phone</Label><Input defaultValue={profile.phone} className="mt-1.5" /></div>
                  <div><Label>Parent/Guardian Phone</Label><Input defaultValue={profile.parentPhone} className="mt-1.5" /></div>
                  <div><Label>Address</Label><Input defaultValue={profile.address} className="mt-1.5" /></div>
                  <Button className="w-full" onClick={() => setEditing(false)}>Save Changes</Button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.parentPhone} (Parent)</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.address}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Batch Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{profile.batch}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Mon, Wed, Fri · 7:00 AM – 8:30 AM</span>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Coach</p>
                <p className="text-sm font-medium">{profile.coachName}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </StudentLayout>
  );
}

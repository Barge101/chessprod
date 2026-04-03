import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Student {
  id: string;
  name: string;
  age: string;
  batch: string;
  contact: string;
  guardianContact: string;
  fee: "Paid" | "Due";
}

const initialStudents: Student[] = [
  { id: "arjun-mehta", name: "Arjun Mehta", age: "14", batch: "Morning Advanced", contact: "+91 98765 43210", guardianContact: "+91 98765 43210", fee: "Paid" },
  { id: "sneha-patel", name: "Sneha Patel", age: "12", batch: "Morning Beginners", contact: "+91 87654 32109", guardianContact: "+91 87654 32109", fee: "Due" },
  { id: "ravi-kumar", name: "Ravi Kumar", age: "16", batch: "Evening Advanced", contact: "+91 76543 21098", guardianContact: "+91 76543 21098", fee: "Paid" },
  { id: "ananya-singh", name: "Ananya Singh", age: "10", batch: "Afternoon Kids", contact: "+91 65432 10987", guardianContact: "+91 65432 10987", fee: "Paid" },
  { id: "vikram-rao", name: "Vikram Rao", age: "35", batch: "Weekend Adults", contact: "+91 54321 09876", guardianContact: "+91 54321 09876", fee: "Due" },
  { id: "meera-joshi", name: "Meera Joshi", age: "11", batch: "Afternoon Kids", contact: "+91 43210 98765", guardianContact: "+91 43210 98765", fee: "Paid" },
  { id: "karan-desai", name: "Karan Desai", age: "15", batch: "Evening Intermediate", contact: "+91 32109 87654", guardianContact: "+91 32109 87654", fee: "Paid" },
  { id: "priya-nair", name: "Priya Nair", age: "13", batch: "Morning Advanced", contact: "+91 21098 76543", guardianContact: "+91 21098 76543", fee: "Due" },
];

const batchOptions = [
  "Morning Beginners",
  "Morning Advanced",
  "Afternoon Kids",
  "Evening Intermediate",
  "Evening Advanced",
  "Weekend Adults",
];

const emptyStudentForm = {
  name: "",
  age: "",
  batch: "",
  contact: "",
  guardianContact: "",
  fee: "Due" as "Paid" | "Due",
};

export default function StudentsPage() {
  const [students, setStudents] = useState(initialStudents);
  const [searchTerm, setSearchTerm] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [addForm, setAddForm] = useState(emptyStudentForm);
  const [editForm, setEditForm] = useState(emptyStudentForm);

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return students;

    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.batch.toLowerCase().includes(query) ||
        student.contact.toLowerCase().includes(query)
    );
  }, [searchTerm, students]);

  const handleAddStudent = () => {
    if (!addForm.name.trim() || !addForm.age.trim() || !addForm.batch || !addForm.contact.trim() || !addForm.guardianContact.trim()) {
      toast.error("Please fill all student details");
      return;
    }

    const newStudent: Student = {
      id: `${addForm.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      name: addForm.name.trim(),
      age: addForm.age.trim(),
      batch: addForm.batch,
      contact: addForm.contact.trim(),
      guardianContact: addForm.guardianContact.trim(),
      fee: addForm.fee,
    };

    setStudents((prev) => [...prev, newStudent]);
    setAddForm(emptyStudentForm);
    setAddOpen(false);
    toast.success(`Student "${newStudent.name}" added successfully`);
  };

  const openEditDialog = (student: Student) => {
    setSelectedStudentId(student.id);
    setEditForm({
      name: student.name,
      age: student.age,
      batch: student.batch,
      contact: student.contact,
      guardianContact: student.guardianContact,
      fee: student.fee,
    });
    setEditOpen(true);
  };

  const openDeleteDialog = (student: Student) => {
    setSelectedStudentId(student.id);
    setDeleteOpen(true);
  };

  const handleSaveStudent = () => {
    if (!selectedStudentId) return;

    if (!editForm.name.trim() || !editForm.age.trim() || !editForm.batch || !editForm.contact.trim() || !editForm.guardianContact.trim()) {
      toast.error("Please fill all student details");
      return;
    }

    setStudents((prev) =>
      prev.map((student) =>
        student.id === selectedStudentId
          ? {
              ...student,
              name: editForm.name.trim(),
              age: editForm.age.trim(),
              batch: editForm.batch,
              contact: editForm.contact.trim(),
              guardianContact: editForm.guardianContact.trim(),
              fee: editForm.fee,
            }
          : student
      )
    );

    toast.success(`Student "${editForm.name}" updated successfully`);
    setEditOpen(false);
    setSelectedStudentId(null);
  };

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const handleDeleteStudent = () => {
    if (!selectedStudent) return;

    setStudents((prev) => prev.filter((student) => student.id !== selectedStudent.id));
    toast.success(`Student "${selectedStudent.name}" deleted successfully`);
    setDeleteOpen(false);
    setSelectedStudentId(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Students</h1>
            <p className="text-sm text-muted-foreground mt-1">{students.length} total students enrolled</p>
          </div>
          <Dialog
            open={addOpen}
            onOpenChange={(open) => {
              setAddOpen(open);
              if (!open) {
                setAddForm(emptyStudentForm);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Add Student</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Add New Student</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label>Full Name</Label>
                  <Input
                    placeholder="Student name"
                    className="mt-1.5"
                    value={addForm.name}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Age</Label>
                    <Input
                      type="number"
                      placeholder="12"
                      className="mt-1.5"
                      value={addForm.age}
                      onChange={(e) => setAddForm((prev) => ({ ...prev, age: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Contact</Label>
                    <Input
                      placeholder="+91 XXXXX XXXXX"
                      className="mt-1.5"
                      value={addForm.contact}
                      onChange={(e) => setAddForm((prev) => ({ ...prev, contact: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label>Assign Batch</Label>
                  <Select value={addForm.batch} onValueChange={(value) => setAddForm((prev) => ({ ...prev, batch: value }))}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select batch" /></SelectTrigger>
                    <SelectContent>
                      {batchOptions.map((batch) => (
                        <SelectItem key={batch} value={batch}>{batch}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Parent/Guardian Contact</Label>
                  <Input
                    placeholder="+91 XXXXX XXXXX"
                    className="mt-1.5"
                    value={addForm.guardianContact}
                    onChange={(e) => setAddForm((prev) => ({ ...prev, guardianContact: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Fee Status</Label>
                  <Select value={addForm.fee} onValueChange={(value: "Paid" | "Due") => setAddForm((prev) => ({ ...prev, fee: value }))}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Paid">Paid</SelectItem>
                      <SelectItem value="Due">Due</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" onClick={handleAddStudent}>Add Student</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="card-shadow">
          <div className="p-4 border-b">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                className="pl-9 bg-secondary border-0"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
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
                  <TableHead className="w-[220px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.age}</TableCell>
                    <TableCell>{student.batch}</TableCell>
                    <TableCell className="text-muted-foreground">{student.contact}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={student.fee === "Paid" ? "bg-success/10 text-success border-0" : "bg-destructive/10 text-destructive border-0"}>
                        {student.fee}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          style={{ backgroundColor: "#f1f5f9", borderColor: "#cbd5e1", color: "#334155" }}
                          className="hover:opacity-90"
                          onClick={() => openEditDialog(student)}
                        >
                          <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          style={{ backgroundColor: "#ef4444", color: "#ffffff" }}
                          className="border border-red-500 hover:opacity-90"
                          onClick={() => openDeleteDialog(student)}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog
          open={deleteOpen}
          onOpenChange={(open) => {
            setDeleteOpen(open);
            if (!open) {
              setSelectedStudentId(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-sm">
            <DialogHeader><DialogTitle>Delete Student</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete "{selectedStudent?.name}"? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
                <Button variant="destructive" onClick={handleDeleteStudent}>Delete</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog
          open={editOpen}
          onOpenChange={(open) => {
            setEditOpen(open);
            if (!open) {
              setSelectedStudentId(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Edit Student</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Full Name</Label>
                <Input value={editForm.name} className="mt-1.5" onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Age</Label>
                  <Input type="number" value={editForm.age} className="mt-1.5" onChange={(e) => setEditForm((prev) => ({ ...prev, age: e.target.value }))} />
                </div>
                <div>
                  <Label>Contact</Label>
                  <Input value={editForm.contact} className="mt-1.5" onChange={(e) => setEditForm((prev) => ({ ...prev, contact: e.target.value }))} />
                </div>
              </div>
              <div>
                <Label>Assign Batch</Label>
                <Select value={editForm.batch} onValueChange={(value) => setEditForm((prev) => ({ ...prev, batch: value }))}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select batch" /></SelectTrigger>
                  <SelectContent>
                    {batchOptions.map((batch) => (
                      <SelectItem key={batch} value={batch}>{batch}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Parent/Guardian Contact</Label>
                <Input value={editForm.guardianContact} className="mt-1.5" onChange={(e) => setEditForm((prev) => ({ ...prev, guardianContact: e.target.value }))} />
              </div>
              <div>
                <Label>Fee Status</Label>
                <Select value={editForm.fee} onValueChange={(value: "Paid" | "Due") => setEditForm((prev) => ({ ...prev, fee: value }))}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Due">Due</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleSaveStudent}>Save Changes</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

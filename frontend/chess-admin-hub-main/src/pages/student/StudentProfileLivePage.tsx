import { FormEvent, useEffect, useState } from "react";
import { StudentLayout } from "@/components/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Mail,
  Phone,
  MapPin,
  Edit2,
  GraduationCap,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import {
  changeMyPassword,
  fetchMyProfile,
  updateMyProfile,
  type UserProfileResponse,
} from "@/lib/auth";
import { toast } from "@/components/ui/sonner";
import { normalizePhoneNumberInput } from "@/lib/phone";

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "ST";
}

export default function StudentProfileLivePage() {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    alternatePhoneNumber: "",
    age: "",
    address: "",
    parentName: "",
    parentContact: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetchMyProfile()
      .then((response) => {
        setProfile(response);
        setForm({
          firstName: response.firstName,
          lastName: response.lastName,
          email: response.email,
          phoneNumber: response.phoneNumber || "",
          alternatePhoneNumber: response.alternatePhoneNumber || "",
          age: response.age != null ? String(response.age) : "",
          address: response.address || "",
          parentName: response.parentName || "",
          parentContact: response.parentContact || "",
        });
      })
      .catch((error) => {
        const message =
          error instanceof Error
            ? error.message
            : "Unable to load your profile right now.";
        toast.error(message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    try {
      const updatedAuth = await updateMyProfile({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phoneNumber: form.phoneNumber,
        alternatePhoneNumber: form.alternatePhoneNumber,
        age: form.age.trim() ? Number(form.age) : null,
        address: form.address.trim() || null,
        parentName: form.parentName.trim() || null,
        parentContact: form.parentContact.trim() || null,
      });
      const latestProfile = await fetchMyProfile();

      setProfile(latestProfile);
      setForm({
        firstName: updatedAuth.firstName,
        lastName: updatedAuth.lastName,
        email: updatedAuth.email,
        phoneNumber: updatedAuth.phoneNumber || "",
        alternatePhoneNumber: latestProfile.alternatePhoneNumber || "",
        age: latestProfile.age != null ? String(latestProfile.age) : "",
        address: latestProfile.address || "",
        parentName: latestProfile.parentName || "",
        parentContact: latestProfile.parentContact || "",
      });
      setEditDialogOpen(false);
      toast.success("Profile updated successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update your profile right now.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    setSavingPassword(true);

    try {
      await changeMyPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setEditDialogOpen(false);
      toast.success("Password updated successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update your password right now.";
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <StudentLayout>
        <div className="max-w-4xl space-y-6">
          <div>
            <h1 className="text-2xl font-semibold">My Profile</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Loading your profile...
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  if (!profile) {
    return (
      <StudentLayout>
        <div className="max-w-4xl space-y-6">
          <div>
            <h1 className="text-2xl font-semibold">My Profile</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Unable to load profile details right now.
            </p>
          </div>
        </div>
      </StudentLayout>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <StudentLayout>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">My Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage your personal information
          </p>
        </div>

        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex items-start gap-6">
              <Avatar className="h-20 w-20 text-xl">
                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                  {getInitials(profile.firstName, profile.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">{fullName}</h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {profile.age != null
                        ? `Age ${profile.age}`
                        : "Age not added yet"}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditDialogOpen(true)}
                  >
                    <Edit2 className="mr-1.5 h-4 w-4" /> Edit Profile
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge className="border-0 bg-primary/10 text-primary">
                    {profile.batchName || "Batch not assigned"}
                  </Badge>
                  <Badge variant="secondary">{profile.role}</Badge>
                  {profile.chessComProfile?.verified ? (
                    <Badge variant="secondary">
                      <ShieldCheck className="mr-1 h-3 w-3" /> Chess.com
                      Verified
                    </Badge>
                  ) : null}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="card-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>
                  {profile.phoneNumber || "WhatsApp number not added yet"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>
                  {profile.alternatePhoneNumber ||
                    "Alternate mobile not added yet"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>
                  {profile.parentContact || "Parent contact not added yet"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{profile.address || "Address not added yet"}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Academy Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {profile.batchName || "Batch not assigned yet"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <UserRound className="h-4 w-4 text-muted-foreground" />
                <span>{profile.coachName || "Coach not assigned yet"}</span>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Parent / Guardian
                  </p>
                  <p className="font-medium">
                    {profile.parentName || "Not added yet"}
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Chess.com Username
                  </p>
                  <p className="font-medium">
                    {profile.chessComProfile?.username || "Not linked yet"}
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Chess.com Title
                  </p>
                  <p className="font-medium">
                    {profile.chessComProfile?.title || "None"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Dialog
          open={editDialogOpen}
          onOpenChange={(open) => {
            setEditDialogOpen(open);
            if (open && profile) {
              setForm({
                firstName: profile.firstName,
                lastName: profile.lastName,
                email: profile.email,
                phoneNumber: profile.phoneNumber || "",
                alternatePhoneNumber: profile.alternatePhoneNumber || "",
                age: profile.age != null ? String(profile.age) : "",
                address: profile.address || "",
                parentName: profile.parentName || "",
                parentContact: profile.parentContact || "",
              });
              setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
              });
            }
          }}
        >
          <DialogContent className="max-h-[calc(100vh-2rem)] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
              <DialogDescription>
                Update your personal details or change your password.
              </DialogDescription>
            </DialogHeader>
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="password">Password</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-5">
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="student-first-name">First Name</Label>
                      <Input
                        id="student-first-name"
                        className="mt-1.5"
                        value={form.firstName}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            firstName: event.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="student-last-name">Last Name</Label>
                      <Input
                        id="student-last-name"
                        className="mt-1.5"
                        value={form.lastName}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            lastName: event.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="student-email">Email</Label>
                      <Input
                        id="student-email"
                        type="email"
                        className="mt-1.5"
                        value={form.email}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            email: event.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="student-phone">WhatsApp Number</Label>
                      <Input
                        id="student-phone"
                        type="tel"
                        className="mt-1.5"
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        value={form.phoneNumber}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            phoneNumber: normalizePhoneNumberInput(
                              event.target.value,
                            ),
                          }))
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="student-alternate-phone">
                        Alternate Mobile Number
                      </Label>
                      <Input
                        id="student-alternate-phone"
                        type="tel"
                        className="mt-1.5"
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        maxLength={10}
                        value={form.alternatePhoneNumber}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            alternatePhoneNumber: normalizePhoneNumberInput(
                              event.target.value,
                            ),
                          }))
                        }
                        placeholder="Optional"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="student-age">Age</Label>
                      <Input
                        id="student-age"
                        type="number"
                        min={1}
                        className="mt-1.5"
                        value={form.age}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            age: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="student-parent-name">
                        Parent / Guardian Name
                      </Label>
                      <Input
                        id="student-parent-name"
                        className="mt-1.5"
                        value={form.parentName}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            parentName: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="student-parent-contact">
                      Parent / Guardian Contact
                    </Label>
                    <Input
                      id="student-parent-contact"
                      type="tel"
                      className="mt-1.5"
                      inputMode="numeric"
                      pattern="[0-9]{0,10}"
                      maxLength={10}
                      value={form.parentContact}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          parentContact: normalizePhoneNumberInput(
                            event.target.value,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="student-address">Address</Label>
                    <Input
                      id="student-address"
                      className="mt-1.5"
                      value={form.address}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          address: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <DialogFooter className="sticky bottom-0 border-t bg-background px-0 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditDialogOpen(false)}
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                      {saving ? "Saving..." : "Save Profile"}
                    </Button>
                  </DialogFooter>
                </form>
              </TabsContent>

              <TabsContent value="password" className="mt-5">
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="student-current-password">
                      Current Password
                    </Label>
                    <Input
                      id="student-current-password"
                      type="password"
                      className="mt-1.5"
                      autoComplete="current-password"
                      value={passwordForm.currentPassword}
                      onChange={(event) =>
                        setPasswordForm((current) => ({
                          ...current,
                          currentPassword: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="student-new-password">New Password</Label>
                      <Input
                        id="student-new-password"
                        type="password"
                        className="mt-1.5"
                        autoComplete="new-password"
                        value={passwordForm.newPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({
                            ...current,
                            newPassword: event.target.value,
                          }))
                        }
                        minLength={6}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="student-confirm-password">
                        Confirm Password
                      </Label>
                      <Input
                        id="student-confirm-password"
                        type="password"
                        className="mt-1.5"
                        autoComplete="new-password"
                        value={passwordForm.confirmPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({
                            ...current,
                            confirmPassword: event.target.value,
                          }))
                        }
                        minLength={6}
                        required
                      />
                    </div>
                  </div>
                  <DialogFooter className="sticky bottom-0 border-t bg-background px-0 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditDialogOpen(false)}
                      disabled={savingPassword}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={savingPassword}>
                      {savingPassword ? "Updating..." : "Update Password"}
                    </Button>
                  </DialogFooter>
                </form>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>
    </StudentLayout>
  );
}

import { FormEvent, useState } from "react";
import { LogOut, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { changeMyPassword, clearStoredAuth, getStoredUser, updateMyProfile } from "@/lib/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { normalizePhoneNumberInput } from "@/lib/phone";

interface DashboardHeaderProps {
  profileShortcutEnabled?: boolean;
}

export function DashboardHeader({ profileShortcutEnabled = true }: DashboardHeaderProps) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const user = getStoredUser();
  const userName = user ? `${user.firstName} ${user.lastName}`.trim() : "Admin User";
  const userEmail = user?.email || "admin@chess.com";
  const userPhone = user?.phoneNumber || "";
  const initials = user
    ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
    : "AU";
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: userEmail,
    phoneNumber: userPhone,
    alternatePhoneNumber: user?.alternatePhoneNumber || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  function handleLogout() {
    clearStoredAuth();
    navigate("/", { replace: true });
  }

  function openProfile() {
    setProfileForm({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phoneNumber: user?.phoneNumber || "",
      alternatePhoneNumber: user?.alternatePhoneNumber || "",
    });
    setProfileOpen(true);
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true);

    try {
      const response = await updateMyProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        email: profileForm.email,
        phoneNumber: profileForm.phoneNumber,
        alternatePhoneNumber: profileForm.alternatePhoneNumber,
      });

      setProfileForm((current) => ({
        ...current,
        firstName: response.firstName,
        lastName: response.lastName,
        email: response.email,
        phoneNumber: response.phoneNumber || "",
        alternatePhoneNumber: response.alternatePhoneNumber || "",
      }));
      toast.success("Profile updated successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update profile right now.";
      toast.error(message);
    } finally {
      setSavingProfile(false);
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
      toast.success("Password updated successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update password right now.";
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card px-6">
      <div className="flex items-center">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={profileShortcutEnabled ? openProfile : undefined}
          className="flex items-center gap-3 rounded-md p-1 text-left transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:hover:bg-transparent"
          aria-label="Edit profile"
          disabled={!profileShortcutEnabled}
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:block">
            <p className="text-sm font-medium leading-none">{userName}</p>
            <p className="text-xs text-muted-foreground">{userEmail}</p>
          </div>
        </button>
        <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Logout">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>

      <Dialog open={profileShortcutEnabled && profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserRound className="h-5 w-5" />
              My Profile
            </DialogTitle>
            <DialogDescription>Update your account details and login password.</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="password">Password</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="mt-5">
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="profile-first-name">First Name</Label>
                    <Input
                      id="profile-first-name"
                      className="mt-1.5"
                      value={profileForm.firstName}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, firstName: event.target.value }))
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="profile-last-name">Last Name</Label>
                    <Input
                      id="profile-last-name"
                      className="mt-1.5"
                      value={profileForm.lastName}
                      onChange={(event) =>
                        setProfileForm((current) => ({ ...current, lastName: event.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="profile-email">Email</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    className="mt-1.5"
                    value={profileForm.email}
                    onChange={(event) => setProfileForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="profile-phone">WhatsApp Number</Label>
                  <Input
                    id="profile-phone"
                    type="tel"
                    className="mt-1.5"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={profileForm.phoneNumber}
                    onChange={(event) =>
                      setProfileForm((current) => ({
                        ...current,
                        phoneNumber: normalizePhoneNumberInput(event.target.value),
                      }))
                    }
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="profile-alternate-phone">Alternate Mobile Number</Label>
                  <Input
                    id="profile-alternate-phone"
                    type="tel"
                    className="mt-1.5"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={profileForm.alternatePhoneNumber}
                    onChange={(event) =>
                      setProfileForm((current) => ({
                        ...current,
                        alternatePhoneNumber: normalizePhoneNumberInput(event.target.value),
                      }))
                    }
                    placeholder="Optional"
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={savingProfile}>
                    {savingProfile ? "Saving..." : "Save Profile"}
                  </Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="password" className="mt-5">
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input
                    id="current-password"
                    type="password"
                    className="mt-1.5"
                    autoComplete="current-password"
                    value={passwordForm.currentPassword}
                    onChange={(event) =>
                      setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))
                    }
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      className="mt-1.5"
                      autoComplete="new-password"
                      value={passwordForm.newPassword}
                      onChange={(event) =>
                        setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))
                      }
                      minLength={6}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      className="mt-1.5"
                      autoComplete="new-password"
                      value={passwordForm.confirmPassword}
                      onChange={(event) =>
                        setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))
                      }
                      minLength={6}
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={savingPassword}>
                    {savingPassword ? "Updating..." : "Update Password"}
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </header>
  );
}

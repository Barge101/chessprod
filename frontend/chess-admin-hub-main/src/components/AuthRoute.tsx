import { ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { clearStoredAuth, fetchCurrentUser, getStoredUser, isAuthenticated, type UserRole } from "@/lib/auth";

interface AuthRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

function getDefaultRouteForRole(role: UserRole) {
  if (role === "STUDENT") {
    return "/student";
  }

  return "/dashboard";
}

export function ProtectedRoute({ children, allowedRoles }: AuthRouteProps) {
  const location = useLocation();
  const [status, setStatus] = useState<"loading" | "ready" | "unauthenticated">(
    isAuthenticated() ? "loading" : "unauthenticated",
  );
  const [userRole, setUserRole] = useState<UserRole | null>(getStoredUser()?.role ?? null);

  useEffect(() => {
    if (!isAuthenticated()) {
      setStatus("unauthenticated");
      return;
    }

    let active = true;

    fetchCurrentUser()
      .then((user) => {
        if (active) {
          setUserRole(user.role);
          setStatus("ready");
        }
      })
      .catch(() => {
        clearStoredAuth();
        if (active) {
          setStatus("unauthenticated");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="text-sm text-muted-foreground">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
    return <Navigate to={getDefaultRouteForRole(userRole)} replace />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: AuthRouteProps) {
  const [status, setStatus] = useState<"loading" | "public" | "authenticated">(
    isAuthenticated() ? "loading" : "public",
  );

  useEffect(() => {
    if (!isAuthenticated()) {
      setStatus("public");
      return;
    }

    const storedUser = getStoredUser();
    if (storedUser) {
      setStatus("authenticated");
      return;
    }

    let active = true;

    fetchCurrentUser()
      .then(() => {
        if (active) {
          setStatus("authenticated");
        }
      })
      .catch(() => {
        clearStoredAuth();
        if (active) {
          setStatus("public");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="text-sm text-muted-foreground">Restoring your session...</p>
        </div>
      </div>
    );
  }

  if (status === "authenticated") {
    const storedUser = getStoredUser();
    return <Navigate to={storedUser ? getDefaultRouteForRole(storedUser.role) : "/dashboard"} replace />;
  }

  return <>{children}</>;
}

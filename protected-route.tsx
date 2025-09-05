import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "./queryClient";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  const { user, isLoading } = useAuth();

  // Check if system is in maintenance mode
  const { data: settings, isLoading: isLoadingSettings } = useQuery({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/settings");
      return res.json();
    },
    // Only perform this check if user is not an admin
    enabled: !!user && user.role !== "admin",
  });

  if (isLoading || isLoadingSettings) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  // If in maintenance mode and user is not admin, show maintenance message
  if (settings?.maintenanceMode && user.role !== "admin") {
    return (
      <Route path={path}>
        <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
          <div className="w-full max-w-md space-y-4">
            <h1 className="text-2xl font-bold">Maintenance en cours</h1>
            <p className="text-muted-foreground">
              {settings.maintenanceMessage || "Le site est actuellement en maintenance. Veuillez réessayer plus tard."}
            </p>
          </div>
        </div>
      </Route>
    );
  }

  return <Route path={path} component={Component} />;
}

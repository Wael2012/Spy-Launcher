import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function NotificationsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    // Rediriger vers la page d'accueil car cette page a été désactivée
    toast({
      title: "Page désactivée",
      description: "La page de notifications a été temporairement désactivée",
      variant: "destructive",
    });
    
    setLocation("/");
  }, [toast, setLocation]);

  return null;
}
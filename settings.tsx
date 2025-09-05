import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [confirmMaintenanceMode, setConfirmMaintenanceMode] = useState(false);
  
  const { data: settings, isLoading } = useQuery({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/settings");
      return res.json();
    },
    onSuccess: (data) => {
      setMaintenanceMode(data.maintenanceMode);
      setMaintenanceMessage(data.maintenanceMessage || "");
    },
  });
  
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: { maintenanceMode: boolean; maintenanceMessage?: string }) => {
      const res = await apiRequest("PATCH", "/api/settings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Paramètres mis à jour",
        description: "Les paramètres ont été mis à jour avec succès",
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleToggleMaintenanceMode = (checked: boolean) => {
    if (checked) {
      setConfirmMaintenanceMode(true);
    } else {
      setMaintenanceMode(false);
      updateSettingsMutation.mutate({
        maintenanceMode: false,
        maintenanceMessage,
      });
    }
  };
  
  const confirmEnableMaintenanceMode = () => {
    setMaintenanceMode(true);
    updateSettingsMutation.mutate({
      maintenanceMode: true,
      maintenanceMessage,
    });
    setConfirmMaintenanceMode(false);
  };
  
  const saveMaintenanceMessage = () => {
    updateSettingsMutation.mutate({
      maintenanceMode,
      maintenanceMessage,
    });
  };

  return (
    <div className="h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200">
      <Sidebar collapsed={!sidebarOpen} onToggle={handleToggleSidebar} />
      
      <div className="flex flex-col md:ml-64 min-h-screen">
        <Header onToggleSidebar={handleToggleSidebar} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Paramètres</h2>
          </div>
          
          <Tabs defaultValue="general" className="space-y-4">
            <TabsList>
              <TabsTrigger value="general">Général</TabsTrigger>
              <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
            </TabsList>
            
            <TabsContent value="general">
              <Card>
                <CardHeader>
                  <CardTitle>Paramètres généraux</CardTitle>
                  <CardDescription>
                    Configurez les paramètres généraux de la plateforme
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Aucun paramètre général disponible pour le moment.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="maintenance">
              <Card>
                <CardHeader>
                  <CardTitle>Mode maintenance</CardTitle>
                  <CardDescription>
                    Activez le mode maintenance pour rendre la plateforme inaccessible aux utilisateurs non-administrateurs
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={maintenanceMode} 
                          onCheckedChange={handleToggleMaintenanceMode}
                          id="maintenance-mode"
                        />
                        <label 
                          htmlFor="maintenance-mode" 
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Mode maintenance {maintenanceMode ? "activé" : "désactivé"}
                        </label>
                      </div>
                      
                      {maintenanceMode && (
                        <div className="mt-4 space-y-2">
                          <label 
                            htmlFor="maintenance-message" 
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            Message de maintenance
                          </label>
                          <Textarea 
                            id="maintenance-message" 
                            placeholder="Entrez le message qui sera affiché aux utilisateurs pendant la maintenance" 
                            value={maintenanceMessage}
                            onChange={(e) => setMaintenanceMessage(e.target.value)}
                            className="resize-none"
                            rows={4}
                          />
                          <Button 
                            onClick={saveMaintenanceMessage}
                            disabled={updateSettingsMutation.isPending}
                          >
                            {updateSettingsMutation.isPending ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Enregistrement...
                              </>
                            ) : (
                              "Enregistrer le message"
                            )}
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
                {maintenanceMode && (
                  <CardFooter className="bg-amber-100 dark:bg-amber-900/20 p-4 rounded-b-lg">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-amber-800 dark:text-amber-300">Mode maintenance actif</p>
                        <p className="text-amber-700 dark:text-amber-400">
                          Les utilisateurs non-administrateurs ne peuvent pas accéder à la plateforme.
                        </p>
                      </div>
                    </div>
                  </CardFooter>
                )}
              </Card>
            </TabsContent>
          </Tabs>
          
          {/* Confirmation Modal */}
          <AlertDialog open={confirmMaintenanceMode} onOpenChange={setConfirmMaintenanceMode}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Activer le mode maintenance ?</AlertDialogTitle>
                <AlertDialogDescription>
                  En activant le mode maintenance, tous les utilisateurs non-administrateurs seront déconnectés et ne pourront pas accéder à la plateforme.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={confirmEnableMaintenanceMode}>Confirmer</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </main>
      </div>
    </div>
  );
}

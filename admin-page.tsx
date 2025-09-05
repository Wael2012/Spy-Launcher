import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Game, User } from "@shared/schema";
import { AddGameModal } from "@/components/games/add-game-modal";
import { Loader2, Plus, Edit, Trash2, Ban, CheckCircle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Redirect } from "wouter";

export default function AdminPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [showAddGame, setShowAddGame] = useState(false);
  const [activeTab, setActiveTab] = useState("games");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showBanDialog, setShowBanDialog] = useState(false);
  const [banDuration, setBanDuration] = useState("7");
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);

  // Guard: redirect non-admin users
  if (user?.role !== "admin") {
    return <Redirect to="/" />;
  }

  // Games query
  const { 
    data: games, 
    isLoading: isLoadingGames 
  } = useQuery({
    queryKey: ["/api/games"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/games");
      return res.json();
    },
  });

  // Users query
  const { 
    data: users, 
    isLoading: isLoadingUsers 
  } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/users");
      return res.json();
    },
  });

  // Settings query
  const { 
    data: settings, 
    isLoading: isLoadingSettings 
  } = useQuery({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/settings");
      return res.json();
    },
  });

  // Update game status mutation
  const updateGameStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number, status: string }) => {
      const res = await apiRequest("PATCH", `/api/games/${id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      toast({
        title: "Statut mis à jour",
        description: "Le statut du jeu a été mis à jour avec succès",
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

  // Delete game mutation
  const deleteGameMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/games/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      toast({
        title: "Jeu supprimé",
        description: "Le jeu a été supprimé avec succès",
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

  // Ban user mutation
  const banUserMutation = useMutation({
    mutationFn: async ({ userId, banDuration }: { userId: number, banDuration: string }) => {
      const res = await apiRequest("POST", `/api/users/${userId}/ban`, { banDuration });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setShowBanDialog(false);
      toast({
        title: "Utilisateur banni",
        description: "L'utilisateur a été banni avec succès",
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

  // Unban user mutation
  const unbanUserMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await apiRequest("POST", `/api/users/${userId}/unban`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Utilisateur débanni",
        description: "L'utilisateur a été débanni avec succès",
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

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: { maintenanceMode: boolean, maintenanceMessage: string }) => {
      const res = await apiRequest("PATCH", "/api/settings", settings);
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

  const handleBanUser = (user: User) => {
    setSelectedUser(user);
    setShowBanDialog(true);
  };

  const handleConfirmBan = () => {
    if (!selectedUser) return;
    banUserMutation.mutate({ userId: selectedUser.id, banDuration });
  };

  const handleUnbanUser = (userId: number) => {
    unbanUserMutation.mutate(userId);
  };

  const handleUpdateMaintenanceMode = () => {
    updateSettingsMutation.mutate({
      maintenanceMode: isMaintenanceMode,
      maintenanceMessage: maintenanceMessage || "Le site est en maintenance. Veuillez réessayer plus tard."
    });
  };

  // Initialize settings state when data is loaded
  useEffect(() => {
    if (settings) {
      setIsMaintenanceMode(settings.maintenanceMode);
      setMaintenanceMessage(settings.maintenanceMessage || "");
    }
  }, [settings]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200 overflow-y-auto">
      <Sidebar collapsed={!sidebarOpen} onToggle={handleToggleSidebar} />
      
      <div className="flex flex-col md:ml-64 min-h-screen">
        <Header onToggleSidebar={handleToggleSidebar} />
        
        <main className="flex-1 p-4 sm:p-6 pb-20 scrollable min-h-0">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Panneau d'Administration</h2>
            <p className="text-muted-foreground">Gérez tous les aspects de votre plateforme de jeux</p>
          </div>
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="games">Jeux</TabsTrigger>
              <TabsTrigger value="users">Utilisateurs</TabsTrigger>
              <TabsTrigger value="settings">Paramètres</TabsTrigger>
            </TabsList>
            
            {/* Games Management */}
            <TabsContent value="games">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">Gestion des Jeux</h3>
                <Button onClick={() => setShowAddGame(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un jeu
                </Button>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Liste des jeux</CardTitle>
                  <CardDescription>
                    {games?.length || 0} jeux au total
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingGames ? (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : games?.length ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Titre</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead>Date d'ajout</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {games.map((game: Game) => (
                          <TableRow key={game.id}>
                            <TableCell className="font-medium">{game.title}</TableCell>
                            <TableCell>
                              <Badge className={
                                game.status === "available" 
                                  ? "bg-green-500" 
                                  : game.status === "upcoming" 
                                    ? "bg-amber-500" 
                                    : "bg-red-500"
                              }>
                                {game.status === "available" 
                                  ? "Disponible" 
                                  : game.status === "upcoming" 
                                    ? "À venir" 
                                    : "En maintenance"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {new Date(game.createdAt).toLocaleDateString("fr-FR")}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                {game.status !== "available" && (
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => updateGameStatusMutation.mutate({ id: game.id, status: "available" })}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Disponible
                                  </Button>
                                )}
                                {game.status !== "maintenance" && (
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => updateGameStatusMutation.mutate({ id: game.id, status: "maintenance" })}
                                  >
                                    <RefreshCw className="h-4 w-4 mr-1" />
                                    Maintenance
                                  </Button>
                                )}
                                <Button 
                                  variant="destructive" 
                                  size="sm"
                                  onClick={() => deleteGameMutation.mutate(game.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Aucun jeu disponible pour le moment.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Users Management */}
            <TabsContent value="users">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">Gestion des Utilisateurs</h3>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Liste des utilisateurs</CardTitle>
                  <CardDescription>
                    {users?.filter((u: User) => u.id !== user?.id).length || 0} membres enregistrés
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingUsers ? (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : users?.filter((u: User) => u.id !== user?.id).length ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nom d'utilisateur</TableHead>
                          <TableHead>Rôle</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.filter((u: User) => u.id !== user?.id).map((user: User) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.username}</TableCell>
                            <TableCell>
                              <Badge variant={user.role === "admin" ? "default" : "outline"}>
                                {user.role === "admin" ? "Administrateur" : "Membre"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {user.isBanned ? (
                                <Badge variant="destructive">Banni</Badge>
                              ) : (
                                <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                                  Actif
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                {user.isBanned ? (
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleUnbanUser(user.id)}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Débannir
                                  </Button>
                                ) : (
                                  <Button 
                                    variant="destructive" 
                                    size="sm"
                                    onClick={() => handleBanUser(user)}
                                  >
                                    <Ban className="h-4 w-4 mr-1" />
                                    Bannir
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Aucun utilisateur disponible pour le moment.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Global Settings */}
            <TabsContent value="settings">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">Paramètres du Site</h3>
              </div>
              
              <div className="grid gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Mode Maintenance</CardTitle>
                    <CardDescription>
                      Activez le mode maintenance pour empêcher l'accès au site pendant les mises à jour
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoadingSettings ? (
                      <div className="flex justify-center items-center h-32">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center space-x-4">
                          <Switch
                            id="maintenance-mode"
                            checked={isMaintenanceMode}
                            onCheckedChange={setIsMaintenanceMode}
                          />
                          <Label htmlFor="maintenance-mode">Activer le mode maintenance</Label>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="maintenance-message">Message de maintenance</Label>
                          <Textarea
                            id="maintenance-message"
                            value={maintenanceMessage}
                            onChange={(e) => setMaintenanceMessage(e.target.value)}
                            placeholder="Le site est en maintenance. Veuillez réessayer plus tard."
                            className="resize-none"
                            rows={3}
                          />
                        </div>
                        
                        <Button 
                          className="w-full" 
                          onClick={handleUpdateMaintenanceMode}
                          disabled={updateSettingsMutation.isPending}
                        >
                          {updateSettingsMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Mise à jour...
                            </>
                          ) : (
                            "Mettre à jour les paramètres"
                          )}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
          
          {/* Add Game Modal */}
          <AddGameModal
            open={showAddGame}
            onOpenChange={setShowAddGame}
          />
          
          {/* Ban User Dialog */}
          <Dialog open={showBanDialog} onOpenChange={setShowBanDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bannir l'utilisateur</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p>
                  Vous êtes sur le point de bannir <span className="font-medium">{selectedUser?.username}</span>.
                  Veuillez indiquer la durée du bannissement en jours.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="ban-duration">Durée du bannissement (jours)</Label>
                  <Input
                    id="ban-duration"
                    type="number"
                    min="1"
                    value={banDuration}
                    onChange={(e) => setBanDuration(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => setShowBanDialog(false)}
                >
                  Annuler
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleConfirmBan}
                  disabled={banUserMutation.isPending}
                >
                  {banUserMutation.isPending ? "Traitement..." : "Bannir"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
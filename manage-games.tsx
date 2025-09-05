import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Game } from "@shared/schema";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { AddGameModal } from "@/components/games/add-game-modal";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Loader2, Edit, Trash2, Calendar, Settings, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getStatusColor, getStatusLabel } from "@/components/games/game-card";

export default function ManageGames() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [showAddGame, setShowAddGame] = useState(false);
  const [showEditGame, setShowEditGame] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const { data: games, isLoading } = useQuery({
    queryKey: ["/api/games"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/games");
      return res.json();
    },
  });
  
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
  
  const updateGameStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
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
  
  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleDeleteGame = () => {
    if (selectedGame) {
      deleteGameMutation.mutate(selectedGame.id);
      setShowDeleteConfirm(false);
    }
  };
  
  const handleEditGame = (game: Game) => {
    setSelectedGame(game);
    setShowEditGame(true);
  };
  
  const handleConfirmDelete = (game: Game) => {
    setSelectedGame(game);
    setShowDeleteConfirm(true);
  };
  
  const handleChangeStatus = (id: number, status: string) => {
    updateGameStatusMutation.mutate({ id, status });
  };
  
  const availableGames = games?.filter((game: Game) => game.status === "available") || [];
  const upcomingGames = games?.filter((game: Game) => game.status === "upcoming") || [];
  const maintenanceGames = games?.filter((game: Game) => game.status === "maintenance") || [];

  return (
    <div className="h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200">
      <Sidebar collapsed={!sidebarOpen} onToggle={handleToggleSidebar} />
      
      <div className="flex flex-col md:ml-64 min-h-screen">
        <Header onToggleSidebar={handleToggleSidebar} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold">Gérer les jeux</h2>
            <Button onClick={() => setShowAddGame(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un jeu
            </Button>
          </div>
          
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">Tous les jeux</TabsTrigger>
              <TabsTrigger value="available">Disponibles</TabsTrigger>
              <TabsTrigger value="upcoming">À venir</TabsTrigger>
              <TabsTrigger value="maintenance">En maintenance</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all">
              <Card>
                <CardHeader>
                  <CardTitle>Liste des jeux</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <Table>
                      <TableCaption>Liste de tous les jeux enregistrés</TableCaption>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Titre</TableHead>
                          <TableHead>Statut</TableHead>
                          <TableHead>Date de sortie</TableHead>
                          <TableHead>Dernière mise à jour</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {games?.length > 0 ? (
                          games.map((game: Game) => (
                            <TableRow key={game.id}>
                              <TableCell className="font-medium">{game.title}</TableCell>
                              <TableCell>
                                <Badge className={getStatusColor(game.status).replace("bg-", "bg-opacity-80 ")}>
                                  {getStatusLabel(game.status)}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {game.releaseDate 
                                  ? format(new Date(game.releaseDate), 'dd MMM yyyy', { locale: fr })
                                  : "-"}
                              </TableCell>
                              <TableCell>
                                {format(new Date(game.updatedAt), 'dd MMM yyyy HH:mm', { locale: fr })}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end space-x-2">
                                  <Select
                                    defaultValue={game.status}
                                    onValueChange={(value) => handleChangeStatus(game.id, value)}
                                  >
                                    <SelectTrigger className="w-[130px]">
                                      <SelectValue placeholder="Changer..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="available">Disponible</SelectItem>
                                      <SelectItem value="upcoming">À venir</SelectItem>
                                      <SelectItem value="maintenance">Maintenance</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleEditGame(game)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleConfirmDelete(game)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center">
                              Aucun jeu pour le moment
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="available">
              <Card>
                <CardHeader>
                  <CardTitle>Jeux disponibles</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {availableGames.length > 0 ? (
                        availableGames.map((game: Game) => (
                          <Card key={game.id} className="overflow-hidden">
                            <div className="relative">
                              <div 
                                className="h-40 w-full bg-center bg-cover" 
                                style={{ 
                                  backgroundImage: `url(${game.iconPath || "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ccc' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='20' height='20' x='2' y='2' rx='5' ry='5'/%3E%3Cpath d='M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z'/%3E%3Cline x1='17.5' y1='6.5' x2='17.51' y2='6.5'/%3E%3C/svg%3E"})`
                                }}
                              />
                              <Badge className="absolute top-2 right-2 bg-green-500">
                                Disponible
                              </Badge>
                            </div>
                            <CardContent className="p-4">
                              <h3 className="font-semibold text-lg mb-2">{game.title}</h3>
                              <div className="flex justify-between mt-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleEditGame(game)}
                                >
                                  <Settings className="h-4 w-4 mr-1" />
                                  Gérer
                                </Button>
                                <Button variant="default" size="sm">
                                  <Play className="h-4 w-4 mr-1" />
                                  Tester
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="col-span-full text-center py-6">
                          <p className="text-muted-foreground">Aucun jeu disponible pour le moment</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="upcoming">
              <Card>
                <CardHeader>
                  <CardTitle>Jeux à venir</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {upcomingGames.length > 0 ? (
                        upcomingGames.map((game: Game) => (
                          <Card key={game.id} className="overflow-hidden">
                            <div className="relative">
                              <div 
                                className="h-40 w-full bg-center bg-cover" 
                                style={{ 
                                  backgroundImage: `url(${game.iconPath || "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ccc' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='20' height='20' x='2' y='2' rx='5' ry='5'/%3E%3Cpath d='M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z'/%3E%3Cline x1='17.5' y1='6.5' x2='17.51' y2='6.5'/%3E%3C/svg%3E"})`
                                }}
                              />
                              <Badge className="absolute top-2 right-2 bg-amber-500">
                                À venir
                              </Badge>
                            </div>
                            <CardContent className="p-4">
                              <h3 className="font-semibold text-lg">{game.title}</h3>
                              <div className="flex items-center text-sm text-amber-500 mt-1">
                                <Calendar className="h-4 w-4 mr-1" />
                                {game.releaseDate 
                                  ? format(new Date(game.releaseDate), 'dd MMMM yyyy', { locale: fr })
                                  : "Date à définir"}
                              </div>
                              <div className="flex justify-between mt-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleEditGame(game)}
                                >
                                  <Edit className="h-4 w-4 mr-1" />
                                  Modifier
                                </Button>
                                <Button 
                                  variant="default" 
                                  size="sm"
                                  onClick={() => handleChangeStatus(game.id, "available")}
                                >
                                  Publier
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="col-span-full text-center py-6">
                          <p className="text-muted-foreground">Aucun jeu à venir pour le moment</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="maintenance">
              <Card>
                <CardHeader>
                  <CardTitle>Jeux en maintenance</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {maintenanceGames.length > 0 ? (
                        maintenanceGames.map((game: Game) => (
                          <Card key={game.id} className="overflow-hidden">
                            <div className="relative">
                              <div 
                                className="h-40 w-full bg-center bg-cover filter grayscale" 
                                style={{ 
                                  backgroundImage: `url(${game.iconPath || "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ccc' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='20' height='20' x='2' y='2' rx='5' ry='5'/%3E%3Cpath d='M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z'/%3E%3Cline x1='17.5' y1='6.5' x2='17.51' y2='6.5'/%3E%3C/svg%3E"})`
                                }}
                              />
                              <Badge className="absolute top-2 right-2 bg-red-500">
                                En maintenance
                              </Badge>
                            </div>
                            <CardContent className="p-4">
                              <h3 className="font-semibold text-lg">{game.title}</h3>
                              <div className="flex items-center text-sm text-red-500 mt-1">
                                <Calendar className="h-4 w-4 mr-1" />
                                {game.maintenanceEndDate 
                                  ? format(new Date(game.maintenanceEndDate), 'dd MMMM yyyy', { locale: fr })
                                  : "Fin non définie"}
                              </div>
                              <div className="flex justify-between mt-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleEditGame(game)}
                                >
                                  <Edit className="h-4 w-4 mr-1" />
                                  Modifier
                                </Button>
                                <Button 
                                  variant="default" 
                                  size="sm"
                                  onClick={() => handleChangeStatus(game.id, "available")}
                                >
                                  Remettre en ligne
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="col-span-full text-center py-6">
                          <p className="text-muted-foreground">Aucun jeu en maintenance pour le moment</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          
          {/* Add/Edit Game Modal */}
          <AddGameModal
            open={showAddGame}
            onOpenChange={setShowAddGame}
          />
          
          <AddGameModal
            open={showEditGame}
            onOpenChange={setShowEditGame}
            editGameId={selectedGame?.id}
            initialData={selectedGame}
          />
          
          {/* Delete Confirmation */}
          <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Cette action est irréversible. Cela supprimera définitivement le jeu "{selectedGame?.title}" et toutes les données associées.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteGame}>Supprimer</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </main>
      </div>
    </div>
  );
}

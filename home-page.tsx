import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Game } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { GameCard } from "@/components/games/game-card";
import { AddGameModal } from "@/components/games/add-game-modal";
import { EditGameModal } from "@/components/games/edit-game-modal";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export default function HomePage() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [showAddGame, setShowAddGame] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [showGameInfo, setShowGameInfo] = useState(false);
  const [showEditGame, setShowEditGame] = useState(false);
  const [gameToEdit, setGameToEdit] = useState<Game | null>(null);
  
  const { data: games, isLoading } = useQuery({
    queryKey: ["/api/games"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/games");
      return res.json();
    },
  });
  
  const availableGames = games?.filter((game: Game) => game.status === "available") || [];
  const upcomingGames = games?.filter((game: Game) => game.status === "upcoming") || [];
  const maintenanceGames = games?.filter((game: Game) => game.status === "maintenance") || [];
  
  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleGameInfo = (game: Game) => {
    setSelectedGame(game);
    setShowGameInfo(true);
  };

  const handleEditGame = (game: Game) => {
    setGameToEdit(game);
    setShowEditGame(true);
  };
  
  const handlePlayGame = (game: Game) => {
    if (game.hostingPath && game.isPrivateCopy && game.packageName) {
      // Lancer l'application privée directement (simulation d'une app installée)
      // Utiliser window.open avec des paramètres spéciaux pour simuler une app native
      const appWindow = window.open(
        `/games/${game.id}/app`, 
        `game_${game.id}`,
        'width=800,height=600,menubar=no,toolbar=no,location=no,status=no,scrollbars=no,resizable=yes'
      );
      
      if (appWindow) {
        // Modifier le titre de la fenêtre pour ressembler à une app
        setTimeout(() => {
          appWindow.document.title = game.title;
        }, 100);
      }
    } else if (game.gameUrl) {
      // Pour les jeux web, lancer dans une nouvelle fenêtre
      window.open(game.gameUrl, '_blank', 'noopener,noreferrer');
    } else {
      alert('Ce jeu n\'est pas encore disponible. L\'application privée n\'a pas été configurée.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200 overflow-y-auto">
      <Sidebar collapsed={!sidebarOpen} onToggle={handleToggleSidebar} />
      
      <div className="flex flex-col md:ml-64 min-h-screen">
        <Header onToggleSidebar={handleToggleSidebar} />
        
        <main className="flex-1 p-4 sm:p-6 pb-20 scrollable min-h-0">
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <h2 className="text-2xl font-bold">Vos jeux</h2>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <Tabs defaultValue="all" className="w-full">
                <div className="mb-6">
                  <TabsList>
                    <TabsTrigger value="all">Tous</TabsTrigger>
                    <TabsTrigger value="available">Disponibles</TabsTrigger>
                    <TabsTrigger value="upcoming">À venir</TabsTrigger>
                    <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                  </TabsList>
                </div>
                
                <TabsContent value="all">
                  {/* Available Games */}
                  {availableGames.length > 0 && (
                    <section className="mb-8">
                      <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <span className="h-3 w-3 rounded-full bg-green-500 mr-2"></span>
                        Jeux disponibles
                      </h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {availableGames.map((game: Game) => (
                          <GameCard
                            key={game.id}
                            game={game}
                            onPlay={() => handlePlayGame(game)}
                            onInfo={() => handleGameInfo(game)}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                  
                  {/* Upcoming Games */}
                  {upcomingGames.length > 0 && (
                    <section className="mb-8">
                      <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <span className="h-3 w-3 rounded-full bg-amber-500 mr-2"></span>
                        Jeux à venir
                      </h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {upcomingGames.map((game: Game) => (
                          <GameCard
                            key={game.id}
                            game={game}
                            onInfo={() => handleGameInfo(game)}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                  
                  {/* Maintenance Games */}
                  {maintenanceGames.length > 0 && (
                    <section>
                      <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <span className="h-3 w-3 rounded-full bg-red-500 mr-2"></span>
                        Jeux en maintenance
                      </h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {maintenanceGames.map((game: Game) => (
                          <GameCard
                            key={game.id}
                            game={game}
                            onInfo={() => handleGameInfo(game)}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                  
                  {games?.length === 0 && (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Aucun jeu disponible pour le moment.</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="available">
                  {availableGames.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {availableGames.map((game: Game) => (
                        <GameCard
                          key={game.id}
                          game={game}
                          onPlay={() => handlePlayGame(game)}
                          onInfo={() => handleGameInfo(game)}
                          onEdit={() => handleEditGame(game)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Aucun jeu disponible pour le moment.</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="upcoming">
                  {upcomingGames.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {upcomingGames.map((game: Game) => (
                        <GameCard
                          key={game.id}
                          game={game}
                          onInfo={() => handleGameInfo(game)}
                          onEdit={() => handleEditGame(game)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Aucun jeu à venir pour le moment.</p>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="maintenance">
                  {maintenanceGames.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {maintenanceGames.map((game: Game) => (
                        <GameCard
                          key={game.id}
                          game={game}
                          onInfo={() => handleGameInfo(game)}
                          onEdit={() => handleEditGame(game)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Aucun jeu en maintenance pour le moment.</p>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </div>
          
          {/* Admin Only: Add Game Button */}
          {user?.role === "admin" && (
            <div className="fixed bottom-6 right-6">
              <Button
                onClick={() => setShowAddGame(true)}
                className="rounded-full p-3 h-14 w-14"
              >
                <Plus className="h-6 w-6" />
              </Button>
            </div>
          )}
          
          {/* Add Game Modal */}
          <AddGameModal
            open={showAddGame}
            onOpenChange={setShowAddGame}
          />
          
          {/* Game Info Modal */}
          <Dialog open={showGameInfo} onOpenChange={setShowGameInfo}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{selectedGame?.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedGame?.description}
                </p>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-medium">Statut:</span>{" "}
                    <span className={
                      selectedGame?.status === "available" 
                        ? "text-green-500" 
                        : selectedGame?.status === "upcoming" 
                          ? "text-amber-500" 
                          : "text-red-500"
                    }>
                      {selectedGame?.status === "available" 
                        ? "Disponible" 
                        : selectedGame?.status === "upcoming" 
                          ? "À venir" 
                          : "En maintenance"}
                    </span>
                  </div>
                  
                  {selectedGame?.releaseDate && (
                    <div>
                      <span className="font-medium">Date de sortie:</span>{" "}
                      {new Date(selectedGame.releaseDate).toLocaleDateString("fr-FR")}
                      {selectedGame.releaseTime && ` à ${selectedGame.releaseTime}`}
                    </div>
                  )}
                  
                  {selectedGame?.maintenanceEndDate && (
                    <div>
                      <span className="font-medium">Fin de maintenance:</span>{" "}
                      {new Date(selectedGame.maintenanceEndDate).toLocaleDateString("fr-FR")}
                    </div>
                  )}
                </div>
                
                {selectedGame?.status === "available" && (
                  <div className="flex justify-center mt-4">
                    <Button onClick={() => handlePlayGame(selectedGame)}>
                      Jouer
                    </Button>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
          
          {/* Edit Game Modal */}
          <EditGameModal
            open={showEditGame}
            onOpenChange={setShowEditGame}
            gameId={gameToEdit?.id || null}
            initialData={gameToEdit}
          />
        </main>
      </div>
    </div>
  );
}

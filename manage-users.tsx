import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { User } from "@shared/schema";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, UserCheck, UserX, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ManageUsers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [showBanModal, setShowBanModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [banDuration, setBanDuration] = useState<string>("7");
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: users, isLoading } = useQuery({
    queryKey: ["/api/users"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/users");
      return res.json();
    },
  });
  
  const banUserMutation = useMutation({
    mutationFn: async ({ userId, banDuration }: { userId: number; banDuration: string }) => {
      const res = await apiRequest("POST", `/api/users/${userId}/ban`, { banDuration });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Utilisateur banni",
        description: `L'utilisateur a été banni avec succès${banDuration ? ` pour ${banDuration} jours` : " définitivement"}`,
      });
      setShowBanModal(false);
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const unbanUserMutation = useMutation({
    mutationFn: async (userId: number) => {
      const res = await apiRequest("POST", `/api/users/${userId}/unban`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Débannissement réussi",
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
  
  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleBanUser = () => {
    if (selectedUser) {
      banUserMutation.mutate({ userId: selectedUser.id, banDuration });
    }
  };
  
  const handleUnbanUser = (userId: number) => {
    unbanUserMutation.mutate(userId);
  };
  
  const openBanModal = (user: User) => {
    setSelectedUser(user);
    setBanDuration("7");
    setShowBanModal(true);
  };
  
  const filteredUsers = users?.filter((user: User) => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200">
      <Sidebar collapsed={!sidebarOpen} onToggle={handleToggleSidebar} />
      
      <div className="flex flex-col md:ml-64 min-h-screen">
        <Header onToggleSidebar={handleToggleSidebar} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Gérer les utilisateurs</h2>
          </div>
          
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Rechercher un utilisateur</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex w-full max-w-sm items-center space-x-2">
                <Input 
                  type="text" 
                  placeholder="Rechercher par nom d'utilisateur" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Button type="submit" disabled={isLoading}>Rechercher</Button>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Liste des utilisateurs</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Table>
                  <TableCaption>Liste de tous les utilisateurs enregistrés</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom d'utilisateur</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers?.length > 0 ? (
                      filteredUsers.map((user: User) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.username}</TableCell>
                          <TableCell>
                            <Badge variant={user.role === "admin" ? "default" : "outline"} className="flex w-fit items-center">
                              {user.role === "admin" ? (
                                <>
                                  <Shield className="h-3 w-3 mr-1" />
                                  Administrateur
                                </>
                              ) : (
                                "Membre"
                              )}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.isBanned ? (
                              <Badge variant="destructive" className="flex w-fit items-center">
                                <UserX className="h-3 w-3 mr-1" />
                                Banni
                                {user.banExpiresAt && (
                                  <> jusqu'au {format(new Date(user.banExpiresAt), 'dd/MM/yyyy', { locale: fr })}</>
                                )}
                              </Badge>
                            ) : (
                              <Badge variant="success" className="flex w-fit items-center bg-green-500">
                                <UserCheck className="h-3 w-3 mr-1" />
                                Actif
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {user.role !== "admin" && (
                              <div className="flex justify-end space-x-2">
                                {user.isBanned ? (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleUnbanUser(user.id)}
                                    disabled={unbanUserMutation.isPending}
                                  >
                                    Débannir
                                  </Button>
                                ) : (
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => openBanModal(user)}
                                    disabled={banUserMutation.isPending}
                                  >
                                    Bannir
                                  </Button>
                                )}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center">
                          {searchTerm ? "Aucun utilisateur trouvé" : "Aucun utilisateur enregistré"}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
          
          {/* Ban User Modal */}
          <Dialog open={showBanModal} onOpenChange={setShowBanModal}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bannir l'utilisateur</DialogTitle>
                <DialogDescription>
                  Vous allez bannir l'utilisateur "{selectedUser?.username}". Choisissez la durée du bannissement.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="ban-duration">Durée du bannissement</Label>
                  <Select value={banDuration} onValueChange={setBanDuration}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez une durée" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 jour</SelectItem>
                      <SelectItem value="3">3 jours</SelectItem>
                      <SelectItem value="7">7 jours</SelectItem>
                      <SelectItem value="14">14 jours</SelectItem>
                      <SelectItem value="30">30 jours</SelectItem>
                      <SelectItem value="permanent">Permanent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowBanModal(false)}>
                  Annuler
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleBanUser}
                  disabled={banUserMutation.isPending}
                >
                  {banUserMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Bannissement...
                    </>
                  ) : (
                    "Bannir"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { AddNewsModal } from "@/components/news/add-news-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Loader2, Edit, Trash2, Eye, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CommentSection } from "@/components/news/comment-section";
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

export default function ManageNews() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [showAddNews, setShowAddNews] = useState(false);
  const [showEditNews, setShowEditNews] = useState(false);
  const [selectedNewsId, setSelectedNewsId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showComments, setShowComments] = useState(false);
  
  const { data: newsList, isLoading } = useQuery({
    queryKey: ["/api/news"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/news");
      return res.json();
    },
  });
  
  const { data: selectedNews, isLoading: isLoadingSelectedNews } = useQuery({
    queryKey: ["/api/news", selectedNewsId],
    queryFn: async () => {
      if (!selectedNewsId) return null;
      const res = await apiRequest("GET", `/api/news/${selectedNewsId}`);
      return res.json();
    },
    enabled: !!selectedNewsId && (showPreview || showComments || showEditNews),
  });
  
  const deleteNewsMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/news/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({
        title: "Actualité supprimée",
        description: "L'actualité a été supprimée avec succès",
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
  
  const handleEditNews = (id: number) => {
    setSelectedNewsId(id);
    setShowEditNews(true);
  };
  
  const handlePreviewNews = (id: number) => {
    setSelectedNewsId(id);
    setShowPreview(true);
  };
  
  const handleViewComments = (id: number) => {
    setSelectedNewsId(id);
    setShowComments(true);
  };
  
  const handleConfirmDelete = (id: number) => {
    setSelectedNewsId(id);
    setShowDeleteConfirm(true);
  };
  
  const handleDeleteNews = () => {
    if (selectedNewsId) {
      deleteNewsMutation.mutate(selectedNewsId);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200">
      <Sidebar collapsed={!sidebarOpen} onToggle={handleToggleSidebar} />
      
      <div className="flex flex-col md:ml-64 min-h-screen">
        <Header onToggleSidebar={handleToggleSidebar} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold">Gérer les actualités</h2>
            <Button onClick={() => setShowAddNews(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Ajouter une actualité
            </Button>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Liste des actualités</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Table>
                  <TableCaption>Liste de toutes les actualités</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Titre</TableHead>
                      <TableHead>Auteur</TableHead>
                      <TableHead>Date de publication</TableHead>
                      <TableHead>Engagement</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {newsList?.length > 0 ? (
                      newsList.map((news: any) => (
                        <TableRow key={news.id}>
                          <TableCell className="font-medium">{news.title}</TableCell>
                          <TableCell>{news.authorUsername}</TableCell>
                          <TableCell>
                            {format(new Date(news.createdAt), 'dd MMM yyyy HH:mm', { locale: fr })}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="flex items-center">
                                <ThumbsUp className="h-3 w-3 mr-1" />
                                {news.likes || 0}
                              </Badge>
                              <Badge variant="outline" className="flex items-center">
                                <MessageSquare className="h-3 w-3 mr-1" />
                                {news.comments?.length || 0}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handlePreviewNews(news.id)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleViewComments(news.id)}
                              >
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleEditNews(news.id)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="outline"
                                size="icon"
                                onClick={() => handleConfirmDelete(news.id)}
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
                          Aucune actualité pour le moment
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
          
          {/* Add/Edit News Modal */}
          <AddNewsModal
            open={showAddNews}
            onOpenChange={setShowAddNews}
          />
          
          <AddNewsModal
            open={showEditNews}
            onOpenChange={setShowEditNews}
            editNewsId={selectedNewsId}
            initialData={selectedNews}
          />
          
          {/* Preview Modal */}
          <Dialog open={showPreview} onOpenChange={setShowPreview}>
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle>Aperçu de l'actualité</DialogTitle>
              </DialogHeader>
              
              {isLoadingSelectedNews ? (
                <div className="flex justify-center items-center h-32">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : selectedNews && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold">{selectedNews.title}</h2>
                    <p className="text-sm text-muted-foreground">
                      Par {selectedNews.authorUsername}, {format(new Date(selectedNews.createdAt), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                    </p>
                  </div>
                  
                  <div className="border-t border-b py-4 border-border">
                    <p className="whitespace-pre-line">{selectedNews.content}</p>
                  </div>
                  
                  <div className="flex justify-between">
                    <div className="flex space-x-4">
                      <Badge variant="outline" className="flex items-center">
                        <ThumbsUp className="h-4 w-4 mr-2" />
                        {selectedNews.likes || 0}
                      </Badge>
                      <Badge variant="outline" className="flex items-center">
                        <ThumbsDown className="h-4 w-4 mr-2" />
                        {selectedNews.dislikes || 0}
                      </Badge>
                    </div>
                    
                    <Badge variant="outline" className="flex items-center">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      {selectedNews.comments?.length || 0} commentaires
                    </Badge>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
          
          {/* Comments Modal */}
          <Dialog open={showComments} onOpenChange={setShowComments}>
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle>Commentaires</DialogTitle>
              </DialogHeader>
              
              {isLoadingSelectedNews ? (
                <div className="flex justify-center items-center h-32">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <CommentSection 
                  newsId={selectedNewsId!} 
                  comments={selectedNews?.comments || []}
                />
              )}
            </DialogContent>
          </Dialog>
          
          {/* Delete Confirmation */}
          <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Cette action est irréversible. Cela supprimera définitivement cette actualité et tous les commentaires associés.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteNews}>Supprimer</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </main>
      </div>
    </div>
  );
}

// Import these at the top
import { ThumbsUp, ThumbsDown } from "lucide-react";

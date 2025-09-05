import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThumbsUp, ThumbsDown, MessageSquare, Edit, Trash2 } from "lucide-react";
import { formatDistance } from "date-fns";
import { fr } from "date-fns/locale";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
} from "@/components/ui/alert-dialog";

type NewsItemProps = {
  news: {
    id: number;
    title: string;
    content: string;
    authorId: number;
    authorUsername: string;
    createdAt: string;
    likes: number;
    dislikes: number;
  };
  onEdit?: (newsId: number) => void;
  onShowComments?: (newsId: number) => void;
};

export function NewsItem({ news, onEdit, onShowComments }: NewsItemProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [likeStatus, setLikeStatus] = useState<"none" | "like" | "dislike">("none");
  
  const likeMutation = useMutation({
    mutationFn: async ({ isLike }: { isLike: boolean }) => {
      const res = await apiRequest("POST", `/api/news/${news.id}/like`, { isLike });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const removeLikeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", `/api/news/${news.id}/like`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      setLikeStatus("none");
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const deleteNewsMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/news/${news.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({
        title: "Succès",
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
  
  const handleLike = (isLike: boolean) => {
    if (likeStatus === "like" && isLike) {
      // Remove like
      removeLikeMutation.mutate();
    } else if (likeStatus === "dislike" && !isLike) {
      // Remove dislike
      removeLikeMutation.mutate();
    } else {
      // Add/change like/dislike
      likeMutation.mutate({ isLike });
      setLikeStatus(isLike ? "like" : "dislike");
    }
  };
  
  const handleDelete = () => {
    deleteNewsMutation.mutate();
    setShowDeleteConfirm(false);
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{news.authorUsername?.charAt(0)?.toUpperCase() || "U"}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{news.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                Par {news.authorUsername || "Utilisateur"}, {formatDistance(new Date(news.createdAt), new Date(), { addSuffix: true, locale: fr })}
              </p>
            </div>
          </div>
          
          {user?.role === "admin" && (
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="icon" 
                onClick={() => onEdit?.(news.id)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="whitespace-pre-line">{news.content}</p>
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex space-x-4">
          <Button 
            variant={likeStatus === "like" ? "default" : "outline"} 
            size="sm"
            onClick={() => handleLike(true)}
            disabled={!user}
          >
            <ThumbsUp className="h-4 w-4 mr-2" />
            {news.likes || 0}
          </Button>
          <Button 
            variant={likeStatus === "dislike" ? "default" : "outline"} 
            size="sm"
            onClick={() => handleLike(false)}
            disabled={!user}
          >
            <ThumbsDown className="h-4 w-4 mr-2" />
            {news.dislikes || 0}
          </Button>
        </div>
        
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => onShowComments?.(news.id)}
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          Commentaires
        </Button>
      </CardFooter>
      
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
            <AlertDialogAction onClick={handleDelete}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2 } from "lucide-react";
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

type CommentType = {
  id: number;
  content: string;
  authorId: number;
  authorUsername: string;
  authorRole: string;
  createdAt: string;
};

type CommentSectionProps = {
  newsId: number;
  comments: CommentType[];
};

export function CommentSection({ newsId, comments = [] }: CommentSectionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const [selectedCommentId, setSelectedCommentId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", `/api/news/${newsId}/comments`, { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news", newsId] });
      setNewComment("");
      toast({
        title: "Commentaire ajouté",
        description: "Votre commentaire a été ajouté avec succès",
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
  
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: number) => {
      await apiRequest("DELETE", `/api/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news", newsId] });
      toast({
        title: "Commentaire supprimé",
        description: "Le commentaire a été supprimé avec succès",
      });
      setShowDeleteConfirm(false);
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const handleSubmitComment = () => {
    if (newComment.trim()) {
      addCommentMutation.mutate(newComment);
    }
  };
  
  const handleDeleteComment = (commentId: number) => {
    setSelectedCommentId(commentId);
    setShowDeleteConfirm(true);
  };
  
  const confirmDeleteComment = () => {
    if (selectedCommentId) {
      deleteCommentMutation.mutate(selectedCommentId);
    }
  };

  return (
    <div className="space-y-4">
      {/* Add comment */}
      {user && (
        <div className="space-y-2">
          <Textarea
            placeholder="Laissez un commentaire..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="resize-none"
            rows={3}
          />
          <div className="flex justify-end">
            <Button
              onClick={handleSubmitComment}
              disabled={!newComment.trim() || addCommentMutation.isPending}
            >
              {addCommentMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Envoi...
                </>
              ) : (
                "Envoyer"
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <Card key={comment.id} className={`${comment.authorRole === 'admin' ? 'border-primary' : ''}`}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{comment.authorUsername.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center">
                        <span className="font-medium">{comment.authorUsername}</span>
                        {comment.authorRole === "admin" && (
                          <Badge className="ml-2 bg-primary text-white">Admin</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDistance(new Date(comment.createdAt), new Date(), { addSuffix: true, locale: fr })}
                      </p>
                    </div>
                  </div>
                  
                  {(user?.role === "admin" || user?.id === comment.authorId) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteComment(comment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <p className="mt-2 text-sm">{comment.content}</p>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-4">
            <p className="text-muted-foreground">Aucun commentaire pour le moment.</p>
          </div>
        )}
      </div>
      
      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce commentaire ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le commentaire sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteComment}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

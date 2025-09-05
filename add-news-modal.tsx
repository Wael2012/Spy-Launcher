import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

type AddNewsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editNewsId?: number | null;
  initialData?: any;
};

const newsSchema = z.object({
  title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  content: z.string().min(10, "Le contenu doit contenir au moins 10 caractères"),
  gameId: z.string().optional(),
});

type NewsFormValues = z.infer<typeof newsSchema>;

export function AddNewsModal({ open, onOpenChange, editNewsId, initialData }: AddNewsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: games } = useQuery({
    queryKey: ["/api/games"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/games");
      return res.json();
    },
    enabled: open,
  });
  
  const form = useForm<NewsFormValues>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      title: "",
      content: "",
      gameId: "",
    },
  });
  
  // Set form values when editing
  useEffect(() => {
    if (initialData && editNewsId) {
      form.reset({
        title: initialData.title,
        content: initialData.content,
        gameId: initialData.gameId ? String(initialData.gameId) : "",
      });
    } else if (!editNewsId) {
      form.reset({
        title: "",
        content: "",
        gameId: "",
      });
    }
  }, [initialData, editNewsId, form]);
  
  const addNewsMutation = useMutation({
    mutationFn: async (newsData: NewsFormValues) => {
      const data = {
        ...newsData,
        gameId: newsData.gameId && newsData.gameId !== "null" ? parseInt(newsData.gameId) : undefined,
      };
      const res = await apiRequest("POST", "/api/news", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({
        title: "Actualité ajoutée",
        description: "L'actualité a été ajoutée avec succès",
      });
      form.reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const updateNewsMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: NewsFormValues }) => {
      const formattedData = {
        ...data,
        gameId: data.gameId && data.gameId !== "null" ? parseInt(data.gameId) : undefined,
      };
      const res = await apiRequest("PATCH", `/api/news/${id}`, formattedData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      if (editNewsId) {
        queryClient.invalidateQueries({ queryKey: ["/api/news", editNewsId] });
      }
      toast({
        title: "Actualité mise à jour",
        description: "L'actualité a été mise à jour avec succès",
      });
      form.reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: NewsFormValues) => {
    if (editNewsId) {
      updateNewsMutation.mutate({ id: editNewsId, data });
    } else {
      addNewsMutation.mutate(data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{editNewsId ? "Modifier l'actualité" : "Ajouter une actualité"}</DialogTitle>
          <DialogDescription>
            {editNewsId 
              ? "Modifiez les informations de l'actualité ci-dessous."
              : "Remplissez le formulaire ci-dessous pour ajouter une nouvelle actualité."}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre</FormLabel>
                  <FormControl>
                    <Input placeholder="Entrez le titre de l'actualité" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contenu</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Rédigez le contenu de l'actualité" 
                      className="resize-none" 
                      rows={8} 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="gameId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jeu associé (optionnel)</FormLabel>
                  <Select 
                    value={field.value} 
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un jeu (optionnel)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="null">Aucun jeu</SelectItem>
                      {games?.map((game: any) => (
                        <SelectItem key={game.id} value={String(game.id)}>
                          {game.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
              >
                Annuler
              </Button>
              <Button 
                type="submit" 
                disabled={addNewsMutation.isPending || updateNewsMutation.isPending}
              >
                {addNewsMutation.isPending || updateNewsMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editNewsId ? "Mise à jour..." : "Ajout en cours..."}
                  </>
                ) : (
                  editNewsId ? "Mettre à jour" : "Ajouter"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

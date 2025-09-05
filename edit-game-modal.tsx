import { useState, useEffect } from "react";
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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { CalendarIcon, Upload, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

type EditGameModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameId?: number | null;
  initialData?: any;
};

const gameSchema = z.object({
  title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères"),
  status: z.enum(["available", "upcoming", "maintenance"]),
  releaseDate: z.date().optional(),
  releaseTime: z.string().optional(),
  iconPath: z.string().optional(),
  videoPath: z.string().optional(),
  zipPath: z.string().optional(),
  gameUrl: z.string().optional(),
  maintenanceEndDate: z.date().optional(),
});

type GameFormValues = z.infer<typeof gameSchema>;

export function EditGameModal({ open, onOpenChange, gameId, initialData }: EditGameModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [iconFileName, setIconFileName] = useState("");

  const form = useForm<GameFormValues>({
    resolver: zodResolver(gameSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "upcoming",
      releaseDate: undefined,
      releaseTime: "",
      iconPath: "",
      videoPath: "",
      zipPath: "",
      gameUrl: "",
      maintenanceEndDate: undefined,
    },
  });

  // Charger les données initiales quand elles changent
  useEffect(() => {
    if (initialData) {
      form.reset({
        title: initialData.title || "",
        description: initialData.description || "",
        status: initialData.status || "upcoming",
        releaseDate: initialData.releaseDate ? new Date(initialData.releaseDate) : undefined,
        releaseTime: initialData.releaseTime || "",
        iconPath: initialData.iconPath || "",
        videoPath: initialData.videoPath || "",
        zipPath: initialData.zipPath || "",
        gameUrl: initialData.gameUrl || "",
        maintenanceEndDate: initialData.maintenanceEndDate ? new Date(initialData.maintenanceEndDate) : undefined,
      });
      
      if (initialData.iconPath) {
        const fileName = initialData.iconPath.split('/').pop();
        setIconFileName(fileName || "");
      }
    }
  }, [initialData, form]);

  const updateGameMutation = useMutation({
    mutationFn: async (gameData: GameFormValues) => {
      const formattedData = {
        ...gameData,
        releaseDate: gameData.releaseDate?.toISOString(),
        maintenanceEndDate: gameData.maintenanceEndDate?.toISOString(),
      };
      const res = await apiRequest("PATCH", `/api/games/${gameId}`, formattedData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      if (gameId) {
        queryClient.invalidateQueries({ queryKey: ["/api/games", gameId] });
      }
      toast({
        title: "Jeu mis à jour",
        description: "Le jeu a été mis à jour avec succès",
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

  const onSubmit = (data: GameFormValues) => {
    updateGameMutation.mutate(data);
  };

  const handleIconUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append('iconFile', file);

      fetch('/api/upload/icon', {
        method: 'POST',
        body: formData,
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          setIconFileName(file.name);
          form.setValue("iconPath", data.fileUrl);
          toast({
            title: "Icône téléchargée",
            description: "L'icône a été téléchargée avec succès",
          });
        } else {
          throw new Error(data.message || "Erreur lors du téléchargement de l'icône");
        }
      })
      .catch(error => {
        toast({
          title: "Erreur",
          description: `Erreur lors du téléchargement de l'icône: ${error.message}`,
          variant: "destructive",
        });
      });
    }
  };

  const removeIcon = () => {
    setIconFileName("");
    form.setValue("iconPath", "");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier le jeu</DialogTitle>
          <DialogDescription>
            Modifiez les informations du jeu existant
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre du jeu</Label>
              <Input
                id="title"
                {...form.register("title")}
                placeholder="Nom du jeu"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select 
                value={form.watch("status")} 
                onValueChange={(value) => form.setValue("status", value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir le statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Disponible</SelectItem>
                  <SelectItem value="upcoming">À venir</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...form.register("description")}
              placeholder="Description du jeu"
              className="min-h-[100px]"
            />
            {form.formState.errors.description && (
              <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date de sortie</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !form.watch("releaseDate") && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.watch("releaseDate") ? (
                      format(form.watch("releaseDate")!, "PPP", { locale: fr })
                    ) : (
                      <span>Choisir une date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={form.watch("releaseDate")}
                    onSelect={(date) => form.setValue("releaseDate", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="releaseTime">Heure de sortie</Label>
              <Input
                id="releaseTime"
                type="time"
                {...form.register("releaseTime")}
              />
            </div>
          </div>

          {form.watch("status") === "maintenance" && (
            <div className="space-y-2">
              <Label>Fin de maintenance prévue</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !form.watch("maintenanceEndDate") && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.watch("maintenanceEndDate") ? (
                      format(form.watch("maintenanceEndDate")!, "PPP", { locale: fr })
                    ) : (
                      <span>Choisir une date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={form.watch("maintenanceEndDate")}
                    onSelect={(date) => form.setValue("maintenanceEndDate", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="gameUrl">URL du jeu (optionnel)</Label>
            <Input
              id="gameUrl"
              type="url"
              {...form.register("gameUrl")}
              placeholder="https://example.com/jeu"
            />
          </div>

          <div className="space-y-2">
            <Label>Icône du jeu</Label>
            <div className="flex items-center gap-2">
              <Input
                type="file"
                accept="image/*"
                onChange={handleIconUpload}
                className="hidden"
                id="icon-upload"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('icon-upload')?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Choisir une icône
              </Button>
              {iconFileName && (
                <div className="flex items-center gap-2 bg-green-50 px-3 py-1 rounded">
                  <span className="text-sm text-green-700">{iconFileName}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeIcon}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={updateGameMutation.isPending}>
              {updateGameMutation.isPending ? "Mise à jour..." : "Mettre à jour"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { CalendarIcon, Upload, FileArchive, Folder, Globe, Smartphone } from "lucide-react";
import { PlayStoreAppSelector } from "./playstore-app-selector";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { insertGameSchema } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { FileUploader } from "./file-uploader";

type AddGameModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const gameSchema = z.object({
  title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères"),
  status: z.enum(["available", "upcoming"]), // Supprimé "maintenance" des options initiales
  releaseDate: z.date().optional(),
  releaseTime: z.string().optional(), // Nouvelle option pour l'heure
  iconPath: z.string().optional(),
  videoPath: z.string().optional(),
  zipPath: z.string().optional(), // Pour la gestion des ZIP
  gameUrl: z.string().optional(), // URL optionnelle maintenant
  gameFolderPath: z.string().optional(), // Pour les dossiers de jeux
  gameId: z.string().optional(), // ID du dossier de jeu pour l'organisation des fichiers
  // Nouveaux champs pour Play Store
  sourceType: z.enum(["manual", "playstore"]).optional(),
  packageName: z.string().optional(),
  playstoreUrl: z.string().optional(),
  appSize: z.number().optional(),
  permissions: z.array(z.string()).optional(),
  hostingPath: z.string().optional(),
  isPrivateCopy: z.boolean().optional(),
});

type GameFormValues = z.infer<typeof gameSchema>;

export function AddGameModal({ open, onOpenChange }: AddGameModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [iconFileName, setIconFileName] = useState("");
  const [zipFileName, setZipFileName] = useState("");
  const [uploadTab, setUploadTab] = useState("zip");
  const [showPlayStoreSelector, setShowPlayStoreSelector] = useState(false);
  const [selectedPlayStoreApp, setSelectedPlayStoreApp] = useState<any>(null);

  const form = useForm<GameFormValues>({
    resolver: zodResolver(gameSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "upcoming",
      iconPath: "",
      videoPath: "",
      gameUrl: "",
      zipPath: "",
      releaseTime: "12:00",
      gameFolderPath: "",
      gameId: "",
      sourceType: "manual",
      packageName: "",
      playstoreUrl: "",
      appSize: 0,
      permissions: [],
      hostingPath: "",
      isPrivateCopy: false,
    },
    mode: "onChange"
  });

  const addGameMutation = useMutation({
    mutationFn: async (gameData: GameFormValues) => {
      const res = await apiRequest("POST", "/api/games", gameData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      toast({
        title: "Jeu ajouté",
        description: "Le jeu a été ajouté avec succès",
      });
      form.reset();
      setIconFileName("");
      setZipFileName("");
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
    addGameMutation.mutate(data);
  };

  const handleIconFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Créer un FormData pour télécharger l'icône
      const formData = new FormData();
      formData.append('iconFile', file);

      // Télécharger l'icône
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

  const handleZipFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Créer un FormData pour télécharger le ZIP
      const formData = new FormData();
      formData.append('gameFile', file);

      // Télécharger le ZIP
      fetch('/api/upload/game', {
        method: 'POST',
        body: formData,
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          setZipFileName(file.name);
          form.setValue("zipPath", data.fileUrl);
          toast({
            title: "Fichier téléchargé",
            description: "Le fichier ZIP a été téléchargé avec succès",
          });
        } else {
          throw new Error(data.message || "Erreur lors du téléchargement du fichier");
        }
      })
      .catch(error => {
        toast({
          title: "Erreur",
          description: `Erreur lors du téléchargement du fichier: ${error.message}`,
          variant: "destructive",
        });
      });
    }
  };

  const handleFolderUpload = (gameId: string, files: any[]) => {
    // Mettre à jour les valeurs du formulaire
    form.setValue("gameId", gameId);
    form.setValue("gameFolderPath", `/uploads/games/${gameId}/`);

    toast({
      title: "Dossier téléchargé",
      description: `${files.length} fichiers ont été téléchargés avec succès`,
    });
  };

  const handlePlayStoreAppSelected = (app: any) => {
    // Remplir automatiquement le formulaire avec les données de l'app
    form.setValue("title", app.appName);
    form.setValue("description", `Application ${app.appName} hébergée privément depuis le Play Store.`);
    form.setValue("sourceType", "playstore");
    form.setValue("packageName", app.packageName);
    form.setValue("playstoreUrl", app.playstoreUrl);
    form.setValue("appSize", app.size);
    form.setValue("permissions", app.permissions);
    form.setValue("isPrivateCopy", true);
    form.setValue("status", "available");
    form.setValue("hostingPath", `/private-apps/${app.packageName}`);

    setSelectedPlayStoreApp(app);
    setShowPlayStoreSelector(false);

    toast({
      title: "Application sélectionnée",
      description: `${app.appName} a été configuré pour l'hébergement privé`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ajouter un nouveau jeu</DialogTitle>
          <DialogDescription>
            Remplissez les informations suivantes pour ajouter un nouveau jeu.
          </DialogDescription>
        </DialogHeader>

        {showPlayStoreSelector ? (
          <PlayStoreAppSelector
            onAppSelected={handlePlayStoreAppSelected}
            onCancel={() => setShowPlayStoreSelector(false)}
          />
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

              {/* Sélection de la source */}
              <div className="grid grid-cols-3 gap-4 p-4 border rounded-lg">
                <Button
                  type="button"
                  variant={form.watch("sourceType") === "manual" ? "default" : "outline"}
                  className="flex flex-col items-center gap-2 h-auto p-4"
                  onClick={() => {
                    form.setValue("sourceType", "manual");
                    setSelectedPlayStoreApp(null);
                  }}
                >
                  <Upload className="h-6 w-6" />
                  <span>Manuel</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="flex flex-col items-center gap-2 h-auto p-4"
                  onClick={() => setShowPlayStoreSelector(true)}
                >
                  <Smartphone className="h-6 w-6" />
                  <span>Play Store</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="flex flex-col items-center gap-2 h-auto p-4"
                  disabled
                >
                  <Globe className="h-6 w-6" />
                  <span>Web (Bientôt)</span>
                </Button>
              </div>

              {selectedPlayStoreApp && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Smartphone className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800">Application Play Store sélectionnée</p>
                      <p className="text-sm text-green-700">{selectedPlayStoreApp.appName} - Copie privée prête</p>
                    </div>
                  </div>
                </div>
              )}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du jeu</FormLabel>
                  <FormControl>
                    <Input placeholder="Entrez le nom du jeu" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Entrez une description du jeu" 
                      className="resize-none" 
                      rows={5} 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut du jeu</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez le statut" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="available">Disponible maintenant</SelectItem>
                        <SelectItem value="upcoming">À venir prochainement</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="border p-4 rounded-md space-y-4">
              <h3 className="font-medium text-lg">Téléchargement ou hébergement</h3>
              <p className="text-sm text-muted-foreground">Choisissez la méthode de déploiement qui vous convient</p>

              <Tabs defaultValue={uploadTab} onValueChange={(value) => setUploadTab(value)} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="zip">
                    <FileArchive className="mr-2 h-4 w-4" />
                    Fichier ZIP
                  </TabsTrigger>
                  <TabsTrigger value="folder">
                    <Folder className="mr-2 h-4 w-4" />
                    Dossier
                  </TabsTrigger>
                  <TabsTrigger value="url">
                    <Globe className="mr-2 h-4 w-4" />
                    URL Replit
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="zip" className="pt-4">
                  <FormField
                    control={form.control}
                    name="zipPath"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel>Fichier ZIP du jeu</FormLabel>
                        <div className="flex items-center">
                          <Label
                            htmlFor="zip-upload"
                            className="cursor-pointer flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground"
                          >
                            <FileArchive className="mr-2 h-4 w-4" />
                            {zipFileName || "Choisir un fichier ZIP"}
                          </Label>
                          <Input
                            id="zip-upload"
                            type="file"
                            accept=".zip"
                            className="hidden"
                            onChange={handleZipFileChange}
                          />
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Téléchargez un fichier ZIP contenant tous les fichiers du jeu.
                  </p>
                </TabsContent>

                <TabsContent value="folder" className="pt-4">
                  <FormField
                    control={form.control}
                    name="gameFolderPath"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dossier du jeu</FormLabel>
                        <div className="border rounded-lg p-4">
                          <FileUploader 
                            onComplete={handleFolderUpload}
                          />
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Téléchargez un dossier entier pour préserver la structure exacte de votre jeu.
                  </p>
                </TabsContent>

                <TabsContent value="url" className="pt-4">
                  <FormField
                    control={form.control}
                    name="gameUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL du jeu Replit</FormLabel>
                        <FormControl>
                          <Input placeholder="https://replit.com/@VotreNom/NomDuJeu" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Utilisez l'URL d'un projet Replit existant pour héberger votre jeu.
                  </p>
                </TabsContent>
              </Tabs>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="iconPath"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel>Icône du jeu</FormLabel>
                    <div className="flex items-center">
                      <Label
                        htmlFor="icon-upload"
                        className="cursor-pointer flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        {iconFileName || "Choisir une image"}
                      </Label>
                      <Input
                        id="icon-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleIconFileChange}
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              
            </div>
            <FormField
                control={form.control}
                name="gameUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL du jeu (pour les jeux web)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://example.com/game"
                        {...field}
                      />
                    </FormControl>
                    <p className="text-sm text-muted-foreground">
                      Pour les jeux web, renseignez l'URL du jeu. Pour les applications privées, laissez vide et utilisez l'upload de fichiers.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="videoPath"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL de la vidéo (optionnel)</FormLabel>
                    <FormControl>
                      <Input placeholder="https://youtube.com/video" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

            {form.watch("status") === "upcoming" && (
              <div className="border p-4 rounded-md space-y-4">
                <h3 className="font-medium text-lg">Date et heure de sortie</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="releaseDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date de sortie</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={`pl-3 text-left font-normal ${!field.value && "text-muted-foreground"}`}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: fr })
                                ) : (
                                  <span>Sélectionnez une date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="releaseTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Heure de sortie</FormLabel>
                        <FormControl>
                          <Input 
                            type="time" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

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
                disabled={addGameMutation.isPending}
              >
                {addGameMutation.isPending ? "Ajout en cours..." : "Ajouter le jeu"}
              </Button>
            </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
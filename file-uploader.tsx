import { useState, useRef, ChangeEvent, DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Upload, Folder, File, X, Check } from "lucide-react";

type FileInfo = {
  file: File;
  path: string;
  uploaded?: boolean;
  url?: string;
  error?: string;
};

type FolderStructure = {
  [key: string]: {
    files: FileInfo[];
    folders: { [key: string]: any };
  };
};

type FileUploaderProps = {
  onComplete: (gameId: string, files: any[]) => void;
  gameId?: string;
};

export function FileUploader({ onComplete, gameId: initialGameId }: FileUploaderProps) {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [gameId, setGameId] = useState<string | undefined>(initialGameId);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      const newFiles = fileArray.map((file) => {
        const relativePath = file.webkitRelativePath || file.name;
        return {
          file,
          path: relativePath
        };
      });
      
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.items) {
      handleDataTransferItems(e.dataTransfer.items);
    } else if (e.dataTransfer.files) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      const newFiles = droppedFiles.map((file) => ({
        file,
        path: file.name
      }));
      
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleDataTransferItems = async (items: DataTransferItemList) => {
    const newFiles: FileInfo[] = [];
    const entries: any[] = [];
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        // Si c'est un système qui supporte webkitGetAsEntry (Chrome, Edge, Safari)
        if (item.webkitGetAsEntry) {
          const entry = item.webkitGetAsEntry();
          if (entry) {
            entries.push(entry);
          }
        } else {
          // Fallback pour les autres navigateurs
          const file = item.getAsFile();
          if (file) {
            newFiles.push({
              file,
              path: file.name
            });
          }
        }
      }
    }
    
    // Traitement des entrées WebkitEntry (dossiers et fichiers)
    if (entries.length > 0) {
      const filesFromEntries = await processEntries(entries);
      setFiles((prev) => [...prev, ...filesFromEntries, ...newFiles]);
    } else {
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const processEntries = async (entries: any[], basePath = ''): Promise<FileInfo[]> => {
    const files: FileInfo[] = [];
    
    for (const entry of entries) {
      if (entry.isFile) {
        // C'est un fichier
        try {
          const file = await getFileFromEntry(entry);
          files.push({
            file,
            path: basePath ? `${basePath}/${file.name}` : file.name
          });
        } catch (error) {
          console.error('Erreur lors de la récupération du fichier:', error);
        }
      } else if (entry.isDirectory) {
        // C'est un dossier
        try {
          const reader = entry.createReader();
          const newEntries = await readEntriesPromise(reader);
          const newBasePath = basePath ? `${basePath}/${entry.name}` : entry.name;
          const filesFromDirectory = await processEntries(newEntries, newBasePath);
          files.push(...filesFromDirectory);
        } catch (error) {
          console.error('Erreur lors de la lecture du dossier:', error);
        }
      }
    }
    
    return files;
  };

  const getFileFromEntry = (entry: any): Promise<File> => {
    return new Promise((resolve, reject) => {
      entry.file(resolve, reject);
    });
  };

  const readEntriesPromise = (reader: any): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async () => {
    if (files.length === 0) {
      toast({
        title: "Aucun fichier",
        description: "Veuillez ajouter des fichiers à télécharger",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    setProgress(0);
    
    try {
      let gameIdToUse = gameId;
      
      // Si aucun gameId n'est défini, créer un nouveau dossier de jeu
      if (!gameIdToUse) {
        const newGameId = await createGameFolder();
        gameIdToUse = newGameId;
        setGameId(newGameId);
      }
      
      // Organiser les fichiers par dossier
      const folderStructure = organizeFilesByFolder(files);
      
      // Créer tous les dossiers nécessaires
      await createFolders(gameIdToUse, folderStructure);
      
      // Télécharger les fichiers dans leurs dossiers respectifs
      const uploadedFiles = await uploadFilesToFolders(gameIdToUse, files, folderStructure);
      
      toast({
        title: "Téléchargement réussi",
        description: `${uploadedFiles.length} fichiers téléchargés avec succès.`,
        variant: "default"
      });
      
      // Appeler le callback avec les informations des fichiers téléchargés
      onComplete(gameIdToUse, uploadedFiles);
      
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      toast({
        title: "Erreur de téléchargement",
        description: "Une erreur s'est produite lors du téléchargement des fichiers.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      setProgress(100);
    }
  };

  const createGameFolder = async (): Promise<string> => {
    try {
      // Créer un nouveau dossier de jeu (utiliser l'API d'upload sans fichiers pour initialiser uniquement le dossier)
      const formData = new FormData();
      const response = await apiRequest('POST', '/api/upload/game', formData);
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Erreur lors de la création du dossier');
      }
      
      return data.gameId;
    } catch (error) {
      console.error('Erreur lors de la création du dossier:', error);
      throw error;
    }
  };

  const organizeFilesByFolder = (fileList: FileInfo[]): FolderStructure => {
    const structure: FolderStructure = {
      root: {
        files: [],
        folders: {}
      }
    };
    
    fileList.forEach((fileInfo) => {
      const parts = fileInfo.path.split('/');
      const fileName = parts.pop() || '';
      
      let currentLevel = structure.root;
      
      // Parcourir l'arborescence des dossiers
      if (parts.length > 0) {
        for (const part of parts) {
          if (!currentLevel.folders[part]) {
            currentLevel.folders[part] = {
              files: [],
              folders: {}
            };
          }
          currentLevel = currentLevel.folders[part];
        }
      }
      
      // Ajouter le fichier au niveau actuel
      currentLevel.files.push({
        ...fileInfo,
        file: fileInfo.file,
        path: fileName
      });
    });
    
    return structure;
  };

  const createFolders = async (gameId: string, structure: FolderStructure, basePath = ''): Promise<void> => {
    // Créer les dossiers à ce niveau
    for (const folderName in structure) {
      if (folderName === 'root') continue;
      if (folderName === 'files') continue;
      
      const folderPath = basePath ? `${basePath}/${folderName}` : folderName;
      
      try {
        // Créer le dossier sur le serveur
        const response = await apiRequest('POST', '/api/upload/folder', {
          gameId,
          folderPath
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Erreur lors de la création du dossier');
        }
        
        // Récursivement créer les sous-dossiers
        await createFolders(gameId, structure[folderName].folders, folderPath);
        
      } catch (error) {
        console.error(`Erreur lors de la création du dossier ${folderPath}:`, error);
        throw error;
      }
    }
  };

  const uploadFilesToFolders = async (
    gameId: string, 
    fileList: FileInfo[], 
    structure: FolderStructure
  ): Promise<any[]> => {
    const uploadedFiles: any[] = [];
    const totalFiles = fileList.length;
    let processedFiles = 0;
    
    // Fonction pour télécharger les fichiers d'un dossier
    const uploadFolderFiles = async (folderStructure: any, folderPath = '') => {
      // Traiter les fichiers de ce dossier
      if (folderStructure.files && folderStructure.files.length > 0) {
        const formData = new FormData();
        formData.append('gameId', gameId);
        if (folderPath) {
          formData.append('folderPath', folderPath);
        }
        
        folderStructure.files.forEach((fileInfo: any) => {
          formData.append('files', fileInfo.file);
        });
        
        try {
          const response = await apiRequest('POST', '/api/upload/file-to-folder', formData);
          const data = await response.json();
          
          if (!data.success) {
            throw new Error(data.message || 'Erreur lors du téléchargement des fichiers');
          }
          
          // Ajouter les fichiers téléchargés au tableau
          uploadedFiles.push(...data.files);
          
          // Mettre à jour la progression
          processedFiles += folderStructure.files.length;
          setProgress(Math.round((processedFiles / totalFiles) * 100));
          
        } catch (error) {
          console.error(`Erreur lors du téléchargement des fichiers dans ${folderPath}:`, error);
          throw error;
        }
      }
      
      // Traiter récursivement les sous-dossiers
      for (const subFolderName in folderStructure.folders) {
        const subFolderPath = folderPath ? `${folderPath}/${subFolderName}` : subFolderName;
        await uploadFolderFiles(folderStructure.folders[subFolderName], subFolderPath);
      }
    };
    
    // Commencer le téléchargement à partir de la racine
    await uploadFolderFiles(structure.root);
    
    return uploadedFiles;
  };

  const getDirectoryInput = () => {
    return (
      <div className="w-full">
        <Label htmlFor="directory-input">Sélectionner un dossier</Label>
        <div className="flex items-center gap-2 mt-1">
          <input
            id="directory-input"
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            // @ts-ignore - ces attributs sont supportés par les navigateurs modernes mais pas par TypeScript
            webkitdirectory="true"
            directory=""
            multiple
            className="flex flex-1 h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Folder className="mr-2 h-4 w-4" />
            Parcourir
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="mb-4">
        {getDirectoryInput()}
        <p className="text-sm text-muted-foreground mt-1">
          Vous pouvez également glisser-déposer un dossier ou des fichiers ci-dessous
        </p>
      </div>

      <Card
        className="border-dashed border-2 cursor-pointer h-64 flex flex-col items-center justify-center"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <CardContent className="flex flex-col items-center justify-center h-full py-6">
          <Upload className="h-10 w-10 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground">
            Glissez et déposez des fichiers ou dossiers ici
          </p>
        </CardContent>
      </Card>

      {files.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-medium mb-2">Fichiers ({files.length})</h3>
          <div className="max-h-64 overflow-y-auto border rounded-md">
            {files.map((file, index) => (
              <div
                key={`${file.path}-${index}`}
                className="flex items-center justify-between p-2 hover:bg-accent"
              >
                <div className="flex items-center">
                  <File className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="text-sm truncate max-w-[300px]" title={file.path}>
                    {file.path}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4">
        {progress > 0 && (
          <div className="w-full bg-secondary rounded-full h-2.5 mb-4">
            <div
              className="bg-primary h-2.5 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        )}

        <Button
          onClick={uploadFiles}
          disabled={uploading || files.length === 0}
          className="w-full"
        >
          {uploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Téléchargement en cours...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Télécharger les fichiers
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
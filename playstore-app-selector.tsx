import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Search, Download, Shield, Info, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type InstalledApp = {
  packageName: string;
  appName: string;
  version: string;
  icon: string;
  size: number;
  permissions: string[];
  isFromPlayStore: boolean;
  isFromDevice?: boolean;
  playstoreUrl?: string;
  hostingPath?: string;
  isPrivateCopy?: boolean;
  privateAppId?: number;
};

type PlayStoreAppSelectorProps = {
  onAppSelected: (app: InstalledApp) => void;
  onCancel: () => void;
};

export function PlayStoreAppSelector({ onAppSelected, onCancel }: PlayStoreAppSelectorProps) {
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [copying, setCopying] = useState<string | null>(null);
  const [scanMode, setScanMode] = useState<'device' | 'popular' | 'manual'>('device');
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (scanMode === 'device') {
      scanDeviceApps();
    } else if (scanMode === 'popular') {
      loadPopularApps();
    } else {
      setLoading(false);
      setApps([]);
    }
  }, [scanMode]);

  const scanDeviceApps = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/device/scan-apps');
      const installedApps = await response.json();
      setApps(installedApps);
      
      if (installedApps.length === 0) {
        setScanMode('popular');
      }
    } catch (error) {
      setScanMode('popular');
    } finally {
      setLoading(false);
    }
  };

  const loadPopularApps = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/playstore/scan');
      const popularApps = await response.json();
      setApps(popularApps);
    } catch (error) {
      const fallbackApps: InstalledApp[] = [
        {
          packageName: "com.supercell.clashofclans",
          appName: "Clash of Clans",
          version: "15.352.7",
          icon: "https://play-lh.googleusercontent.com/LByrur1mTmPeNr0ljI-uAUcct1rzmTve5Esau1SwoAzjBXQUby6uHIfHbF9HAGWsrCo=s64-rw",
          size: 250000000,
          permissions: ["INTERNET", "ACCESS_NETWORK_STATE"],
          isFromPlayStore: true,
        },
        {
          packageName: "com.supercell.brawlstars",
          appName: "Brawl Stars",
          version: "48.199",
          icon: "https://play-lh.googleusercontent.com/CWM8RYCLuIRZ_L_lhf7BT3RqF_vzHn7DSIhNEIa6kWzjf-7tYhPXSYY9PccBz-Tlm8k=s64-rw",
          size: 180000000,
          permissions: ["INTERNET", "ACCESS_NETWORK_STATE"],
          isFromPlayStore: true,
        }
      ];
      setApps(fallbackApps);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyApp = async (app: InstalledApp) => {
    setCopying(app.packageName);
    
    try {
      const response = await fetch('/api/apps/create-private-copy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageName: app.packageName,
          appName: app.appName,
          version: app.version,
          icon: app.icon,
          isFromDevice: scanMode === 'device'
        }),
      });
      
      if (!response.ok) {
        throw new Error('Échec de la copie');
      }
      
      const privateApp = await response.json();
      
      const copiedApp: InstalledApp = {
        ...app,
        isFromPlayStore: scanMode === 'popular',
        isFromDevice: scanMode === 'device',
        hostingPath: privateApp.hostingPath,
        isPrivateCopy: true,
        privateAppId: privateApp.id
      };
      
      onAppSelected(copiedApp);
      
      toast({
        title: "Application copiée",
        description: `${app.appName} a été créé comme copie privée hébergée`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de créer la copie privée",
        variant: "destructive",
      });
    } finally {
      setCopying(null);
    }
  };

  const filteredApps = apps.filter(app =>
    app.appName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.packageName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={true} onOpenChange={() => onCancel()}>
      <DialogContent className="sm:max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Sélectionner une application</DialogTitle>
          <div className="flex gap-2 mt-4">
            <Button
              variant={scanMode === 'manual' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setScanMode('manual')}
            >
              📱 Ajouter une app installée
            </Button>
            <Button
              variant={scanMode === 'popular' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setScanMode('popular')}
            >
              🌟 Apps populaires
            </Button>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              Comment copier une vraie application :
            </h4>
            <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>1. Installez APK Extractor sur votre appareil</li>
              <li>2. Utilisez-le pour extraire l'APK de l'app que vous voulez</li>
              <li>3. Uploadez l'APK dans le dossier /public/apps/ du launcher</li>
              <li>4. Ajoutez l'app ici avec le chemin vers l'APK</li>
            </ol>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4" />
            <Input
              placeholder={scanMode === 'device' ? "Rechercher dans vos apps..." : "Rechercher des jeux populaires..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
          </div>
        </div>
        
        <div className="max-h-96 overflow-y-auto">
          {scanMode === 'manual' ? (
            <ManualAppEntry onAppCreated={onAppSelected} />
          ) : loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">
                {scanMode === 'device' ? 'Scan des apps installées...' : 'Chargement des apps populaires...'}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredApps.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {scanMode === 'device' ? 'Aucune application installée trouvée' : 'Aucune application trouvée'}
                </div>
              ) : (
                filteredApps.map((app) => (
                  <Card key={app.packageName} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <img
                          src={app.icon || '/api/placeholder/64/64'}
                          alt={app.appName}
                          className="w-12 h-12 rounded-lg object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/api/placeholder/64/64';
                          }}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{app.appName}</h3>
                            {app.isFromDevice && <Badge variant="outline">📱 Installée</Badge>}
                            {app.isFromPlayStore && <Badge variant="secondary">🌟 Populaire</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {app.packageName} • v{app.version}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {(app.size / (1024 * 1024)).toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleCopyApp(app)}
                          disabled={copying === app.packageName}
                          variant={app.isFromDevice ? "default" : "secondary"}
                        >
                          {copying === app.packageName ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Création...
                            </>
                          ) : (
                            <>
                              {app.isFromDevice ? '📱' : '🌟'} 
                              {app.isFromDevice ? 'Héberger' : 'Copier'}
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={onCancel}>
            Annuler
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ManualAppEntry({ onAppCreated }: { onAppCreated: (app: InstalledApp) => void }) {
  const [formData, setFormData] = useState({
    appName: '',
    packageName: '',
    version: '1.0',
    description: '',
    apkPath: ''
  });
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.appName || !formData.packageName) {
      toast({
        title: "Erreur",
        description: "Le nom de l'app et le nom du package sont obligatoires",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    
    try {
      const response = await fetch('/api/apps/create-private-copy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageName: formData.packageName,
          appName: formData.appName,
          version: formData.version,
          icon: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.appName)}&background=random`,
          isFromDevice: true,
          isManual: true,
          apkPath: formData.apkPath
        }),
      });
      
      if (!response.ok) {
        throw new Error('Échec de la création');
      }
      
      const privateApp = await response.json();
      
      const manualApp: InstalledApp = {
        packageName: formData.packageName,
        appName: formData.appName,
        version: formData.version,
        icon: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.appName)}&background=random`,
        size: 50000000, // 50MB par défaut
        permissions: ["INTERNET"],
        isFromPlayStore: false,
        isFromDevice: true,
        hostingPath: privateApp.hostingPath,
        isPrivateCopy: true,
        privateAppId: privateApp.id
      };
      
      onAppCreated(manualApp);
      
      toast({
        title: "Application ajoutée",
        description: `${formData.appName} a été configuré dans le launcher`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de créer l'application",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold">Ajouter une application installée</h3>
        <p className="text-sm text-muted-foreground">
          Configurez une application que vous avez extraite et uploadée
        </p>
      </div>
      
      <div className="space-y-3">
        <div>
          <Label htmlFor="appName">Nom de l'application *</Label>
          <Input
            id="appName"
            value={formData.appName}
            onChange={(e) => setFormData(prev => ({ ...prev, appName: e.target.value }))}
            placeholder="Ex: WhatsApp, Instagram, TikTok..."
            required
          />
        </div>
        
        <div>
          <Label htmlFor="packageName">Nom du package *</Label>
          <Input
            id="packageName"
            value={formData.packageName}
            onChange={(e) => setFormData(prev => ({ ...prev, packageName: e.target.value }))}
            placeholder="Ex: com.whatsapp, com.instagram.android..."
            required
          />
          <p className="text-xs text-muted-foreground mt-1">
            Vous pouvez trouver le nom du package dans les paramètres de l'app
          </p>
        </div>
        
        <div>
          <Label htmlFor="version">Version</Label>
          <Input
            id="version"
            value={formData.version}
            onChange={(e) => setFormData(prev => ({ ...prev, version: e.target.value }))}
            placeholder="Ex: 1.0, 2.3.1..."
          />
        </div>
        
        <div>
          <Label htmlFor="apkPath">Chemin vers l'APK</Label>
          <Input
            id="apkPath"
            value={formData.apkPath || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, apkPath: e.target.value }))}
            placeholder="/apps/mon-jeu.apk"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Chemin vers le fichier APK uploadé dans /public/apps/
          </p>
        </div>
        
        <div>
          <Label htmlFor="description">Description (optionnel)</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Description de l'application..."
            rows={3}
          />
        </div>
      </div>
      
      <Button type="submit" disabled={isCreating} className="w-full">
        {isCreating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Création en cours...
          </>
        ) : (
          <>
            📱 Ajouter au launcher
          </>
        )}
      </Button>
    </form>
  );
}
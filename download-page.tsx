import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, Shield, Zap, Package, Monitor } from "lucide-react";

interface DownloadInfo {
  name: string;
  version: string;
  available: boolean;
  size: string;
  downloadUrl: string | null;
  features: string[];
  requirements: {
    os: string;
    ram: string;
    disk: string;
    network: string;
  };
}

export default function DownloadPage() {
  const { data: downloadInfo, isLoading } = useQuery<DownloadInfo>({
    queryKey: ['/download/info'],
  });

  const handleDownload = () => {
    if (downloadInfo?.downloadUrl) {
      // Ouvrir le téléchargement dans une nouvelle fenêtre
      window.open(downloadInfo.downloadUrl, '_blank');
      
      // Tracker le téléchargement
      console.log('Téléchargement de Spy Launcher initié');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement des informations de téléchargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* En-tête */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="text-6xl">🎮</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Spy Launcher
          </h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Le lanceur de jeux ultime pour copier, héberger et lancer vos applications de manière privée
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Carte de téléchargement */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Téléchargement
            </CardTitle>
            <CardDescription>
              Installation rapide et sécurisée
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Version:</span>
              <Badge variant="secondary">{downloadInfo?.version || '1.0.0'}</Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="font-medium">Taille:</span>
              <span className="text-sm text-muted-foreground">{downloadInfo?.size || 'Calcul...'}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-medium">Statut:</span>
              {downloadInfo?.available ? (
                <Badge variant="default" className="bg-green-100 text-green-800">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Disponible
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  En préparation
                </Badge>
              )}
            </div>

            <Button 
              onClick={handleDownload}
              disabled={!downloadInfo?.available}
              className="w-full"
              size="lg"
            >
              <Download className="mr-2 h-4 w-4" />
              {downloadInfo?.available ? 'Télécharger maintenant' : 'Bientôt disponible'}
            </Button>

            {downloadInfo?.available && (
              <p className="text-xs text-muted-foreground text-center">
                Le téléchargement commencera automatiquement
              </p>
            )}
          </CardContent>
        </Card>

        {/* Configuration requise */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Configuration requise
            </CardTitle>
            <CardDescription>
              Assurez-vous que votre système est compatible
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="font-medium">Système:</span>
              <span className="text-sm">{downloadInfo?.requirements?.os || 'Windows 10+'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Mémoire:</span>
              <span className="text-sm">{downloadInfo?.requirements?.ram || '4 GB'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Espace disque:</span>
              <span className="text-sm">{downloadInfo?.requirements?.disk || '500 MB'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Réseau:</span>
              <span className="text-sm">{downloadInfo?.requirements?.network || 'Internet requis'}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fonctionnalités */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Fonctionnalités principales
          </CardTitle>
          <CardDescription>
            Tout ce dont vous avez besoin pour gérer vos jeux
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {(downloadInfo?.features || [
              'Copie et hébergement d\'applications privées',
              'Lancement natif des jeux (pas de navigateur)',
              'Gestion de bibliothèque de jeux',
              'Système de news et notifications',
              'Interface administrateur complète'
            ]).map((feature, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Shield className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Instructions d'installation */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Instructions d'installation</CardTitle>
          <CardDescription>
            Suivez ces étapes simples pour installer Spy Launcher
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center flex-shrink-0">1</Badge>
              <span>Téléchargez l'installateur Spy Launcher ci-dessus</span>
            </li>
            <li className="flex gap-3">
              <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center flex-shrink-0">2</Badge>
              <span>Exécutez le fichier téléchargé (spy-launcher-setup.exe)</span>
            </li>
            <li className="flex gap-3">
              <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center flex-shrink-0">3</Badge>
              <span>Suivez l'assistant d'installation</span>
            </li>
            <li className="flex gap-3">
              <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center flex-shrink-0">4</Badge>
              <span>Lancez Spy Launcher et connectez-vous avec votre compte</span>
            </li>
            <li className="flex gap-3">
              <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center flex-shrink-0">5</Badge>
              <span>Commencez à copier et héberger vos applications !</span>
            </li>
          </ol>
        </CardContent>
      </Card>

      {/* Support */}
      <div className="mt-8 text-center p-6 bg-muted/50 rounded-lg">
        <h3 className="font-semibold mb-2">Besoin d'aide ?</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Notre équipe de support est là pour vous aider avec l'installation et l'utilisation de Spy Launcher
        </p>
        <div className="flex justify-center gap-4">
          <Button variant="outline" size="sm">
            Guide d'utilisation
          </Button>
          <Button variant="outline" size="sm">
            Contacter le support
          </Button>
        </div>
      </div>
    </div>
  );
}
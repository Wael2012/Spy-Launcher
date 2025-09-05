import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Info, Edit } from "lucide-react";
import { Game } from "@shared/schema";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useAuth } from "@/hooks/use-auth";

type GameCardProps = {
  game: Game;
  onPlay?: () => void;
  onInfo?: () => void;
  onEdit?: () => void;
};

function getStatusColor(status: string): string {
  switch (status) {
    case "available":
      return "bg-green-500";
    case "upcoming":
      return "bg-amber-500";
    case "maintenance":
      return "bg-red-500";
    default:
      return "bg-gray-500";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "available":
      return "Disponible";
    case "upcoming":
      return "Bientôt";
    case "maintenance":
      return "En maintenance";
    default:
      return "Inconnu";
  }
}

export function GameCard({ game, onPlay, onInfo, onEdit }: GameCardProps) {
  const { user } = useAuth();
  const statusColor = getStatusColor(game.status);
  const statusLabel = getStatusLabel(game.status);
  
  // Default icon if none is provided
  const placeholderIcon = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ccc' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='20' height='20' x='2' y='2' rx='5' ry='5'/%3E%3Cpath d='M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z'/%3E%3Cline x1='17.5' y1='6.5' x2='17.51' y2='6.5'/%3E%3C/svg%3E";

  return (
    <Card className={`overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 border-t-4 ${statusColor.replace("bg-", "border-")}`}>
      <div className="relative">
        {game.iconPath ? (
          <img 
            src={game.iconPath} 
            alt={game.title}
            className="h-48 w-full object-cover"
            style={{ 
              filter: game.status === "maintenance" ? "grayscale(100%)" : "none"
            }}
          />
        ) : (
          <div 
            className="h-48 w-full bg-center bg-cover" 
            style={{ 
              backgroundImage: `url(${placeholderIcon})`,
              filter: game.status === "maintenance" ? "grayscale(100%)" : "none"
            }}
          />
        )}
        <div className={`absolute top-0 right-0 ${statusColor} text-white text-xs font-bold px-2 py-1 m-2 rounded`}>
          {statusLabel}
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-bold text-lg mb-1">{game.title}</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
          {game.description}
        </p>
        
        {game.status === "available" ? (
          <div className="flex justify-between items-center">
            <Button 
              variant="default" 
              className="px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2"
              onClick={onPlay}
            >
              {game.isPrivateCopy ? "🚀" : "🌐"} 
              {game.isPrivateCopy ? "Lancer" : "Jouer"}
            </Button>
            <div className="flex gap-1">
              {user?.role === "admin" && onEdit && (
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={onEdit}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="icon"
                onClick={onInfo}
              >
                <Info className="h-5 w-5" />
              </Button>
            </div>
          </div>
        ) : game.status === "upcoming" ? (
          <div className="mt-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center text-sm text-amber-500">
                <Calendar className="w-5 h-5 mr-1" />
                <span>
                  {game.releaseDate 
                    ? `Sortie le ${format(new Date(game.releaseDate), 'dd MMMM yyyy', { locale: fr })}${game.releaseTime ? ` à ${game.releaseTime}` : ''}`
                    : "Date de sortie à venir"}
                </span>
              </div>
              {user?.role === "admin" && onEdit && (
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={onEdit}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center text-sm text-red-500">
                <Clock className="w-5 h-5 mr-1" />
                <span>
                  {game.maintenanceEndDate 
                    ? `Retour prévu le ${format(new Date(game.maintenanceEndDate), 'dd MMMM yyyy', { locale: fr })}`
                    : "Maintenance en cours"}
                </span>
              </div>
              {user?.role === "admin" && onEdit && (
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={onEdit}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

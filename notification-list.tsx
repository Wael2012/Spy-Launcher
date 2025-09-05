import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Bell, Check, Loader2, Dices, Newspaper, Info } from "lucide-react";
import { formatDistance } from "date-fns";
import { fr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

type NotificationType = {
  id: number;
  userId: number;
  message: string;
  type: "game" | "news" | "system";
  read: boolean;
  resourceId: number | null;
  createdAt: string;
};

export function NotificationList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAll, setShowAll] = useState(false);
  
  const { data: notifications, isLoading } = useQuery({
    queryKey: ["/api/notifications"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/notifications");
      return res.json();
    },
  });
  
  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("POST", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({
        title: "Notifications marquées comme lues",
        description: "Toutes vos notifications ont été marquées comme lues",
      });
      setShowAll(false);
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: `Une erreur est survenue: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const handleMarkAsRead = (id: number) => {
    markAsReadMutation.mutate(id);
  };
  
  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };
  
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "game":
        return <Dices className="h-4 w-4 mr-2" />;
      case "news":
        return <Newspaper className="h-4 w-4 mr-2" />;
      default:
        return <Info className="h-4 w-4 mr-2" />;
    }
  };
  
  const getNotificationLink = (notification: NotificationType) => {
    if (!notification.resourceId) return null;
    
    switch (notification.type) {
      case "game":
        return "/";
      case "news":
        return "/news";
      default:
        return null;
    }
  };
  
  const unreadCount = notifications?.filter((n: NotificationType) => !n.read).length || 0;
  const displayNotifications = notifications?.slice(0, 5) || [];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-red-500 text-white"
                variant="destructive"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <div className="flex justify-between items-center px-4 py-2 border-b">
            <h2 className="font-semibold">Notifications</h2>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleMarkAllAsRead}>
                <Check className="h-4 w-4 mr-2" />
                Tout marquer comme lu
              </Button>
            )}
          </div>
          
          {isLoading ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : notifications?.length > 0 ? (
            <>
              {displayNotifications.map((notification: NotificationType) => (
                <DropdownMenuItem 
                  key={notification.id} 
                  className={`flex flex-col items-start p-3 ${!notification.read ? 'bg-primary/5' : ''}`}
                >
                  <div className="w-full">
                    {getNotificationLink(notification) ? (
                      <Link to={getNotificationLink(notification)!}>
                        <div className="flex items-start">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1">
                            <p className={`text-sm ${!notification.read ? 'font-medium' : 'text-muted-foreground'}`}>
                              {notification.message}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDistance(new Date(notification.createdAt), new Date(), { addSuffix: true, locale: fr })}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ) : (
                      <div className="flex items-start">
                        {getNotificationIcon(notification.type)}
                        <div className="flex-1">
                          <p className={`text-sm ${!notification.read ? 'font-medium' : 'text-muted-foreground'}`}>
                            {notification.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDistance(new Date(notification.createdAt), new Date(), { addSuffix: true, locale: fr })}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {!notification.read && (
                      <div className="flex justify-end mt-1">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="h-7 text-xs"
                        >
                          Marquer comme lu
                        </Button>
                      </div>
                    )}
                  </div>
                </DropdownMenuItem>
              ))}
              
              {notifications.length > 5 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <div className="flex justify-center w-full">
                      <DialogTrigger asChild>
                        <Button variant="link" className="text-primary" onClick={() => setShowAll(true)}>
                          Voir toutes les notifications
                        </Button>
                      </DialogTrigger>
                    </div>
                  </DropdownMenuItem>
                </>
              )}
            </>
          ) : (
            <div className="py-6 text-center">
              <p className="text-muted-foreground text-sm">
                Aucune notification pour le moment
              </p>
            </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      
      <Dialog open={showAll} onOpenChange={setShowAll}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Toutes les notifications</DialogTitle>
            <DialogDescription>
              Liste de toutes vos notifications récentes
            </DialogDescription>
          </DialogHeader>
          
          <div className="max-h-[60vh] overflow-y-auto space-y-2">
            {notifications?.map((notification: NotificationType) => (
              <div 
                key={notification.id} 
                className={`p-3 rounded-md border ${!notification.read ? 'bg-primary/5' : ''}`}
              >
                <div className="flex items-start">
                  {getNotificationIcon(notification.type)}
                  <div className="flex-1">
                    <p className={`text-sm ${!notification.read ? 'font-medium' : ''}`}>
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistance(new Date(notification.createdAt), new Date(), { addSuffix: true, locale: fr })}
                    </p>
                    
                    {!notification.read && (
                      <div className="flex justify-end mt-1">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="h-7 text-xs"
                        >
                          Marquer comme lu
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <DialogFooter>
            {unreadCount > 0 && (
              <Button onClick={handleMarkAllAsRead}>
                <Check className="h-4 w-4 mr-2" />
                Tout marquer comme lu
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

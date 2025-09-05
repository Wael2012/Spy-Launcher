import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { NewsItem } from "@/components/news/news-item";
import { AddNewsModal } from "@/components/news/add-news-modal";
import { CommentSection } from "@/components/news/comment-section";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function NewsPage() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [showAddNews, setShowAddNews] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [selectedNewsId, setSelectedNewsId] = useState<number | null>(null);
  const [showEditNews, setShowEditNews] = useState(false);
  
  const { data: newsList, isLoading } = useQuery({
    queryKey: ["/api/news"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/news");
      return res.json();
    },
  });
  
  const { data: selectedNews, isLoading: isLoadingSelectedNews } = useQuery({
    queryKey: ["/api/news", selectedNewsId],
    queryFn: async () => {
      if (!selectedNewsId) return null;
      const res = await apiRequest("GET", `/api/news/${selectedNewsId}`);
      return res.json();
    },
    enabled: !!selectedNewsId,
  });
  
  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const handleShowComments = (newsId: number) => {
    setSelectedNewsId(newsId);
    setShowComments(true);
  };
  
  const handleEditNews = (newsId: number) => {
    setSelectedNewsId(newsId);
    setShowEditNews(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-200 overflow-y-auto">
      <Sidebar collapsed={!sidebarOpen} onToggle={handleToggleSidebar} />
      
      <div className="flex flex-col md:ml-64 min-h-screen">
        <Header onToggleSidebar={handleToggleSidebar} />
        
        <main className="flex-1 p-4 sm:p-6 pb-20 scrollable min-h-0">
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <h2 className="text-2xl font-bold">Quoi de neuf</h2>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-6">
                {newsList?.length > 0 ? (
                  newsList.map((news: any) => (
                    <NewsItem 
                      key={news.id} 
                      news={news} 
                      onShowComments={handleShowComments}
                      onEdit={handleEditNews}
                    />
                  ))
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">Aucune actualité pour le moment.</p>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Admin Only: Add News Button */}
          {user?.role === "admin" && (
            <div className="fixed bottom-6 right-6">
              <Button
                onClick={() => setShowAddNews(true)}
                className="rounded-full p-3 h-14 w-14"
              >
                <Plus className="h-6 w-6" />
              </Button>
            </div>
          )}
          
          {/* Add/Edit News Modal */}
          <AddNewsModal
            open={showAddNews}
            onOpenChange={setShowAddNews}
          />
          
          <AddNewsModal
            open={showEditNews}
            onOpenChange={setShowEditNews}
            editNewsId={selectedNewsId}
            initialData={selectedNews}
          />
          
          {/* Comments Modal */}
          <Dialog open={showComments} onOpenChange={setShowComments}>
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <DialogTitle>Commentaires</DialogTitle>
              </DialogHeader>
              
              {isLoadingSelectedNews ? (
                <div className="flex justify-center items-center h-32">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <CommentSection 
                  newsId={selectedNewsId!} 
                  comments={selectedNews?.comments || []}
                />
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}

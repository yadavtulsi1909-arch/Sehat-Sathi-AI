import { useState } from 'react';
import { useGetHistory, getGetHistoryQueryKey, useDeleteHistoryEntry } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, Pill, Trash2, Calendar, SearchX, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function History() {
  const [filter, setFilter] = useState<'all' | 'symptom' | 'medicine'>('all');
  const queryClient = useQueryClient();
  
  const { data: historyData, isLoading } = useGetHistory({
    type: filter,
    limit: 50
  }, {
    query: { queryKey: getGetHistoryQueryKey({ type: filter, limit: 50 }) }
  });

  const deleteEntry = useDeleteHistoryEntry();

  const handleDelete = (id: number) => {
    deleteEntry.mutate({ id }, {
      onSuccess: () => {
        toast.success("Entry removed from history");
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey({ type: filter, limit: 50 }) });
        // Also invalidate 'all' if we are on a specific filter
        if (filter !== 'all') {
          queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey({ type: 'all', limit: 50 }) });
        }
      },
      onError: () => {
        toast.error("Failed to remove entry");
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Your Health History</h1>
          <p className="text-muted-foreground">
            A private record of your past symptom checks and medicine searches.
          </p>
        </div>
        
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)} className="w-full md:w-auto">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="symptom" className="gap-2"><Activity className="h-3.5 w-3.5" /> Symptoms</TabsTrigger>
            <TabsTrigger value="medicine" className="gap-2"><Pill className="h-3.5 w-3.5" /> Medicines</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-col gap-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
            <p>Loading your history...</p>
          </div>
        ) : historyData?.entries && historyData.entries.length > 0 ? (
          historyData.entries.map((entry) => (
            <Card key={entry.id} className="overflow-hidden shadow-sm hover:shadow transition-shadow border-border/50 group">
              <div className="flex flex-col sm:flex-row">
                <div className={`p-4 sm:w-48 shrink-0 flex sm:flex-col sm:justify-center items-center gap-3 sm:border-r border-b sm:border-b-0 border-border/50 ${
                  entry.type === 'symptom' ? 'bg-primary/5 text-primary' : 'bg-secondary/10 text-secondary-foreground'
                }`}>
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    entry.type === 'symptom' ? 'bg-primary/10' : 'bg-secondary/20'
                  }`}>
                    {entry.type === 'symptom' ? <Activity className="h-5 w-5" /> : <Pill className="h-5 w-5" />}
                  </div>
                  <div className="flex flex-col sm:items-center text-left sm:text-center">
                    <span className="font-semibold capitalize">{entry.type} Check</span>
                    <span className="text-xs opacity-70 flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(entry.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col sm:flex-row gap-4 justify-between items-start">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg text-foreground">{entry.title}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                      {entry.content}
                    </p>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 sm:opacity-0 group-hover:opacity-100 transition-opacity self-end sm:self-center"
                    onClick={() => handleDelete(entry.id)}
                    title="Delete entry"
                    disabled={deleteEntry.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4 bg-muted/20 rounded-2xl border-2 border-dashed border-muted">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <SearchX className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-medium text-muted-foreground">No history found</h3>
              <p className="text-sm text-muted-foreground/70 max-w-[300px]">
                {filter === 'all' 
                  ? "You haven't checked any symptoms or searched for medicines yet." 
                  : `You don't have any ${filter} history yet.`}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

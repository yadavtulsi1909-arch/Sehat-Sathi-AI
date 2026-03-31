import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/language';
import { useSearchMedicine, useAddHistoryEntry } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Search, Pill, AlertCircle, Info, ShieldAlert, Heart, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Medicine() {
  const { language } = useLanguage();
  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const addHistory = useAddHistoryEntry();

  const { data: medicineInfo, isLoading, isError, error } = useSearchMedicine(
    { name: searchTerm, language: language as any },
    { 
      query: { 
        enabled: !!searchTerm,
        retry: false
      } 
    }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && query !== searchTerm) {
      setSearchTerm(query.trim());
    }
  };

  useEffect(() => {
    if (medicineInfo) {
      addHistory.mutate({
        data: {
          type: 'medicine',
          title: `Medicine: ${medicineInfo.name}`,
          content: medicineInfo.uses.join(', '),
          language
        }
      });
    }
  }, [medicineInfo, language]);

  return (
    <div className="flex flex-col gap-8 max-w-3xl mx-auto">
      <div className="flex flex-col gap-2 text-center items-center">
        <div className="h-12 w-12 rounded-2xl bg-secondary/50 flex items-center justify-center text-secondary-foreground mb-2">
          <Pill className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Medicine Insight</h1>
        <p className="text-muted-foreground max-w-lg">
          Search for any medicine to understand what it does, how to use it, and what precautions to take, in simple language.
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative w-full max-w-xl mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          className="pl-10 pr-24 h-14 text-lg rounded-2xl shadow-sm border-secondary-foreground/20 focus-visible:ring-secondary"
          placeholder="Enter medicine name (e.g. Paracetamol)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button 
          type="submit" 
          className="absolute right-2 top-1/2 -translate-y-1/2 h-10 px-4 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80"
          disabled={isLoading || !query.trim()}
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
        </Button>
      </form>

      <AnimatePresence mode="wait">
        {isLoading && (
          <motion.div 
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-12 gap-4"
          >
            <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center animate-pulse">
              <Search className="h-6 w-6 text-secondary-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">Looking up medicine details...</p>
          </motion.div>
        )}

        {isError && (
          <motion.div 
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 border border-destructive/20 bg-destructive/5 rounded-2xl flex items-start gap-4"
          >
            <AlertCircle className="h-6 w-6 text-destructive shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive">Could not find medicine</h3>
              <p className="text-destructive/80 text-sm mt-1">
                We couldn't find information for "{searchTerm}". Please check the spelling and try again.
              </p>
            </div>
          </motion.div>
        )}

        {medicineInfo && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
          >
            <Card className="overflow-hidden border-secondary/30 shadow-md">
              <div className="bg-secondary/20 px-6 py-6 border-b border-secondary/30">
                <div className="flex items-center gap-3 mb-1">
                  <Pill className="h-5 w-5 text-secondary-foreground" />
                  <h2 className="text-2xl font-bold text-foreground capitalize">{medicineInfo.name}</h2>
                </div>
                <p className="text-muted-foreground ml-8">Generic: <span className="font-medium">{medicineInfo.genericName}</span></p>
              </div>

              <CardContent className="p-0 divide-y divide-border/50">
                <div className="p-6 grid gap-6 md:grid-cols-2">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <Heart className="h-4 w-4 text-green-600" /> What it's used for
                    </h3>
                    <ul className="space-y-2">
                      {medicineInfo.uses.map((use, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                          <span>{use}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <Info className="h-4 w-4 text-blue-500" /> Typical Dosage
                    </h3>
                    <p className="text-sm text-muted-foreground p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30">
                      {medicineInfo.dosage}
                    </p>
                  </div>
                </div>

                <div className="p-6 grid gap-6 md:grid-cols-2 bg-muted/10">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-500" /> Side Effects
                    </h3>
                    <ul className="space-y-2">
                      {medicineInfo.sideEffects.map((effect, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                          <span>{effect}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 text-red-500" /> Precautions
                    </h3>
                    <ul className="space-y-2">
                      {medicineInfo.precautions.map((precaution, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                          <span>{precaution}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {medicineInfo.interactions && medicineInfo.interactions.length > 0 && (
                  <div className="p-6 space-y-3">
                    <h3 className="font-semibold text-foreground">Interactions to watch out for</h3>
                    <div className="flex flex-wrap gap-2">
                      {medicineInfo.interactions.map((interaction, i) => (
                        <span key={i} className="px-3 py-1 bg-muted rounded-full text-xs font-medium text-muted-foreground">
                          {interaction}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>

              <div className="px-6 py-4 bg-muted/30 border-t border-border">
                <p className="text-xs text-muted-foreground italic">
                  Disclaimer: {medicineInfo.disclaimer}
                </p>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

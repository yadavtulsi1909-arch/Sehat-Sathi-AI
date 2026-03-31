import { useState } from 'react';
import { useLanguage, Language } from '@/lib/language';
import { useAnalyzeSymptoms, useAddHistoryEntry } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity, AlertTriangle, AlertCircle, CheckCircle2, Loader2, Sparkles, HeartPulse } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { SymptomAnalysis } from '@workspace/api-client-react/src/generated/api.schemas';

export default function Symptoms() {
  const { language } = useLanguage();
  const [symptoms, setSymptoms] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  
  const analyzeSymptoms = useAnalyzeSymptoms();
  const addHistory = useAddHistoryEntry();
  
  const [result, setResult] = useState<SymptomAnalysis | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    
    setResult(null);
    analyzeSymptoms.mutate({
      data: {
        symptoms,
        language: language as any,
        age: age ? parseInt(age, 10) : undefined,
        gender: gender || undefined,
      }
    }, {
      onSuccess: (data) => {
        setResult(data);
        // Save to history
        addHistory.mutate({
          data: {
            type: 'symptom',
            title: `Symptom Check: ${symptoms.substring(0, 30)}${symptoms.length > 30 ? '...' : ''}`,
            content: data.recommendation,
            language
          }
        });
      }
    });
  };

  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case 'low': return 'text-green-600 bg-green-100 border-green-200 dark:bg-green-900/30 dark:border-green-800';
      case 'medium': return 'text-amber-600 bg-amber-100 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800';
      case 'high': return 'text-red-600 bg-red-100 border-red-200 dark:bg-red-900/30 dark:border-red-800';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch(severity) {
      case 'low': return <CheckCircle2 className="h-4 w-4" />;
      case 'medium': return <AlertTriangle className="h-4 w-4" />;
      case 'high': return <AlertCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
            <Activity className="h-5 w-5" />
          </div>
          Check Your Symptoms
        </h1>
        <p className="text-muted-foreground">
          Describe how you are feeling, and our AI will provide gentle guidance and possible reasons.
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8 items-start">
        <div className="md:col-span-2 flex flex-col gap-6">
          <Card className="shadow-sm border-primary/10">
            <form onSubmit={handleSubmit}>
              <CardHeader>
                <CardTitle className="text-lg">How are you feeling?</CardTitle>
                <CardDescription>Be as detailed as possible</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="symptoms">Your Symptoms</Label>
                  <Textarea 
                    id="symptoms" 
                    placeholder="e.g. I have a mild headache since morning and feel a bit dizzy..."
                    className="min-h-[120px] resize-none"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="age">Age (Optional)</Label>
                    <Input 
                      id="age" 
                      type="number" 
                      placeholder="e.g. 34" 
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      min="0"
                      max="120"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="gender">Gender (Optional)</Label>
                    <Select value={gender} onValueChange={setGender}>
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={analyzeSymptoms.isPending || !symptoms.trim()}
                >
                  {analyzeSymptoms.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Understand Symptoms
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        <div className="md:col-span-3">
          <AnimatePresence mode="wait">
            {analyzeSymptoms.isPending ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[300px] flex flex-col items-center justify-center text-center gap-4 bg-primary/5 rounded-2xl border border-primary/10 p-8"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                  <div className="relative bg-primary/10 h-16 w-16 rounded-full flex items-center justify-center">
                    <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-medium text-foreground">Thinking...</h3>
                  <p className="text-muted-foreground max-w-[250px] mx-auto">
                    Carefully reading your symptoms to give you the best possible advice.
                  </p>
                </div>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="overflow-hidden border-primary/20 shadow-sm">
                  <div className="bg-primary/5 px-6 py-4 border-b border-primary/10 flex flex-wrap items-center justify-between gap-4">
                    <h3 className="font-semibold text-lg">Analysis Result</h3>
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(result.severity)}`}>
                      {getSeverityIcon(result.severity)}
                      <span className="capitalize">{result.severity} Severity</span>
                    </div>
                  </div>
                  
                  <CardContent className="p-0">
                    <div className="p-6 border-b border-border/50 bg-background">
                      <h4 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Possible Conditions</h4>
                      <div className="flex flex-col gap-4">
                        {result.possibleConditions.map((condition, idx) => (
                          <div key={idx} className="flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-foreground">{condition.name}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-md bg-secondary/50 text-secondary-foreground font-medium`}>
                                {condition.probability} Match
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">{condition.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-6 bg-primary/5">
                      <h4 className="text-sm font-medium text-primary mb-3 uppercase tracking-wider flex items-center gap-2">
                        <HeartPulse className="h-4 w-4" /> Recommendation
                      </h4>
                      <p className="text-foreground leading-relaxed">{result.recommendation}</p>
                    </div>
                  </CardContent>
                  
                  <div className="px-6 py-4 bg-muted/30 border-t border-border">
                    <p className="text-xs text-muted-foreground italic">
                      Disclaimer: {result.disclaimer}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[300px] flex flex-col items-center justify-center text-center gap-4 border-2 border-dashed border-muted rounded-2xl p-8 bg-muted/10"
              >
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  <Activity className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-medium text-muted-foreground">Ready to help</h3>
                  <p className="text-sm text-muted-foreground/70 max-w-[280px]">
                    Fill out the form on the left with your symptoms to get a caring analysis.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

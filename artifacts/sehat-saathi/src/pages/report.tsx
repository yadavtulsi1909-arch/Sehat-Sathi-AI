import { useState, useRef } from 'react';
import { useLanguage } from '@/lib/language';
import { useAnalyzeReport } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Upload, Loader2, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_COLORS = {
  normal: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  abnormal: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  borderline: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
};

const STATUS_ICONS = {
  normal: CheckCircle,
  abnormal: AlertCircle,
  borderline: AlertTriangle,
};

export default function Report() {
  const { language } = useLanguage();
  const [reportText, setReportText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeReport = useAnalyzeReport();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleTextAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim()) return;
    analyzeReport.reset();
    analyzeReport.mutate({
      data: { text: reportText, language: language as any },
    });
  };

  const handleImageAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile || !imagePreview) return;
    analyzeReport.reset();
    const base64 = imagePreview.split(',')[1];
    analyzeReport.mutate({
      data: { imageBase64: base64, language: language as any },
    });
  };

  const result = analyzeReport.data;
  const isLoading = analyzeReport.isPending;
  const isError = analyzeReport.isError;

  return (
    <div className="flex flex-col gap-8 max-w-3xl mx-auto">
      <div className="flex flex-col gap-2 text-center items-center">
        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2">
          <FileText className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Medical Report Analyzer</h1>
        <p className="text-muted-foreground max-w-lg">
          Upload or paste your medical report — AI will explain what each value means in simple language.
        </p>
      </div>

      <Tabs defaultValue="text" className="w-full">
        <TabsList className="w-full grid grid-cols-2 mb-6">
          <TabsTrigger value="text" className="gap-2">
            <FileText className="h-4 w-4" /> Paste Report Text
          </TabsTrigger>
          <TabsTrigger value="image" className="gap-2">
            <Upload className="h-4 w-4" /> Upload Report Image
          </TabsTrigger>
        </TabsList>

        <TabsContent value="text">
          <form onSubmit={handleTextAnalyze} className="flex flex-col gap-4">
            <Textarea
              placeholder="Paste your medical report, blood test results, or doctor's notes here..."
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              className="min-h-[180px] text-sm resize-none rounded-2xl border-border/60 focus-visible:ring-primary/30"
            />
            <Button
              type="submit"
              disabled={isLoading || !reportText.trim()}
              className="self-end rounded-xl px-8"
            >
              {isLoading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...</>
              ) : (
                'Analyze Report'
              )}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="image">
          <form onSubmit={handleImageAnalyze} className="flex flex-col gap-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border/60 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-colors"
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Report preview"
                  className="max-h-48 rounded-xl object-contain"
                />
              ) : (
                <>
                  <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    Click to upload a photo of your medical report
                    <br />
                    <span className="text-xs">Supports JPG, PNG, HEIC</span>
                  </p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            {imageFile && (
              <p className="text-sm text-muted-foreground text-center">{imageFile.name}</p>
            )}
            <Button
              type="submit"
              disabled={isLoading || !imageFile}
              className="self-end rounded-xl px-8"
            >
              {isLoading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Analyzing...</>
              ) : (
                'Analyze Report Image'
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <AnimatePresence mode="wait">
        {isLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center py-12 gap-4"
          >
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
            <p className="text-muted-foreground font-medium animate-pulse">AI is reading your report...</p>
          </motion.div>
        )}

        {isError && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 border border-destructive/20 bg-destructive/5 rounded-2xl flex items-start gap-3"
          >
            <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive">Analysis failed</h3>
              <p className="text-sm text-destructive/80 mt-1">Could not analyze the report. Please try again.</p>
            </div>
          </motion.div>
        )}

        {result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
          >
            {/* Summary */}
            <Card className="border-primary/20 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Info className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg mb-1">Summary</h2>
                    <p className="text-muted-foreground text-sm leading-relaxed">{result.summary}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Findings */}
            {result.findings && result.findings.length > 0 && (
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <h2 className="font-semibold text-lg mb-4">Test Findings</h2>
                  <div className="flex flex-col gap-3">
                    {result.findings.map((finding, i) => {
                      const Icon = STATUS_ICONS[finding.status as keyof typeof STATUS_ICONS] || Info;
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-start gap-3 p-4 rounded-xl bg-muted/40 border border-border/40"
                        >
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 mt-0.5 ${STATUS_COLORS[finding.status as keyof typeof STATUS_COLORS] || STATUS_COLORS.borderline}`}>
                            <Icon className="h-3 w-3" />
                            {finding.status}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-sm">{finding.name}</span>
                              <span className="text-xs text-muted-foreground bg-background px-2 py-0.5 rounded border">{finding.value}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{finding.explanation}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Normal / Abnormal */}
            {(result.normalValues?.length > 0 || result.abnormalValues?.length > 0) && (
              <div className="grid md:grid-cols-2 gap-4">
                {result.normalValues?.length > 0 && (
                  <Card className="border-green-200 dark:border-green-900/40 shadow-sm">
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" /> Normal Values
                      </h3>
                      <ul className="flex flex-col gap-1.5">
                        {result.normalValues.map((v, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />{v}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
                {result.abnormalValues?.length > 0 && (
                  <Card className="border-red-200 dark:border-red-900/40 shadow-sm">
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" /> Needs Attention
                      </h3>
                      <ul className="flex flex-col gap-1.5">
                        {result.abnormalValues.map((v, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />{v}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Recommendations */}
            <Card className="border-amber-200 dark:border-amber-900/40 shadow-sm">
              <CardContent className="p-5">
                <h3 className="font-semibold text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-2">
                  <Info className="h-4 w-4" /> What to Do Next
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.recommendations}</p>
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground italic text-center px-4">
              Disclaimer: {result.disclaimer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

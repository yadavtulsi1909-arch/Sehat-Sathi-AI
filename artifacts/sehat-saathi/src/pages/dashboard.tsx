import { useGetDashboardSummary, getGetDashboardSummaryQueryKey, useGetSymptomFrequency, getGetSymptomFrequencyQueryKey, useGetMedicineHistory, getGetMedicineHistoryQueryKey } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Activity, Pill, Clock, TrendingUp, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie, Cell as PieCell } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

const COLORS = [
  'hsl(160 50% 30%)', // Primary
  'hsl(180 40% 50%)', // Secondaryish
  'hsl(35 90% 50%)',  // Accent
  'hsl(140 30% 60%)',
  'hsl(200 40% 60%)',
];

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });

  const { data: symptomFreq, isLoading: isLoadingSymptom } = useGetSymptomFrequency({
    query: { queryKey: getGetSymptomFrequencyQueryKey() }
  });

  const { data: medicineHist, isLoading: isLoadingMedicine } = useGetMedicineHistory({
    query: { queryKey: getGetMedicineHistoryQueryKey() }
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
            <BarChart2 className="h-5 w-5" />
          </div>
          Community Health Insights
        </h1>
        <p className="text-muted-foreground">
          Overview of health concerns and medicine searches across our community.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <Card className="border-primary/10 shadow-sm bg-primary/5">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" /> Total Symptom Checks
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoadingSummary ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-3xl font-bold text-foreground">{summary?.totalSymptomChecks || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-secondary/30 shadow-sm bg-secondary/10">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Pill className="h-4 w-4 text-secondary-foreground" /> Medicine Searches
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoadingSummary ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-3xl font-bold text-foreground">{summary?.totalMedicineSearches || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-500/20 shadow-sm bg-amber-500/5">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" /> Recent Activity (24h)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoadingSummary ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-3xl font-bold text-foreground">{summary?.recentChecks || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-blue-500/20 shadow-sm bg-blue-500/5">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600" /> Top Concern
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoadingSummary ? <Skeleton className="h-8 w-full" /> : (
              <div className="text-xl font-semibold text-foreground truncate" title={summary?.mostCommonSymptom || 'None'}>
                {summary?.mostCommonSymptom || 'None yet'}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Common Symptoms Reported</CardTitle>
            <CardDescription>Frequency of symptom checks in the system</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingSymptom ? (
              <div className="h-[300px] w-full flex items-end gap-2 pb-4">
                {[40, 70, 45, 90, 65].map((h, i) => (
                  <Skeleton key={i} className="w-full rounded-t-sm" style={{ height: `${h}%` }} />
                ))}
              </div>
            ) : symptomFreq?.data && symptomFreq.data.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={symptomFreq.data} margin={{ top: 20, right: 0, left: -20, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="symptom" 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      angle={-45}
                      textAnchor="end"
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <RechartsTooltip 
                      cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: 'var(--shadow-sm)' }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {symptomFreq.data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border-2 border-dashed border-muted rounded-xl">
                No symptom data available yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>Most Searched Medicines</CardTitle>
            <CardDescription>Popular medicine inquiries</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingMedicine ? (
              <div className="h-[300px] w-full flex items-center justify-center">
                <Skeleton className="h-48 w-48 rounded-full" />
              </div>
            ) : medicineHist?.data && medicineHist.data.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={medicineHist.data}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="count"
                      nameKey="medicine"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {medicineHist.data.map((entry, index) => (
                        <PieCell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', boxShadow: 'var(--shadow-sm)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border-2 border-dashed border-muted rounded-xl">
                No medicine search data available yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

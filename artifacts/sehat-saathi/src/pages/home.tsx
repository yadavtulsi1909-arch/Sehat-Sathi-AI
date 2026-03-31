import { Link } from 'wouter';
import { Activity, Pill, ArrowRight, HeartPulse, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="flex flex-col gap-12 pb-12">
      <section className="py-12 md:py-20 flex flex-col items-center text-center gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20"
        >
          <HeartPulse className="h-4 w-4" />
          Your Trusted Health Companion
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl font-bold tracking-tight text-foreground max-w-3xl leading-tight"
        >
          Gentle, caring health advice for you and your family.
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl"
        >
          Check your symptoms safely and understand your medicines in your own language. Sehat Saathi is here to guide you to better health.
        </motion.p>
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <Card className="h-full border-primary/20 bg-gradient-to-br from-card to-primary/5 hover:border-primary/40 transition-colors shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-primary/20 transition-colors" />
            <CardHeader className="relative z-10">
              <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">Check Symptoms</CardTitle>
              <CardDescription className="text-base text-muted-foreground mt-2">
                Tell us how you are feeling, and we will help you understand what it might be and what to do next.
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/symptoms">
                <Button className="w-full sm:w-auto gap-2 text-md h-12 px-6 shadow-sm" size="lg">
                  Start Symptom Check <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <Card className="h-full border-secondary-foreground/10 bg-gradient-to-br from-card to-secondary/30 hover:border-secondary-foreground/30 transition-colors shadow-sm overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/50 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-secondary/70 transition-colors" />
            <CardHeader className="relative z-10">
              <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center mb-4 border border-secondary-foreground/10">
                <Pill className="h-6 w-6 text-secondary-foreground" />
              </div>
              <CardTitle className="text-2xl font-bold">Understand Medicine</CardTitle>
              <CardDescription className="text-base text-muted-foreground mt-2">
                Search for any medicine to learn about its uses, dosage, and precautions in simple words.
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/medicine">
                <Button variant="secondary" className="w-full sm:w-auto gap-2 text-md h-12 px-6 shadow-sm text-secondary-foreground" size="lg">
                  Search Medicine <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.section 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.5 }}
        className="mt-8 p-8 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col md:flex-row items-center gap-6 justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
            <UserCircle className="h-8 w-8 text-amber-700" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-amber-900">Your Health History</h3>
            <p className="text-amber-800/80">Keep track of your past symptom checks and medicine searches.</p>
          </div>
        </div>
        <Link href="/history">
          <Button variant="outline" className="shrink-0 border-amber-500/30 text-amber-900 hover:bg-amber-500/20">
            View History
          </Button>
        </Link>
      </motion.section>
    </div>
  );
}

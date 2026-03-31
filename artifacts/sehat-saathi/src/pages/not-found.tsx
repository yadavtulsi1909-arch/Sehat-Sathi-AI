import { Link } from "wouter";
import { HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center gap-6">
      <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-2">
        <HeartPulse className="h-10 w-10 text-primary" />
      </div>
      <h1 className="text-4xl font-bold text-foreground">Page Not Found</h1>
      <p className="text-lg text-muted-foreground max-w-md">
        We couldn't find the page you're looking for. It might have been moved or doesn't exist.
      </p>
      <Link href="/">
        <Button size="lg" className="mt-4">
          Return to Home
        </Button>
      </Link>
    </div>
  );
}

import { Link } from "wouter";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center space-y-6 max-w-md px-6">
        <div className="w-16 h-16 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8 text-destructive" />
        </div>
        <div>
          <h1 className="text-5xl font-bold text-foreground mb-2">404</h1>
          <p className="text-lg font-medium text-foreground">الصفحة غير موجودة</p>
          <p className="text-sm text-muted-foreground mt-1">Page not found</p>
        </div>
        <Link href="/">
          <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            العودة للرئيسية
          </button>
        </Link>
      </div>
    </div>
  );
}

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, PieChart, Lock } from 'lucide-react';
import { ThemeToggle } from "@/components/ThemeToggle";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token');

  if (token) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      {/* Navigation */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex justify-between items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">FinTrack</h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />

            <Link href="/auth/login">
              <Button variant="outline" size="sm" className="sm:h-10 sm:px-4">Sign In</Button>
            </Link>

            <Link href="/auth/sign-up">
              <Button size="sm" className="sm:h-10 sm:px-4">Sign Up</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 text-center">
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight mb-4 sm:mb-6">
          Take Control of Your <span className="text-blue-600 dark:text-blue-400">Finances</span>
        </h2>
        <p className="text-base sm:text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
          FinTrack helps you track expenses, manage income, and achieve your financial goals with ease.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center max-w-xs sm:max-w-none mx-auto">
          <Link href="/auth/sign-up" className="w-full sm:w-auto">
            <Button size="lg" className="gap-2 w-full sm:w-auto">
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/auth/login" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Sign In
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <h3 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">Why Choose FinTrack?</h3>
        <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-lg border border-slate-200 dark:border-slate-800">
            <TrendingUp className="w-12 h-12 text-blue-600 dark:text-blue-400 mb-4" />
            <h4 className="text-lg font-semibold mb-2">Track Everything</h4>
            <p className="text-slate-600 dark:text-slate-400">
              Record all your income and expenses in one place. Categorize transactions for better insights.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-lg border border-slate-200 dark:border-slate-800">
            <PieChart className="w-12 h-12 text-blue-600 dark:text-blue-400 mb-4" />
            <h4 className="text-lg font-semibold mb-2">Visual Analytics</h4>
            <p className="text-slate-600 dark:text-slate-400">
              Get detailed charts and reports to understand your spending patterns.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-lg border border-slate-200 dark:border-slate-800">
            <Lock className="w-12 h-12 text-blue-600 dark:text-blue-400 mb-4" />
            <h4 className="text-lg font-semibold mb-2">Secure & Private</h4>
            <p className="text-slate-600 dark:text-slate-400">
              Your financial data is encrypted and protected with enterprise-grade security.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-600 dark:text-slate-400">
          <p>&copy; 2025 FinTrack. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

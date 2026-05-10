import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { BarChart2, ShieldCheck, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

const FEATURES = [
  {
    icon: TrendingUp,
    title: "Track Every Expense",
    description:
      "Log daily spending in seconds. Categorize food, transport, utilities and more.",
  },
  {
    icon: BarChart2,
    title: "Visualize Patterns",
    description:
      "See where your money goes with clear breakdowns by category and date range.",
  },
  {
    icon: ShieldCheck,
    title: "Private & Secure",
    description:
      "Your data lives on the Internet Computer. Login with Internet Identity — no passwords.",
  },
];

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoading = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border/50 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display font-semibold text-lg text-foreground tracking-tight">
            Spendwise
          </span>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <p className="text-primary font-semibold text-sm uppercase tracking-widest mb-3">
              Personal Finance
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-tight mb-5">
              Know where your
              <br />
              money goes
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              Spendwise helps you stay on top of daily expenses with a clean,
              fast interface. No spreadsheets. No subscriptions.
            </p>
            <Button
              size="lg"
              className="h-12 px-8 text-base font-semibold transition-smooth"
              onClick={() => login()}
              disabled={isLoading}
              data-ocid="login.primary_button"
            >
              {isLoading ? "Connecting…" : "Sign in with Internet Identity"}
            </Button>
            <p className="mt-4 text-xs text-muted-foreground">
              Internet Identity is a privacy-preserving authentication system —
              no email or password required.
            </p>
          </motion.div>

          {/* Right: feature cards */}
          <div className="flex flex-col gap-4">
            {FEATURES.map(({ icon: Icon, title, description }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: 0.15 + i * 0.1,
                  ease: "easeOut",
                }}
                className="bg-card border border-border/60 rounded-xl p-5 flex gap-4 items-start"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    {title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border/50 px-6 py-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="text-primary hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

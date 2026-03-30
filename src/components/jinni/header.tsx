import Link from "next/link";
import { cn } from "@/lib/utils";

const Pill = ({ children }: { children: React.ReactNode }) => (
  <div className="border-[0.5px] border-border text-muted-foreground font-headline text-xs px-2 py-1 rounded-[3px]">
    {children}
  </div>
);

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b-[0.5px] border-border bg-background/80 backdrop-blur-sm">
      <nav className="max-w-[960px] mx-auto flex items-center justify-between px-5 md:px-9 h-16">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-primary font-headline font-bold text-xl">
            Jinni
          </Link>
          <div className="hidden md:flex items-center gap-6 font-headline text-sm text-muted-foreground">
            <Link href="#how-it-works" className="hover:text-foreground transition-colors">how it works</Link>
            <Link href="#manifesto" className="hover:text-foreground transition-colors">manifesto</Link>
            <Link href="#early-access" className="hover:text-foreground transition-colors">early access</Link>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <Pill>arch v1.0</Pill>
          <Pill>local-first</Pill>
          <Pill>early access</Pill>
        </div>
      </nav>
    </header>
  );
}

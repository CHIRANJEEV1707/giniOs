import { cn } from "@/lib/utils";

const Pill = ({ children, href }: { children: React.ReactNode; href?: string }) => {
  const Component = href ? 'a' : 'div';
  return (
    <Component
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="border-[0.5px] border-border text-muted-foreground font-headline text-xs px-2 py-1 rounded-[3px] hover:text-foreground hover:border-primary/50 transition-colors"
    >
      {children}
    </Component>
  );
};


export default function Footer() {
  return (
    <footer className="w-full border-t-[0.5px] border-border bg-card/90 backdrop-blur-sm font-headline text-muted-foreground/50 text-sm">
      <div className="max-w-[960px] mx-auto px-5 md:px-9 py-7">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <span>Jinni · </span>
            <span>local intelligence layer · </span>
            <span>© 2025</span>
          </div>
          <div className="flex items-center gap-2">
            <Pill>built on openclaw</Pill>
            <Pill>MIT licensed</Pill>
            <Pill href="https://github.com/firebase/genkit-examples/tree/main/next-example">github ↗</Pill>
          </div>
        </div>
        <div className="text-center text-border text-xs mt-7">
          // all compute stays on your machine · always
        </div>
      </div>
    </footer>
  );
}

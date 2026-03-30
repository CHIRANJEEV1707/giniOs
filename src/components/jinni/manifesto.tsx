interface ManifestoCardProps {
  index: string;
  belief: string;
  capability: string;
}

const ManifestoCard = ({ index, belief, capability }: ManifestoCardProps) => (
  <div className="bg-card/90 border-[0.5px] border-border border-l-4 border-l-primary rounded-r-[4px] p-6">
    <div className="font-headline text-border text-sm">{index}</div>
    <p className="text-[#9ab8d8] italic text-[14px] mt-4">{belief}</p>
    <p className="font-headline text-muted-foreground text-[11px] mt-2.5 uppercase tracking-wider">{capability}</p>
  </div>
);

const beliefs = [
  {
    index: "01",
    belief: "Everything any AI can do. Nothing any AI should know about you.",
    capability: "full agentic capabilities · coding, writing, research, automation · zero telemetry"
  },
  {
    index: "02",
    belief: "Your voice shouldn't travel 3,000 miles to dim a light.",
    capability: "whisper.cpp on-device STT · sub-400ms · zero cloud hops"
  },
  {
    index: "03",
    belief: "Memory should belong to you.",
    capability: "lancedb vector store · local ollama embeddings · nothing leaves the device"
  },
  {
    index: "04",
    belief: "Your home, your workflows, your rules.",
    capability: "plugin SDK · fastapi sidecar · home automation, file ops, scheduling, and more"
  },
  {
    index: "05",
    belief: "One device. Every surface. No middleman.",
    capability: "iOS + Android · OpenGL kiosk · Tailscale · no API keys, no subscriptions"
  }
];


export default function Manifesto() {
  return (
    <section id="manifesto" className="py-16 md:py-24">
      <p className="font-headline text-muted-foreground text-sm">
        // 02 · manifesto
      </p>
      <h2 className="font-headline text-3xl font-bold text-foreground mt-2">
        What we believe
      </h2>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        {beliefs.map(item => <ManifestoCard key={item.index} {...item} />)}
      </div>
    </section>
  );
}

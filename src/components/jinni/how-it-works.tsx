interface LayerRowProps {
  number: string;
  name: string;
  description: string;
  isFirst?: boolean;
  isLast?: boolean;
}

const LayerRow = ({ number, name, description, isFirst = false, isLast = false }: LayerRowProps) => {
  return (
    <div className={`flex items-center justify-between p-4 md:px-6 md:py-4 bg-card/90 even:bg-muted/10`}>
      <div className="font-headline text-sm text-muted-foreground w-1/4">
        {number}
      </div>
      <div className="font-headline font-bold text-sm text-foreground text-center w-1/2">
        {name}
      </div>
      <div className="font-body text-xs text-muted-foreground text-right w-1/4 hidden md:block">
        {description}
      </div>
    </div>
  );
};

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 md:py-24">
      <p className="font-headline text-muted-foreground text-sm">
        // 03 · architecture
      </p>
      <h2 className="font-headline text-3xl font-bold text-foreground mt-2">
        The stack
      </h2>

      <div className="mt-8 border-[0.5px] border-border rounded-[4px] overflow-hidden">
        <div className="flex flex-col divide-y-[0.5px] divide-border">
          <div className="flex items-center justify-between p-4 md:px-6 bg-card/90">
              <div className="font-headline text-sm text-muted-foreground w-1/4">L0 · voice</div>
              <div className="flex-grow text-center font-body text-xs text-muted-foreground">Wake word → Whisper.cpp STT → Jinni → Piper TTS. Fully local pipeline. No audio leaves the device.</div>
          </div>
          <div className="flex items-center justify-between p-4 md:px-6 bg-muted/10">
              <div className="font-headline text-sm text-muted-foreground w-1/4">L1 · memory</div>
              <div className="flex-grow text-center font-body text-xs text-muted-foreground">LanceDB on device. Nomic embeddings via Ollama. Automatic context compaction. Your history, your storage.</div>
          </div>
          <div className="flex items-center justify-between p-4 md:px-6 bg-card/90">
              <div className="font-headline text-sm text-muted-foreground w-1/4">L2 · tools</div>
              <div className="flex-grow text-center font-body text-xs text-muted-foreground">OpenClaw plugin SDK → FastAPI sidecar → any tool you define. Home automation, file ops, APIs, scheduling.</div>
          </div>
          <div className="flex items-center justify-between p-4 md:px-6 bg-muted/10">
              <div className="font-headline text-sm text-muted-foreground w-1/4">L3 · clients</div>
              <div className="flex-grow text-center font-body text-xs text-muted-foreground">iOS, Android, OpenGL kiosk — all pair to your local gateway via WebSocket. Access everywhere, hosted nowhere.</div>
          </div>
        </div>
      </div>
      <div className="mt-4 bg-card/90 border-[0.5px] border-border rounded-[4px] p-3 md:py-3 md:px-4 font-headline text-muted-foreground text-xs">
      // built on OpenClaw (MIT) · ollama · whisper.cpp · lancedb · piper TTS · your hardware
      </div>
    </section>
  );
}

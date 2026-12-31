import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Copy,
  Info,
  MapPin,
  MessagesSquare,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dialectOptions, isDialectId, translateToDialect, type DialectId } from "@/lib/dialects";

const SAMPLE_TEXT = "Merhaba arkadaşım, bugün çok güzel bir gün. Ne yapıyorsun?";
const MAX_LENGTH = 500;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ağız — Yöresel Türkçe Çeviri" },
      {
        name: "description",
        content:
          "İstanbul Türkçesi ile yazdığınız metinleri Kastamonu, Siirt, Karadeniz ve Ege ağızlarıyla eğlenceli örneklere dönüştürün.",
      },
      { property: "og:title", content: "Ağız — Yöresel Türkçe Çeviri" },
      {
        property: "og:description",
        content:
          "Aynı cümleyi dört farklı yörenin söyleyişiyle keşfedin, seslendirin ve kopyalayın.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [input, setInput] = useState("");
  const [dialect, setDialect] = useState<DialectId>("kastamonu");
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const copyTimeoutRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const translation = useMemo(() => translateToDialect(input, dialect), [input, dialect]);
  const selectedDialect =
    dialectOptions.find((option) => option.id === dialect) ?? dialectOptions[0];

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handleDialectChange(value: string) {
    if (isDialectId(value)) {
      setDialect(value);
      setCopied(false);
      setCopyFailed(false);
      setSpeechError("");
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
  }

  function handleInputChange(value: string) {
    setInput(value);
    setCopied(false);
    setCopyFailed(false);
    setSpeechError("");
    if (isSpeaking && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }

  async function handleCopy() {
    if (!translation.output) return;

    try {
      await navigator.clipboard.writeText(translation.output);
      setCopied(true);
      setCopyFailed(false);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopyFailed(true);
      setCopied(false);
    }
  }

  function handleClear() {
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.value = "";
    }
    setCopied(false);
    setCopyFailed(false);
    setSpeechError("");
    setIsSpeaking(false);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    textareaRef.current?.focus();
  }

  function handleSpeak() {
    if (!translation.text) return;

    if (!("speechSynthesis" in window)) {
      setSpeechError("Tarayıcınız seslendirmeyi desteklemiyor.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    setSpeechError("");

    const utterance = new SpeechSynthesisUtterance(translation.text);
    utterance.lang = "tr-TR";
    utterance.rate = 0.92;
    utterance.pitch = 1;

    const turkishVoice = window.speechSynthesis
      .getVoices()
      .find((voice) => voice.lang.toLocaleLowerCase("tr-TR").startsWith("tr"));
    if (turkishVoice) {
      utterance.voice = turkishVoice;
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (event) => {
      setIsSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setSpeechError("Seslendirme başlatılamadı. Lütfen tekrar deneyin.");
      }
    };

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="page-glow pointer-events-none absolute inset-x-0 top-0 -z-0 h-[42rem]" />

      <header className="relative z-10 border-b border-border/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-brand">
              <MessagesSquare className="size-5" strokeWidth={1.8} />
            </div>
            <div>
              <div className="text-xl font-bold leading-none tracking-tight">ağız</div>
              <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                yöresel çeviri
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-2 text-xs font-medium text-muted-foreground sm:px-4">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="hidden sm:inline">Kural tabanlı deneme</span>
            <span className="sm:hidden">Demo</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-8 sm:pt-16 lg:pt-20">
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-5 flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
            <span className="h-px w-8 bg-primary/40" />
            Dört yöre, tek cümle
            <span className="h-px w-8 bg-primary/40" />
          </div>
          <h1 className="font-display text-5xl leading-[1.03] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-7xl">
            Aynı cümle,
            <br />
            <span className="italic text-primary">başka bir yöre.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            İstanbul Türkçesiyle yazın; Türkçe’nin yöresel söyleyişlerinden esinlenen karşılığını
            anında keşfedin.
          </p>
        </section>

        <section className="mt-10 sm:mt-12" aria-label="Yöresel çeviri aracı">
          <div className="overflow-hidden rounded-[1.75rem] border border-border/90 bg-card shadow-panel">
            <div className="grid lg:grid-cols-2">
              <div className="flex min-w-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
                <div className="flex min-h-20 items-center justify-between gap-4 px-5 py-5 sm:px-7">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-secondary text-secondary-foreground">
                      <span className="text-xs font-bold">İ</span>
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold">İstanbul Türkçesi</h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">Kaynak metin</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-secondary-foreground">
                    Türkçe
                  </span>
                </div>

                <div className="flex-1 px-5 pb-4 sm:px-7">
                  <textarea
                    ref={textareaRef}
                    defaultValue=""
                    onChange={(event) => handleInputChange(event.target.value)}
                    maxLength={MAX_LENGTH}
                    aria-label="İstanbul Türkçesi metin"
                    suppressHydrationWarning
                    placeholder="Çevirmek istediğiniz metni buraya yazın..."
                    className="h-56 w-full resize-none bg-transparent text-xl leading-8 text-foreground outline-hidden placeholder:text-muted-foreground/65 sm:h-64 sm:text-[1.35rem] sm:leading-9"
                  />
                </div>

                <div className="flex min-h-16 items-center justify-between gap-3 border-t border-border/80 px-5 py-3 sm:px-7">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (textareaRef.current) {
                        textareaRef.current.value = SAMPLE_TEXT;
                      }
                      handleInputChange(SAMPLE_TEXT);
                    }}
                    className="rounded-full text-primary hover:bg-secondary hover:text-primary"
                  >
                    <Sparkles className="size-4" />
                    Örnek dene
                  </Button>
                  <span className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
                    {input.length} / {MAX_LENGTH}
                  </span>
                </div>
              </div>

              <div className="flex min-w-0 flex-col bg-panel">
                <div className="flex min-h-20 flex-col justify-center gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary">
                      <MapPin className="size-4" />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold">Yöresel çeviri</h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">Bir ağız seçin</p>
                    </div>
                  </div>
                  <Select value={dialect} onValueChange={handleDialectChange}>
                    <SelectTrigger
                      aria-label="İl veya ağız seçin"
                      className="h-11 w-full rounded-xl border-border bg-card px-4 font-semibold shadow-none sm:w-44"
                    >
                      <SelectValue placeholder="Ağız seçin" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {dialectOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id} className="rounded-lg py-2.5">
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex-1 px-5 pb-4 sm:px-7">
                  <output
                    aria-label="Çevrilmiş metin"
                    aria-live="polite"
                    data-testid="translated-output"
                    className="block min-h-56 whitespace-pre-wrap text-xl leading-8 text-foreground sm:min-h-64 sm:text-[1.35rem] sm:leading-9"
                  >
                    {translation.text ? (
                      <>
                        <span>{translation.text}</span>
                        <span className="mt-6 flex max-w-md items-start gap-2.5 rounded-2xl bg-accent p-4 text-sm leading-6 text-accent-foreground">
                          <MapPin className="mt-1 size-4 shrink-0 text-primary" />
                          <span>{translation.note}</span>
                        </span>
                      </>
                    ) : (
                      <span className="text-muted-foreground/65">Çeviri burada görünecek</span>
                    )}
                  </output>
                </div>

                <div className="border-t border-border/80 px-5 py-4 sm:px-7">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button
                      type="button"
                      onClick={handleSpeak}
                      disabled={!translation.text}
                      className="h-10 rounded-xl px-4"
                    >
                      {isSpeaking ? <Square className="size-3.5 fill-current" /> : <Volume2 />}
                      {isSpeaking ? "Durdur" : "Seslendir"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCopy}
                      disabled={!translation.text}
                      className="h-10 rounded-xl bg-card px-4"
                    >
                      {copied ? <Check className="text-primary" /> : <Copy />}
                      {copied ? "Kopyalandı" : "Kopyala"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={handleClear}
                      disabled={!input}
                      className="h-10 rounded-xl px-4 text-muted-foreground"
                    >
                      <RotateCcw />
                      Temizle
                    </Button>
                  </div>
                  <div className="min-h-5 pt-2 text-right text-xs" aria-live="polite">
                    {copyFailed && (
                      <span className="text-destructive">
                        Kopyalanamadı. Metni seçerek kopyalayabilirsiniz.
                      </span>
                    )}
                    {speechError && <span className="text-destructive">{speechError}</span>}
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden border-t border-border bg-card px-7 py-3 lg:block">
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span>İstanbul Türkçesi</span>
                <ArrowRight className="size-3.5 text-primary" />
                <span className="font-medium text-foreground">{selectedDialect?.name} ağzı</span>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-5 flex max-w-3xl items-start justify-center gap-2 px-2 text-center text-xs leading-5 text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            <p>
              Bu demo, gerçek bir ağız çevirisi değildir. Seçtiğiniz yöre için hazırlanan örnek
              kelime kurallarını uygular.
            </p>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:px-8 sm:text-left">
          <span>Türkçe’nin çeşitliliğine küçük bir saygı duruşu.</span>
          <span>Kastamonu · Siirt · Karadeniz · Ege</span>
        </div>
      </footer>
    </div>
  );
}

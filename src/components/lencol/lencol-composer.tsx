"use client";

import * as React from "react";
import Image from "next/image";
import { toBlob, toPng } from "html-to-image";
import {
  ArrowLeft,
  Camera,
  Check,
  Download,
  ImageOff,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Garante cantos arredondados (iguais ao card, rounded-2xl) na imagem gerada.
const PRINT_STYLE = { borderRadius: "1rem", overflow: "hidden" } as const;

export type Peca = {
  id: string;
  code: string;
  color: string;
  imageUrl: string | null;
};

function Foto({ item, sizes }: { item: Peca; sizes: string }) {
  return item.imageUrl ? (
    <Image
      src={item.imageUrl}
      alt={`${item.code} — ${item.color}`}
      fill
      crossOrigin="anonymous"
      sizes={sizes}
      className="object-cover"
    />
  ) : (
    <div className="grid h-full place-items-center bg-muted text-muted-foreground">
      <ImageOff className="size-8" />
    </div>
  );
}

function Grade({
  itens,
  onPick,
}: {
  itens: Peca[];
  onPick: (p: Peca) => void;
}) {
  if (itens.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-12 text-center text-muted-foreground">
        Nenhum item disponível.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {itens.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onPick(item)}
          className="group cursor-pointer overflow-hidden rounded-2xl border bg-card text-left transition-shadow hover:border-primary/60 hover:shadow-md"
        >
          <div className="relative aspect-square">
            <Foto item={item} sizes="(max-width: 640px) 50vw, 240px" />
          </div>
          <div className="p-3">
            <p className="font-bold leading-tight">{item.code}</p>
            <p className="text-sm text-muted-foreground">{item.color}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

export function LencolComposer({
  tecidos,
  apliques,
}: {
  tecidos: Peca[];
  apliques: Peca[];
}) {
  const [tecido, setTecido] = React.useState<Peca | null>(null);
  const [aplique, setAplique] = React.useState<Peca | null>(null);

  const cardRef = React.useRef<HTMLDivElement>(null);

  async function copiarPrint() {
    const el = cardRef.current;
    if (!el) return;
    try {
      const blob = await toBlob(el, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#ffffff",
        style: PRINT_STYLE,
      });
      if (!blob) throw new Error("blob vazio");
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      toast.success("Print copiado para a área de transferência!");
    } catch {
      toast.error("Não foi possível copiar. Tente baixar o PNG.");
    }
  }

  async function baixarPrint() {
    const el = cardRef.current;
    if (!el || !tecido || !aplique) return;
    try {
      const dataUrl = await toPng(el, {
        pixelRatio: 2,
        cacheBust: true,
        style: PRINT_STYLE,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `lencol-${tecido.code}-${aplique.code}.png`;
      a.click();
    } catch {
      toast.error("Não foi possível gerar o PNG.");
    }
  }

  const etapa = !tecido ? 1 : !aplique ? 2 : 3;

  return (
    <div className="space-y-6">
      {/* Indicador de etapas */}
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {["Tecido", "Aplique", "Composição"].map((label, i) => {
          const n = i + 1;
          return (
            <li
              key={label}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium",
                etapa === n
                  ? "border-foreground bg-foreground text-background"
                  : etapa > n
                    ? "border-primary/40 bg-primary/10"
                    : "text-muted-foreground",
              )}
            >
              {etapa > n ? <Check className="size-3.5" /> : <span>{n}</span>}
              {label}
            </li>
          );
        })}
      </ol>

      {etapa === 1 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Escolha o tecido</h2>
          <Grade itens={tecidos} onPick={setTecido} />
        </section>
      )}

      {etapa === 2 && tecido && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setTecido(null)}>
              <ArrowLeft className="size-4" /> Trocar tecido
            </Button>
            <span className="text-sm text-muted-foreground">
              Tecido: <strong className="text-foreground">{tecido.code}</strong>{" "}
              — {tecido.color}
            </span>
          </div>
          <h2 className="text-lg font-semibold">Escolha o aplique</h2>
          <Grade itens={apliques} onPick={setAplique} />
        </section>
      )}

      {etapa === 3 && tecido && aplique && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAplique(null)}
            >
              <ArrowLeft className="size-4" /> Trocar aplique
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTecido(null);
                setAplique(null);
              }}
            >
              <RotateCcw className="size-4" /> Recomeçar
            </Button>
            <Button size="sm" onClick={copiarPrint}>
              <Camera className="size-4" /> Copiar print
            </Button>
            <Button variant="outline" size="sm" onClick={baixarPrint}>
              <Download className="size-4" /> Baixar PNG
            </Button>
          </div>

          <div className="mx-auto max-w-4xl">
            <div
              ref={cardRef}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <div className="grid grid-cols-2">
                <div className="relative aspect-square">
                  <Foto item={tecido} sizes="(max-width: 896px) 50vw, 448px" />
                </div>
                <div className="relative aspect-square">
                  <Foto item={aplique} sizes="(max-width: 896px) 50vw, 448px" />
                </div>
              </div>
              <div className="grid grid-cols-2 border-t bg-card text-center text-sm">
                <div className="p-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Tecido
                  </p>
                  <p className="font-bold">{tecido.code}</p>
                  <p className="text-muted-foreground">{tecido.color}</p>
                </div>
                <div className="border-l p-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Aplique
                  </p>
                  <p className="font-bold">{aplique.code}</p>
                  <p className="text-muted-foreground">{aplique.color}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

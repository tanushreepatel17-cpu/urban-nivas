"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, QrCode } from "lucide-react";

export function QrCodeCard({
  path,
  title,
  subtitle,
}: {
  path: string;
  title: string;
  subtitle: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://urbannivas.in";
    const fullUrl = `${origin}${path}`;

    QRCode.toDataURL(fullUrl, {
      width: 220,
      margin: 2,
      color: {
        dark: "#1e1b18",
        light: "#faf7f2",
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [path]);

  return (
    <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--brass)]">
        <QrCode className="h-4 w-4 text-[var(--terracotta)]" />
        Printable Board QR
      </div>
      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
        Use on physical To-Let, For-Sale, or studio boards for instant mobile scan.
      </p>

      <div className="mt-4 flex flex-col items-center rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4 text-center">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt={`QR code for ${title}`}
            className="h-36 w-36 rounded-xl border border-[var(--border-warm)] bg-white p-1.5"
          />
        ) : (
          <div className="flex h-36 w-36 items-center justify-center text-xs text-[var(--muted-foreground)]">
            Generating QR...
          </div>
        )}
        <div className="mt-2.5 text-xs font-bold text-[var(--espresso)] line-clamp-1">
          {title}
        </div>
        <div className="text-[11px] text-[var(--muted-foreground)]">{subtitle}</div>
      </div>

      {dataUrl && (
        <a
          href={dataUrl}
          download={`urban-nivas-qr-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30)}.png`}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-warm)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta)]"
        >
          <Download className="h-3.5 w-3.5" />
          Download QR PNG
        </a>
      )}
    </div>
  );
}

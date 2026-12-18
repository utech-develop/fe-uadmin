"use client";

import { CameraIcon, CameraOffIcon, CheckIcon, TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import type { Attendance } from "@/shared/api/contract";
import { useApiErrorMessage } from "@/shared/hooks/use-api-error-message";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Panel, PanelBody, PanelHeader } from "@/shared/ui/panel";
import { cn } from "@/shared/utils/cn";

const SCAN_EVERY_MS = 200;
/** The same ticket stays in front of the camera for a while; do not send it again and again. */
const REPEAT_AFTER_MS = 5_000;

/** Reads the camera picture a few times a second and reports each ticket code once. */
function CameraView({ onCode, onFail }: { onCode: (code: string) => void; onFail: () => void }) {
  const t = useTranslations("events");
  const video = useRef<HTMLVideoElement>(null);
  const seen = useRef({ code: "", at: 0 });
  const report = useEffectEvent((code: string) => {
    const now = Date.now();
    if (code === seen.current.code && now - seen.current.at < REPEAT_AFTER_MS) return;
    seen.current = { code, at: now };
    onCode(code);
  });
  const fail = useEffectEvent(onFail);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    let stopped = false;

    async function start() {
      try {
        const [media, { default: readQr }] = await Promise.all([
          navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }),
          import("jsqr"),
        ]);
        stream = media;
        const element = video.current;
        if (stopped || !element) return media.getTracks().forEach((track) => track.stop());
        element.srcObject = media;
        await element.play();
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", { willReadFrequently: true });
        timer = setInterval(() => {
          if (!context || !element.videoWidth) return;
          // 640px is enough for a ticket held in front of the phone and keeps old phones responsive.
          const scale = Math.min(1, 640 / element.videoWidth);
          canvas.width = element.videoWidth * scale;
          canvas.height = element.videoHeight * scale;
          context.drawImage(element, 0, 0, canvas.width, canvas.height);
          const image = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = readQr(image.data, image.width, image.height)?.data.trim();
          if (code) report(code);
        }, SCAN_EVERY_MS);
      } catch {
        if (!stopped) fail();
      }
    }
    void start();
    return () => {
      stopped = true;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <video
      ref={video}
      muted
      playsInline
      aria-label={t("cameraView")}
      className="aspect-4/3 w-full rounded-md bg-foreground object-cover"
    />
  );
}

type Result = { tone: "ok" | "error"; text: string };

/** Checks people in by ticket: camera, a USB scanner (types the code and Enter) or typing the code. */
export function TicketScanner({ onScan }: { onScan: (ticketCode: string) => Promise<Attendance> }) {
  const t = useTranslations("events");
  const errorMessage = useApiErrorMessage();
  const [cameraOn, setCameraOn] = useState(false);
  const [code, setCode] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function scan(value: string) {
    const ticket = value.trim();
    if (!ticket || isSending) return;
    setIsSending(true);
    try {
      const row = await onScan(ticket);
      setResult({ tone: "ok", text: t("scanOk", { name: row.participantName ?? ticket }) });
      setCode("");
      navigator.vibrate?.(80);
    } catch (error) {
      const isUnknown = typeof error === "object" && error !== null && "status" in error && error.status === 404;
      setResult({ tone: "error", text: isUnknown ? t("scanUnknown", { code: ticket }) : errorMessage(error) });
      navigator.vibrate?.([80, 60, 80]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Panel>
      <PanelHeader title={t("scanTitle")} description={t("scanHint")} />
      <PanelBody className="flex flex-col gap-3">
        {cameraOn ? (
          <CameraView
            onCode={(value) => void scan(value)}
            onFail={() => {
              setCameraOn(false);
              setResult({ tone: "error", text: t("cameraFailed") });
            }}
          />
        ) : null}
        <Button variant="outline" onClick={() => setCameraOn(!cameraOn)} aria-pressed={cameraOn}>
          {cameraOn ? <CameraOffIcon aria-hidden="true" /> : <CameraIcon aria-hidden="true" />}
          {cameraOn ? t("cameraOff") : t("cameraOn")}
        </Button>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void scan(code);
          }}
        >
          <Input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            aria-label={t("ticketCode")}
            placeholder={t("ticketCodePlaceholder")}
            autoComplete="off"
            maxLength={100}
          />
          <Button type="submit" disabled={!code.trim() || isSending}>
            {t("checkInAction")}
          </Button>
        </form>
        <p
          role="status"
          className={cn(
            "flex items-center gap-2 rounded-md px-3 py-2 font-medium empty:hidden [&_svg]:size-4 [&_svg]:shrink-0",
            result?.tone === "ok" ? "bg-accent text-accent-foreground" : "bg-destructive-soft text-destructive",
          )}
        >
          {result ? (
            <>
              {result.tone === "ok" ? <CheckIcon aria-hidden="true" /> : <TriangleAlertIcon aria-hidden="true" />}
              {result.text}
            </>
          ) : null}
        </p>
      </PanelBody>
    </Panel>
  );
}

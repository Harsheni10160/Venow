import type { ReactNode } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";

type NoticeTone = "error" | "success" | "warning" | "info";

interface AuthNoticeProps {
  tone: NoticeTone;
  title?: string;
  children: ReactNode;
}

const TONE_STYLES: Record<
  NoticeTone,
  { wrap: string; iconClass: string; Icon: typeof AlertCircle }
> = {
  error: {
    wrap: "border-red-500/30 bg-red-500/10 text-red-200",
    iconClass: "text-red-400",
    Icon: AlertCircle,
  },
  success: {
    wrap: "border-emerald-500/30 bg-emerald-500/10 text-emerald-100",
    iconClass: "text-[#10B981]",
    Icon: CheckCircle2,
  },
  warning: {
    wrap: "border-amber-500/30 bg-amber-500/10 text-amber-100",
    iconClass: "text-amber-400",
    Icon: AlertTriangle,
  },
  info: {
    wrap: "border-white/15 bg-white/[0.04] text-[#E4E4E7]",
    iconClass: "text-[#A1A1AA]",
    Icon: Info,
  },
};

export function AuthNotice({ tone, title, children }: AuthNoticeProps) {
  const { wrap, iconClass, Icon } = TONE_STYLES[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm ${wrap}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${iconClass}`}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1 space-y-1">
          {title ? <p className="font-semibold text-[#FFFFFF]">{title}</p> : null}
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}


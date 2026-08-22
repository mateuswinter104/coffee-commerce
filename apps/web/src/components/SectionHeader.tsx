import type { ReactNode } from "react";
import { eyebrow, heading } from "@/lib/ui";

type SectionHeaderProps = {
  label: string;
  title: ReactNode;
  description?: ReactNode;
  /** Ação opcional alinhada à direita no desktop (um link "ver tudo", por exemplo). */
  action?: ReactNode;
  align?: "left" | "center";
};

export function SectionHeader({
  label,
  title,
  description,
  action,
  align = "left",
}: SectionHeaderProps) {
  const centered = align === "center";

  return (
    <div
      className={`flex flex-col gap-6 ${
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={centered ? "max-w-2xl" : "max-w-xl"}>
        <p className={eyebrow}>{label}</p>
        <h2 className={`${heading} mt-4 text-3xl leading-[1.05] sm:text-4xl lg:text-5xl`}>
          {title}
        </h2>
        {description ? (
          <p className="mt-4 text-base leading-7 text-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

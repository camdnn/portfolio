import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { iconProps } from "@/components/icon-props";
import { primaryLink } from "@/components/link-styles";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section aria-labelledby="not-found-heading" className="max-w-3xl mx-auto px-6 py-16 space-y-6">
      <h1 id="not-found-heading" className="text-4xl md:text-5xl font-bold tracking-tight">
        Page not found
      </h1>
      <p className="max-w-prose text-muted">There&apos;s no page at this address.</p>
      <Link href="/#work" className={primaryLink}>
        <ArrowLeft {...iconProps("semibold")} />
        Back to Selected Work
      </Link>
    </section>
  );
}

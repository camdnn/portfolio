import { isPending, type Text } from "@/content/content-rules";

/** Renders content text, or a visibly labeled "[Needs: …]" placeholder for a pending fact. */
export function ContentText({ value }: { value: Text }) {
  if (!isPending(value)) return value;
  return (
    <mark className="rounded px-1 bg-chip text-fg font-medium">
      [Needs: {value.needs}]{value.draft && <> Draft: {value.draft}</>}
    </mark>
  );
}

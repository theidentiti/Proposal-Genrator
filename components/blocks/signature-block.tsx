import { EditableText } from "./editable-text";
import type { BlockRendererProps } from "./types";

// Placeholder render only -- the actual signature capture UI (canvas pad,
// typed-name alternative, submission flow) is built in Prompt 9. This
// just marks the block's position and lets the consent copy be edited
// inline, since Prompt 9's audit trail stores a snapshot of exactly this
// text at signing time.
export function SignatureBlock({ block, editable, onChange }: BlockRendererProps<"signature">) {
  const { settings } = block;

  return (
    <div id="sign" className="mx-auto max-w-2xl scroll-mt-20 px-4 py-10 sm:px-8">
      <div className="rounded-md border border-dashed p-6 text-center">
        <EditableText
          as="p"
          editable={editable}
          value={settings.consentText}
          className="text-sm text-muted-foreground"
          onChange={(consentText) => onChange?.({ consentText })}
        />
        <div className="mx-auto mt-4 h-24 w-full max-w-sm rounded-md border bg-muted/40" />
        <p className="mt-2 text-xs text-muted-foreground">
          Signature capture arrives in a later build session.
        </p>
      </div>
    </div>
  );
}

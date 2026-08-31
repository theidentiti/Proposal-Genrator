"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Link as LinkIcon, LayoutTemplate, Loader2, Rocket } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EditorCanvas } from "./editor-canvas";
import { BlockSettingsPanel } from "./block-settings-panel";
import { ProposalSettingsDrawer, type ProposalSettingsValue } from "./proposal-settings-drawer";
import { ViewActivityDrawer } from "./view-activity-drawer";
import { BlockRenderer } from "@/components/blocks/block-renderer";
import { saveProposalAction, publishProposalAction, createTemplateFromProposalAction } from "../actions";
import { computeProposalTotalMinor } from "@/lib/blocks/pricing";
import type { Block } from "@/lib/blocks/block";
import type { ProposalViewRow } from "../queries";

const SAVE_DEBOUNCE_MS = 1500;

type SaveStatus = "idle" | "pending" | "saving" | "saved" | "conflict" | "error";

interface ProposalEditorProps {
  proposalId: string;
  initialTitle: string;
  initialBlocks: Block[];
  initialSettings: ProposalSettingsValue;
  initialUpdatedAt: string;
  slug: string;
  initialPublishedAt: string | null;
  siteUrl: string;
  initialViews: ProposalViewRow[];
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  switch (status) {
    case "saving":
      return (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" /> Saving…
        </span>
      );
    case "saved":
      return <span className="text-xs text-muted-foreground">Saved</span>;
    case "pending":
      return <span className="text-xs text-muted-foreground">Unsaved changes</span>;
    case "conflict":
      return <span className="text-xs font-medium text-destructive">Update conflict</span>;
    case "error":
      return <span className="text-xs font-medium text-destructive">Save failed</span>;
    default:
      return null;
  }
}

export function ProposalEditor({
  proposalId,
  initialTitle,
  initialBlocks,
  initialSettings,
  initialUpdatedAt,
  slug,
  initialPublishedAt,
  siteUrl,
  initialViews,
}: ProposalEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [settings, setSettings] = useState<ProposalSettingsValue>(initialSettings);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [publishedAt, setPublishedAt] = useState(initialPublishedAt);
  const [isPublishing, startPublishTransition] = useTransition();
  const [isSavingTemplate, startTemplateTransition] = useTransition();

  const updatedAtRef = useRef(initialUpdatedAt);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Guards a stale in-flight save's response from clobbering state set by
  // a newer save that started after it.
  const saveSeqRef = useRef(0);

  const scheduleSave = useCallback(
    (next: { title: string; blocks: Block[]; settings: ProposalSettingsValue }) => {
      setSaveStatus("pending");
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        const seq = ++saveSeqRef.current;
        setSaveStatus("saving");

        const result = await saveProposalAction(
          proposalId,
          {
            title: next.title,
            content: next.blocks,
            client_name: next.settings.clientName || null,
            client_email: next.settings.clientEmail || null,
            currency: next.settings.currency,
            expires_at: next.settings.expiresAt
              ? new Date(next.settings.expiresAt).toISOString()
              : null,
            brand_color: next.settings.brandColor || null,
            logo_url: next.settings.logoUrl || null,
            payment_required: next.settings.paymentRequired,
            total_amount_minor: computeProposalTotalMinor(next.blocks),
          },
          updatedAtRef.current,
        );

        if (seq !== saveSeqRef.current) return; // superseded by a newer save

        if (result.status === "saved" && result.updatedAt) {
          updatedAtRef.current = result.updatedAt;
          setSaveStatus("saved");
        } else if (result.status === "conflict") {
          setSaveStatus("conflict");
        } else {
          setSaveStatus("error");
          toast.error(result.message ?? "Couldn't save your changes.");
        }
      }, SAVE_DEBOUNCE_MS);
    },
    [proposalId],
  );

  function updateTitle(value: string) {
    setTitle(value);
    scheduleSave({ title: value, blocks, settings });
  }

  function updateBlocks(next: Block[]) {
    setBlocks(next);
    scheduleSave({ title, blocks: next, settings });
  }

  function updateSettings(next: ProposalSettingsValue) {
    setSettings(next);
    scheduleSave({ title, blocks, settings: next });
  }

  function updateSelectedBlockSettings(nextSettings: Block["settings"]) {
    if (!selectedBlockId) return;
    updateBlocks(
      blocks.map((b) => (b.id === selectedBlockId ? ({ ...b, settings: nextSettings } as Block) : b)),
    );
  }

  function handlePublish() {
    startPublishTransition(async () => {
      const result = await publishProposalAction(proposalId);
      if (result.status === "published") {
        setPublishedAt(new Date().toISOString());
        toast.success("Published. The link is live.");
      } else {
        toast.error(result.message ?? "Couldn't publish this proposal.");
      }
    });
  }

  async function copyLink() {
    await navigator.clipboard.writeText(`${siteUrl}/p/${slug}`);
    toast.success("Link copied");
  }

  function handleSaveAsTemplate() {
    startTemplateTransition(async () => {
      try {
        await createTemplateFromProposalAction(proposalId);
        toast.success("Saved as a template");
      } catch {
        toast.error("Couldn't save this as a template.");
      }
    });
  }

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? null;
  const totalAmountMinor = computeProposalTotalMinor(blocks);

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-6 py-3">
        <Input
          value={title}
          onChange={(e) => updateTitle(e.target.value)}
          className="h-8 w-64 border-none px-0 text-base font-semibold shadow-none focus-visible:ring-0"
          aria-label="Proposal title (internal, not shown to the client)"
        />
        <div className="flex items-center gap-3">
          <SaveIndicator status={saveStatus} />
          {saveStatus === "conflict" && (
            <Button type="button" size="sm" variant="destructive" onClick={() => location.reload()}>
              Reload latest version
            </Button>
          )}
          <Button type="button" variant="outline" size="sm" onClick={() => setPreviewMode((v) => !v)}>
            {previewMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {previewMode ? "Exit preview" : "Preview"}
          </Button>
          <ProposalSettingsDrawer value={settings} onChange={updateSettings} />
          <ViewActivityDrawer views={initialViews} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSaveAsTemplate}
            disabled={isSavingTemplate}
          >
            <LayoutTemplate className="h-3.5 w-3.5" />
            {isSavingTemplate ? "Saving…" : "Save as template"}
          </Button>
          {publishedAt && (
            <Button type="button" variant="outline" size="sm" onClick={copyLink}>
              <LinkIcon className="h-3.5 w-3.5" /> Copy link
            </Button>
          )}
          <Button type="button" size="sm" onClick={handlePublish} disabled={isPublishing}>
            <Rocket className="h-3.5 w-3.5" />
            {isPublishing ? "Publishing…" : publishedAt ? "Republish" : "Publish"}
          </Button>
        </div>
      </header>

      {previewMode ? (
        <div className="flex-1 overflow-y-auto bg-muted/20">
          <div className="mx-auto max-w-3xl bg-background py-6 shadow-sm">
            {blocks.map((block) => (
              <BlockRenderer
                key={block.id}
                block={block}
                editable={false}
                brandColor={settings.brandColor}
                currency={settings.currency}
                totalAmountMinor={totalAmountMinor}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto bg-muted/20">
            <EditorCanvas
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={setSelectedBlockId}
              onBlocksChange={updateBlocks}
              brandColor={settings.brandColor}
              currency={settings.currency}
              totalAmountMinor={totalAmountMinor}
            />
          </div>
          <aside className="w-80 shrink-0 overflow-y-auto border-l bg-background p-4">
            <h2 className="mb-4 text-sm font-semibold">Block settings</h2>
            <BlockSettingsPanel
              block={selectedBlock}
              onChange={updateSelectedBlockSettings}
              currency={settings.currency}
            />
          </aside>
        </div>
      )}
    </div>
  );
}

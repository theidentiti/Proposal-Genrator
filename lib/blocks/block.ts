import { z } from "zod";
import { coverSettingsSchema } from "./settings/cover";
import { richTextSettingsSchema } from "./settings/richtext";
import { imageSettingsSchema } from "./settings/image";
import { videoSettingsSchema } from "./settings/video";
import { quoteSettingsSchema } from "./settings/quote";
import { pricingTableSettingsSchema } from "./settings/pricing-table";
import { testimonialSettingsSchema } from "./settings/testimonial";
import { teamSettingsSchema } from "./settings/team";
import { timelineSettingsSchema } from "./settings/timeline";
import { faqSettingsSchema } from "./settings/faq";
import { dividerSettingsSchema } from "./settings/divider";
import { signatureSettingsSchema } from "./settings/signature";
import { paymentSettingsSchema } from "./settings/payment";

// Versioning strategy: PER BLOCK, not a whole-document version number.
//
// Each block carries its own `schemaVersion`, scoped to that block's
// `type`. Rationale:
//   - proposals.content is a Postgres CHECK-constrained JSON *array*
//     (supabase/migrations/20260813120200_create_core_tables.sql). A
//     whole-document `{ schemaVersion, blocks: [...] }` wrapper would be a
//     JSON object, breaking that constraint for no real benefit.
//   - Block types evolve independently. If `pricing_table`'s settings
//     shape changes next year, there's no reason to force a version bump
//     (or a migration pass) on every `cover`/`richtext`/etc. block that
//     never changed.
//   - A saved proposal can contain a mix of block versions; a future
//     reader/upgrade function inspects each block's own `type` +
//     `schemaVersion` pair independently.
//
// CURRENT_BLOCK_SCHEMA_VERSION is 1 for every type today because nothing
// has shipped yet. No upgrade/migration functions exist yet either --
// there is nothing to migrate from. The version field is the hook for
// when that becomes necessary, not a promise that upgrade logic already
// exists.
export const CURRENT_BLOCK_SCHEMA_VERSION = 1;

function block<Type extends string, Settings extends z.ZodTypeAny>(
  type: Type,
  settingsSchema: Settings,
) {
  return z.object({
    id: z.string().uuid(),
    type: z.literal(type),
    schemaVersion: z.number().int().positive().default(CURRENT_BLOCK_SCHEMA_VERSION),
    settings: settingsSchema,
  });
}

export const coverBlockSchema = block("cover", coverSettingsSchema);
export const richTextBlockSchema = block("richtext", richTextSettingsSchema);
export const imageBlockSchema = block("image", imageSettingsSchema);
export const videoBlockSchema = block("video", videoSettingsSchema);
export const quoteBlockSchema = block("quote", quoteSettingsSchema);
export const pricingTableBlockSchema = block("pricing_table", pricingTableSettingsSchema);
export const testimonialBlockSchema = block("testimonial", testimonialSettingsSchema);
export const teamBlockSchema = block("team", teamSettingsSchema);
export const timelineBlockSchema = block("timeline", timelineSettingsSchema);
export const faqBlockSchema = block("faq", faqSettingsSchema);
export const dividerBlockSchema = block("divider", dividerSettingsSchema);
export const signatureBlockSchema = block("signature", signatureSettingsSchema);
export const paymentBlockSchema = block("payment", paymentSettingsSchema);

export const blockSchema = z.discriminatedUnion("type", [
  coverBlockSchema,
  richTextBlockSchema,
  imageBlockSchema,
  videoBlockSchema,
  quoteBlockSchema,
  pricingTableBlockSchema,
  testimonialBlockSchema,
  teamBlockSchema,
  timelineBlockSchema,
  faqBlockSchema,
  dividerBlockSchema,
  signatureBlockSchema,
  paymentBlockSchema,
]);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];

// Mirrors the DB constraint: content is an array of blocks, nothing more.
export const proposalContentSchema = z.array(blockSchema);
export type ProposalContent = z.infer<typeof proposalContentSchema>;

// Convenience: extract a single block's type from its `type` literal,
// e.g. `BlockOfType<"pricing_table">`.
export type BlockOfType<T extends BlockType> = Extract<Block, { type: T }>;

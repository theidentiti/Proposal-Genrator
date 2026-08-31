import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { proposalContentSchema } from "@/lib/blocks/block";
import { computeProposalTotalMinor } from "@/lib/blocks/pricing";
import { formatMoney } from "@/lib/format";
import { UseTemplateButton } from "./use-template-button";
import { DeleteTemplateButton } from "./delete-template-button";
import type { TemplateRow } from "../queries";

export function TemplateCard({ template, deletable = false }: { template: TemplateRow; deletable?: boolean }) {
  const parsed = proposalContentSchema.safeParse(template.content);
  const blocks = parsed.success ? parsed.data : [];
  const startingPrice = computeProposalTotalMinor(blocks);
  const sectionCount = blocks.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          {template.name}
          {template.is_system && <Badge variant="secondary">Starter</Badge>}
        </CardTitle>
        {template.description && <CardDescription>{template.description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-1 text-sm text-muted-foreground">
        <p>
          {sectionCount} section{sectionCount === 1 ? "" : "s"}
        </p>
        {startingPrice > 0 && <p>Example total: {formatMoney(startingPrice, "USD")}</p>}
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-2">
        <UseTemplateButton templateId={template.id} />
        {deletable && <DeleteTemplateButton templateId={template.id} />}
      </CardFooter>
    </Card>
  );
}

import { Section } from "@/components/marketing/section";
import { DisplayHeading, Eyebrow } from "@/components/marketing/typography";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Category descriptions, not competitor brand names -- reads more
// confident, ages better, avoids a trademark headache.
const COLUMNS = ["Capability", "A PDF or Google Doc", "A doc tool plus a signing tool", "Proposal Generator"];

const ROWS: [string, string, string, string][] = [
  ["Reads well on a phone", "Pinch and zoom", "Depends on the export", "Built for the phone first"],
  ["Client can sign it", "Print, sign, scan", "Second tool, second link", "On the page, with a finger"],
  ["Client can pay it", "Separate invoice", "Separate invoice", "Same page, deposit or full"],
  ["You know when it was opened", "No", "Sometimes", "Every open, timestamped"],
  ["Optional items the client can choose", "Rewrite and resend", "Rewrite and resend", "Toggles, total updates live"],
  ["Naira payments", "Bank transfer and hope", "Usually cards only", "Paystack, natively"],
  ["Time from brief to sent", "An evening", "An evening plus setup", "Minutes"],
];

export function Comparison() {
  return (
    <Section id="comparison">
      <Eyebrow className="mb-3">Why not just</Eyebrow>
      <DisplayHeading className="max-w-2xl">
        You already have three tools doing a third of this each.
      </DisplayHeading>

      {/* Desktop: table. Mobile: stacked cards. */}
      <div className="mt-8 hidden overflow-x-auto sm:block">
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMNS.map((col, i) => (
                <TableHead key={col} className={i === 3 ? "text-primary" : undefined}>
                  {col}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map(([capability, pdf, twoTools, us]) => (
              <TableRow key={capability}>
                <TableCell className="font-medium">{capability}</TableCell>
                <TableCell className="text-muted-foreground">{pdf}</TableCell>
                <TableCell className="text-muted-foreground">{twoTools}</TableCell>
                <TableCell className="font-medium text-primary">{us}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-8 space-y-4 sm:hidden">
        {ROWS.map(([capability, pdf, twoTools, us]) => (
          <div key={capability} className="rounded-xl border border-border p-4">
            <p className="font-medium">{capability}</p>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{COLUMNS[1]}</dt>
                <dd className="text-right text-muted-foreground">{pdf}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{COLUMNS[2]}</dt>
                <dd className="text-right text-muted-foreground">{twoTools}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-primary">{COLUMNS[3]}</dt>
                <dd className="text-right font-medium text-primary">{us}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </Section>
  );
}

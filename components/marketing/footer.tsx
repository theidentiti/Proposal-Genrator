import Link from "next/link";

const COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#draft" },
      { label: "Templates", href: "#templates" },
      { label: "Pricing", href: "#pricing" },
      { label: "Sign in", href: "/sign-in" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Status", href: "#" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms of service", href: "#" },
      { label: "Privacy policy", href: "#" },
      { label: "Refund policy", href: "#" },
      { label: "Electronic signature notice", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="marketing-theme border-t border-border bg-background">
      <div className="mx-auto w-full max-w-[1120px] px-6 py-16">
        <div className="grid gap-10 sm:grid-cols-4">
          <div>
            <p className="text-lg font-semibold">Proposal Generator</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Proposals that get read, signed and paid.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Built in Lagos. Paid in Naira and dollars.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <p className="text-sm font-medium">{col.heading}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Proposal Generator. All rights reserved.</p>
          <p className="flex gap-4">
            <a href="#">Twitter</a>
            <a href="#">LinkedIn</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

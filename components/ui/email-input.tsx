import * as React from "react";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function EmailInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <div className="relative">
      <Mail className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-muted-foreground" />
      <Input type="email" className={cn("pl-9", className)} {...props} />
    </div>
  );
}

export { EmailInput };

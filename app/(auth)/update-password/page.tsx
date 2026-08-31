import { UpdatePasswordForm } from "./update-password-form";

export const metadata = { title: "Set new password | Proposal Generator" };

export default function UpdatePasswordPage() {
  return (
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Set a new password</h1>
        <p className="text-sm text-muted-foreground">
          This only works if you followed a valid reset link.
        </p>
      </div>
      <UpdatePasswordForm />
    </>
  );
}

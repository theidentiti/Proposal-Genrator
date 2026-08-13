// Split out of actions.ts: a "use server" file may only export async
// functions (Next.js build-time constraint), so the shared state type and
// its initial value live here instead.
export interface AuthActionState {
  status: "idle" | "error" | "success";
  message?: string;
}

export const authActionInitialState: AuthActionState = { status: "idle" };

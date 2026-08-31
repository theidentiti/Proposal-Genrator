// Split out of actions.ts: a "use server" file may only export async
// functions (Next.js build-time constraint), so the shared state type and
// its initial value live here instead. Mirrors app/(auth)/auth-action-state.ts.
export interface GenerateActionState {
  status: "idle" | "error";
  message?: string;
}

export const generateActionInitialState: GenerateActionState = { status: "idle" };

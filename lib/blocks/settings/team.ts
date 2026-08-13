import { z } from "zod";

export const teamMemberSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  role: z.string().optional(),
  photoUrl: z.string().url().optional(),
  bio: z.string().optional(),
});

export type TeamMember = z.infer<typeof teamMemberSchema>;

export const teamSettingsSchema = z.object({
  heading: z.string().optional(),
  members: z.array(teamMemberSchema),
});

export type TeamSettings = z.infer<typeof teamSettingsSchema>;

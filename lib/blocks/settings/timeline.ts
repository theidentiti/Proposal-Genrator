import { z } from "zod";

export const timelineMilestoneSchema = z.object({
  id: z.string().uuid(),
  label: z.string().min(1),
  description: z.string().optional(),
  // Free-form rather than a strict date -- proposal timelines are often
  // relative ("Week 1", "Kickoff") rather than calendar dates.
  date: z.string().optional(),
});

export type TimelineMilestone = z.infer<typeof timelineMilestoneSchema>;

export const timelineSettingsSchema = z.object({
  heading: z.string().optional(),
  milestones: z.array(timelineMilestoneSchema),
});

export type TimelineSettings = z.infer<typeof timelineSettingsSchema>;

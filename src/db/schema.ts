import { pgTable, text, jsonb } from "drizzle-orm/pg-core";
export const profiles = pgTable("glumi_profiles", {
  owner: text("owner").primaryKey(),
  content: jsonb("content").notNull(),
});

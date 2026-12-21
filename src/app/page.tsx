import { auth, enabled } from "@/auth";
import { getServerSession } from "next-auth";
import Home from "./home";
import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Data } from "./catalog";
export const dynamic = "force-dynamic";
export default async function Page() {
  const user = enabled ? (await getServerSession(auth))?.user : null;
  const row = user?.email
    ? (
        await getDb()
          .select()
          .from(profiles)
          .where(eq(profiles.owner, user.email))
      )[0]
    : null;
  return (
    <Home
      enabled={enabled}
      name={user?.email ? user.name || user.email : ""}
      initial={row?.content as Data | undefined}
    />
  );
}

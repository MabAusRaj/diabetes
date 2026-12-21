"use server";
import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { getServerSession } from "next-auth";
import { auth, enabled } from "@/auth";
import { execFile } from "node:child_process";
import type { Data } from "./catalog";
export async function save(content: Data) {
  const owner = enabled && (await getServerSession(auth))?.user?.email;
  if (!owner || JSON.stringify(content).length > 500000)
    throw Error("Profile unavailable");
  await getDb()
    .insert(profiles)
    .values({ owner, content })
    .onConflictDoUpdate({ target: profiles.owner, set: { content } });
}
export async function stats(
  points: number[][],
): Promise<{ avg: number; inside: number; count: number } | null> {
  if (!Array.isArray(points) || points.length > 1500) return null;
  return new Promise((resolve) => {
    const proc = execFile(
      "python3",
      ["glucose.py"],
      { timeout: 4000 },
      (e, out) => {
        try {
          resolve(e ? null : JSON.parse(out));
        } catch {
          resolve(null);
        }
      },
    );
    proc.stdin?.on("error", () => {});
    proc.stdin?.end(JSON.stringify(points));
  });
}

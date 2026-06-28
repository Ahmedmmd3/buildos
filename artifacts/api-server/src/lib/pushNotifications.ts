import { db, users } from "@workspace/db";
import { inArray } from "drizzle-orm";

export interface PushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export async function sendPushNotifications(messages: PushMessage[]): Promise<void> {
  if (messages.length === 0) return;

  const chunks: PushMessage[][] = [];
  for (let i = 0; i < messages.length; i += 100) {
    chunks.push(messages.slice(i, i + 100));
  }

  for (const chunk of chunks) {
    try {
      await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Accept-Encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(chunk),
      });
    } catch {
      // Fire-and-forget — don't let push failures break API responses
    }
  }
}

export async function getTokensForRoles(roles: string[]): Promise<string[]> {
  const rows = await db
    .select({ pushToken: users.pushToken })
    .from(users)
    .where(inArray(users.role, roles));
  return rows.map((r) => r.pushToken).filter((t): t is string => !!t);
}

export async function getTokensForNames(names: string[]): Promise<string[]> {
  if (names.length === 0) return [];
  const rows = await db
    .select({ pushToken: users.pushToken })
    .from(users)
    .where(inArray(users.name, names));
  return rows.map((r) => r.pushToken).filter((t): t is string => !!t);
}

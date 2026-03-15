import { db, notificationsTable } from "@workspace/db";

export async function createNotification(userId: number, message: string) {
  await db.insert(notificationsTable).values({ userId, message });
}

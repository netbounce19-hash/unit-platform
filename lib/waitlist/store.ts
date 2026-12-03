import { createHash, randomUUID } from "node:crypto";
import { mkdir, open, link, unlink } from "node:fs/promises";
import path from "node:path";

/** Atomic publication prevents duplicates and partially written entries across concurrent requests. */
export async function saveWaitlistEntry(telegram: string): Promise<void> {
  const directory = process.env.UNIT_WAITLIST_DIR;
  if (!directory || !path.isAbsolute(directory))
    throw new Error("WAITLIST_STORAGE_UNAVAILABLE");
  const resolved = path.resolve(directory);
  const publicDirectory = path.resolve(process.cwd(), "public");
  if (
    resolved === publicDirectory ||
    resolved.startsWith(publicDirectory + path.sep)
  )
    throw new Error("WAITLIST_STORAGE_UNAVAILABLE");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const filename =
    createHash("sha256").update(telegram).digest("hex") + ".json";
  const temporary = path.join(directory, `.${randomUUID()}.tmp`);
  try {
    const file = await open(temporary, "wx", 0o600);
    try {
      await file.writeFile(
        JSON.stringify({ telegram, created_at: new Date().toISOString() }) +
          "\n",
      );
      await file.sync();
    } finally {
      await file.close();
    }
    try {
      await link(temporary, path.join(directory, filename));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
    // Persist the directory entry on local Linux filesystems used by the Beget volume.
    if (process.platform === "linux") {
      const folder = await open(directory, "r");
      try {
        await folder.sync();
      } finally {
        await folder.close();
      }
    }
  } finally {
    await unlink(temporary).catch(() => {});
  }
}

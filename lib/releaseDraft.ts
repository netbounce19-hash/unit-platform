export async function releaseDraft<T>(
  owner: string,
  action: "read" | "save" | "delete",
  value?: T,
): Promise<T | undefined> {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("unit-release-drafts", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const transaction = database.transaction("drafts", action === "read" ? "readonly" : "readwrite");
      const store = transaction.objectStore("drafts");
      const request = action === "read" ? store.get(owner)
        : action === "delete" ? store.delete(owner) : store.put(value, owner);
      transaction.oncomplete = () => resolve(action === "read" ? request.result : undefined);
      transaction.onabort = transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

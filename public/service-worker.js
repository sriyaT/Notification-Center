const DB_NAME = "NotificationDB";
const STORE_NAME = "notifications";
const DB_VERSION = 1;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "id",
        });
      }
    };

    request.onsuccess = () => {
      const db = request.result;

      db.onversionchange = () => {
        db.close();
      };

      resolve(db);
    };

    request.onerror = () => {
      reject(request.error);
    };

    request.onblocked = () => {
      console.warn("Database upgrade is blocked");
    };
  });
}

async function saveNotification(notification) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    let transaction;

    try {
      transaction = db.transaction(STORE_NAME, "readwrite");

      const store = transaction.objectStore(STORE_NAME);

      store.add(notification);

      transaction.oncomplete = () => {
        db.close();
        resolve();
      };

      transaction.onabort = () => {
        db.close();
        reject(transaction.error || new Error("Transaction aborted"));
      };

      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };
    } catch (error) {
      db.close();
      reject(error);
    }
  });
}

self.addEventListener("install", () => {
  console.log("Service Worker installed");
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  event.waitUntil(handlePush(event));
});

async function handlePush(event) {
  try {
    let data = {};

    if (event.data) {
      try {
        data = event.data.json();
      } catch (error) {
        throw new Error("Invalid push payload: expected JSON");
      }
    }

    const notification = {
      id: crypto.randomUUID(),
      title:
        typeof data.title === "string" && data.title.trim()
          ? data.title
          : "New Notification",
      message:
        typeof data.message === "string"
          ? data.message
          : "You received a notification",
      timestamp: Date.now(),
      isRead: false,
    };

    await saveNotification(notification);

    const clients = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });

    for (const client of clients) {
      client.postMessage({
        type: "NEW_NOTIFICATION",
        notification,
      });
    }
  } catch (error) {
    console.error("Notification processing failed:", error);
    throw error;
  }
}

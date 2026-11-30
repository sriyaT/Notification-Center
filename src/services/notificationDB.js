const DB_NAME = "NotificationDB";
const STORE_NAME = "notifications";
const DB_VERSION = 1;

// 1. Open database
export function openDatabase() {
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

// 2. Get all notifications
export async function getNotifications() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    let result = [];

    try {
      const transaction = db.transaction(STORE_NAME, "readonly");

      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        result = request.result;
      };

      request.onerror = () => {
        db.close();
        reject(request.error);
      };

      transaction.oncomplete = () => {
        db.close();
        resolve(result);
      };

      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };

      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    } catch (error) {
      db.close();
      reject(error);
    }
  });
}

// 3. Mark notification as read
export async function markAsRead(id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    let updated = false;

    try {
      const transaction = db.transaction(STORE_NAME, "readwrite");

      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const notification = request.result;

        if (!notification) {
          return;
        }

        notification.isRead = true;

        store.put(notification);
        updated = true;
      };

      request.onerror = () => {
        db.close();
        reject(request.error);
      };

      transaction.oncomplete = () => {
        db.close();
        resolve(updated);
      };

      transaction.onerror = () => {
        db.close();
        reject(transaction.error);
      };

      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    } catch (error) {
      db.close();
      reject(error);
    }
  });
}

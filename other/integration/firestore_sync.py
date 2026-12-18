import json
import os
import sqlite3
import sys
import time
import requests
from google.auth.transport.requests import Request
from google.oauth2 import service_account

DB_PATH = os.environ.get("TASKFLOW_DB_PATH", "database/taskflow.db")
SCOPES = ["https://www.googleapis.com/auth/datastore"]


def get_auth():
    raw = os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    if not raw:
        raise RuntimeError("FIREBASE_SERVICE_ACCOUNT_JSON is not set")
    info = json.loads(raw)
    creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
    creds.refresh(Request())
    project_id = info["project_id"]
    base_url = f"https://firestore.googleapis.com/v1/projects/{project_id}/databases/(default)/documents"
    headers = {"Authorization": f"Bearer {creds.token}", "Content-Type": "application/json"}
    return base_url, headers


def with_retry(fn, retries=3):
    delay = 0.3
    for attempt in range(retries):
        try:
            return fn()
        except Exception as exc:
            if attempt == retries - 1:
                raise exc
            time.sleep(delay)
            delay *= 2


def doc_to_task(doc):
    fields = doc.get("fields", {})
    return (
        int(fields["id"]["integerValue"]),
        str(fields["title"]["stringValue"]),
        int(fields["priority"]["integerValue"]),
        int(fields["deadline"]["integerValue"]),
        1 if fields["completed"]["booleanValue"] else 0,
    )


def task_to_doc(t):
    return {
        "fields": {
            "id": {"integerValue": str(t[0])},
            "title": {"stringValue": str(t[1])},
            "priority": {"integerValue": str(t[2])},
            "deadline": {"integerValue": str(t[3])},
            "completed": {"booleanValue": bool(t[4])},
        }
    }


def fetch_all_cloud(base_url, headers):
    docs = []
    page_token = None
    while True:
        params = {"pageSize": 200}
        if page_token:
            params["pageToken"] = page_token
        r = requests.get(f"{base_url}/tasks", headers=headers, params=params, timeout=10)
        if r.status_code == 404:
            return []
        r.raise_for_status()
        data = r.json()
        docs.extend(data.get("documents", []))
        page_token = data.get("nextPageToken")
        if not page_token:
            break
    return [doc_to_task(d) for d in docs]


def restore():
    base_url, headers = get_auth()
    tasks = with_retry(lambda: fetch_all_cloud(base_url, headers))
    os.makedirs(os.path.dirname(DB_PATH) or ".", exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    try:
        with conn:
            conn.execute(
                "CREATE TABLE IF NOT EXISTS tasks ("
                "id INTEGER PRIMARY KEY, title TEXT, priority INTEGER, deadline INTEGER, completed INTEGER)"
            )
            conn.execute("DELETE FROM tasks")
            conn.executemany(
                "INSERT INTO tasks (id, title, priority, deadline, completed) VALUES (?, ?, ?, ?, ?)",
                tasks,
            )
    finally:
        conn.close()
    print(f"Restored {len(tasks)} tasks from Firestore.")


def upsert(task_id):
    conn = sqlite3.connect(DB_PATH)
    try:
        row = conn.execute(
            "SELECT id, title, priority, deadline, completed FROM tasks WHERE id = ?",
            (int(task_id),),
        ).fetchone()
    finally:
        conn.close()
    if not row:
        return
    base_url, headers = get_auth()
    payload = task_to_doc(row)
    with_retry(
        lambda: requests.patch(f"{base_url}/tasks/{row[0]}", headers=headers, json=payload, timeout=10).raise_for_status()
    )


def delete_doc(task_id):
    base_url, headers = get_auth()
    with_retry(
        lambda: requests.delete(f"{base_url}/tasks/{int(task_id)}", headers=headers, timeout=10).raise_for_status()
    )


def migrate(local_db):
    base_url, headers = get_auth()
    cloud_tasks = {t[0]: t for t in fetch_all_cloud(base_url, headers)}
    conn = sqlite3.connect(local_db)
    try:
        local_tasks = conn.execute(
            "SELECT id, title, priority, deadline, completed FROM tasks ORDER BY id"
        ).fetchall()
    finally:
        conn.close()

    migrated, skipped = 0, 0
    for t in local_tasks:
        if t[0] in cloud_tasks:
            skipped += 1
            print(f"Conflict skipped for ID #{t[0]} (already exists in Firestore).")
            continue
        payload = task_to_doc(t)
        with_retry(
            lambda p=payload, tid=t[0]: requests.patch(
                f"{base_url}/tasks/{tid}", headers=headers, json=p, timeout=10
            ).raise_for_status()
        )
        migrated += 1
    print(f"Migration complete: {migrated} migrated, {skipped} skipped.")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "restore":
        restore()
    elif cmd == "upsert" and len(sys.argv) > 2:
        upsert(sys.argv[2])
    elif cmd == "delete" and len(sys.argv) > 2:
        delete_doc(sys.argv[2])
    elif cmd == "migrate" and len(sys.argv) > 2:
        migrate(sys.argv[2])
    else:
        print("Usage: firestore_sync.py {restore|upsert <id>|delete <id>|migrate <local_db>}", file=sys.stderr)
        sys.exit(1)

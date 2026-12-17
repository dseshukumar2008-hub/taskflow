
#include "Database.h"
#include <iostream>

using namespace std;

// Open database and create table
Database::Database() {
  sqlite3_open("database/taskflow.db", &db);

  const char *sql = "CREATE TABLE IF NOT EXISTS tasks ("
                    "id INTEGER PRIMARY KEY, "
                    "title TEXT, "
                    "priority INTEGER, "
                    "deadline INTEGER, "
                    "completed INTEGER);";

  char *error = nullptr;
  sqlite3_exec(db, sql, nullptr, nullptr, &error);

  if (error != nullptr) {
    cout << error << endl;
    sqlite3_free(error);
  }
}

// Close database
Database::~Database() { sqlite3_close(db); }

// Save task
bool Database::saveTask(Task t) {
  const char *sql = "INSERT OR REPLACE INTO tasks "
                    "VALUES (?, ?, ?, ?, ?);";

  sqlite3_stmt *stmt;
  sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

  sqlite3_bind_int(stmt, 1, t.id);
  sqlite3_bind_text(stmt, 2, t.title.c_str(), -1, SQLITE_TRANSIENT);
  sqlite3_bind_int(stmt, 3, t.priority);
  sqlite3_bind_int(stmt, 4, t.deadline);
  sqlite3_bind_int(stmt, 5, t.completed);

  bool success = sqlite3_step(stmt) == SQLITE_DONE;

  sqlite3_finalize(stmt);
  return success;
}

// Load all tasks
vector<Task> Database::loadTasks() {
  vector<Task> tasks;
  const char *sql = "SELECT * FROM tasks ORDER BY id;";

  sqlite3_stmt *stmt;
  sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

  while (sqlite3_step(stmt) == SQLITE_ROW) {
    Task t;

    t.id = sqlite3_column_int(stmt, 0);
    t.title = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 1));
    t.priority = sqlite3_column_int(stmt, 2);
    t.deadline = sqlite3_column_int(stmt, 3);
    t.completed = sqlite3_column_int(stmt, 4);

    tasks.push_back(t);
  }

  sqlite3_finalize(stmt);
  return tasks;
}

// Mark task as completed
bool Database::markTaskCompleted(int id) {
  const char *sql = "UPDATE tasks SET completed = 1 WHERE id = ?;";

  sqlite3_stmt *stmt;
  sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

  sqlite3_bind_int(stmt, 1, id);

  bool success = sqlite3_step(stmt) == SQLITE_DONE;

  sqlite3_finalize(stmt);
  return success;
}

// Load completed tasks
vector<Task> Database::loadCompletedTasks() {
  vector<Task> tasks;

  const char *sql = "SELECT * FROM tasks WHERE completed = 1 ORDER BY id;";

  sqlite3_stmt *stmt;
  sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

  while (sqlite3_step(stmt) == SQLITE_ROW) {
    Task t;

    t.id = sqlite3_column_int(stmt, 0);
    t.title = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 1));
    t.priority = sqlite3_column_int(stmt, 2);
    t.deadline = sqlite3_column_int(stmt, 3);
    t.completed = sqlite3_column_int(stmt, 4);

    tasks.push_back(t);
  }

  sqlite3_finalize(stmt);
  return tasks;
}

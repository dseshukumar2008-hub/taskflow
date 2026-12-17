
#ifndef DATABASE_H
#define DATABASE_H

#include "Task.h"
#include <sqlite3.h>
#include <vector>

using namespace std;

class Database {
private:
  sqlite3 *db;

public:
  Database();
  ~Database();

  bool saveTask(Task t);
  vector<Task> loadTasks();

  bool markTaskCompleted(int id);
  vector<Task> loadCompletedTasks();
};

#endif


#ifndef TASK_H
#define TASK_H

#include <string>
using namespace std;

struct Task {
  int id;
  string title;
  int priority;   // 1 = Low, 2 = Medium, 3 = High
  int deadline;   // DDMMYYYY
  bool completed; // false = Pending, true = Completed
};

#endif

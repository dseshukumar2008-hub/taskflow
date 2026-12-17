
#include "TaskManager.h"
#include <algorithm>
#include <iostream>


using namespace std;

TaskManager::TaskManager() {
  nextId = 101;

  vector<Task> tasks = database.loadTasks();

  for (Task t : tasks) {
    hash.insertTask(t);

    if (!t.completed) {
      list.insertTask(t);
      heap.insertTask(t);
      bst.insertTask(t);
    }

    nextId = max(nextId, t.id + 1);
  }
}

// Create a new task
void TaskManager::createTask() {
  Task t;

  t.id = nextId;

  cout << "Enter Task Title: ";
  getline(cin >> ws, t.title);

  cout << "Enter Priority (1-Low, 2-Medium, 3-High): ";
  cin >> t.priority;

  cout << "Enter Deadline (DDMMYYYY): ";
  cin >> t.deadline;

  t.completed = false;

  if (!database.saveTask(t)) {
    cout << "Failed to save task!\n";
    return;
  }

  nextId++;

  list.insertTask(t);
  hash.insertTask(t);
  heap.insertTask(t);
  bst.insertTask(t);

  cout << "\nTask created! ID: " << t.id << endl;
}

// View active tasks
void TaskManager::viewAllTasks() { list.displayTasks(); }

// Search task by ID
void TaskManager::searchTask() {
  int id;

  cout << "Enter Task ID: ";
  cin >> id;

  Task *t = hash.searchTask(id);

  if (t == nullptr) {
    cout << "Task not found!\n";
    return;
  }

  cout << "ID: " << t->id << endl;
  cout << "Title: " << t->title << endl;
  cout << "Priority: " << t->priority << endl;
  cout << "Deadline: " << t->deadline << endl;
  cout << "Status: " << (t->completed ? "Completed" : "Pending") << endl;
}

// Show next priority task
void TaskManager::showNextTask() {
  if (heap.isEmpty()) {
    cout << "No pending tasks!\n";
    return;
  }

  Task t = heap.getNextTask();

  cout << "Next Task: " << t.title << endl;
  cout << "Task ID: " << t.id << endl;
}

// Display tasks by deadline
void TaskManager::showTasksByDeadline() { bst.displayByDeadline(); }

// Complete a task
void TaskManager::completeTask() {
  int id;

  cout << "Enter Task ID to complete: ";
  cin >> id;

  Task *t = hash.searchTask(id);

  if (t == nullptr) {
    cout << "Task not found!\n";
    return;
  }

  if (t->completed) {
    cout << "Task is already completed!\n";
    return;
  }

  if (!database.markTaskCompleted(id)) {
    cout << "Failed to update task in database!\n";
    return;
  }

  t->completed = true;

  list.removeTaskById(id);
  heap.removeTaskById(id);
  bst.removeTaskById(id);

  cout << "Task completed successfully!\n";
}

// Display completed tasks
void TaskManager::viewCompletedTasks() {
  vector<Task> tasks = database.loadCompletedTasks();

  if (tasks.empty()) {
    cout << "No completed tasks!\n";
    return;
  }

  cout << "\n===== COMPLETED TASKS =====\n";

  for (Task t : tasks) {
    cout << "\nID: " << t.id << endl;
    cout << "Title: " << t.title << endl;
    cout << "Priority: " << t.priority << endl;
    cout << "Deadline: " << t.deadline << endl;
    cout << "Status: Completed\n";
    cout << "----------------------\n";
  }
}

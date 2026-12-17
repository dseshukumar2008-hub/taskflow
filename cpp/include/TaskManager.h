
#ifndef TASKMANAGER_H
#define TASKMANAGER_H

#include "BST.h"
#include "Database.h"
#include "HashTable.h"
#include "LinkedList.h"
#include "MaxHeap.h"


class TaskManager {
private:
  LinkedList list;
  HashTable hash;
  MaxHeap heap;
  BST bst;
  Database database;
  int nextId;

public:
  TaskManager();

  void createTask();
  void viewAllTasks();
  void searchTask();
  void showNextTask();
  void showTasksByDeadline();
  void completeTask();
  void viewCompletedTasks();
};

#endif

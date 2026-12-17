
#ifndef LINKEDLIST_H
#define LINKEDLIST_H

#include "Task.h"

struct Node {
  Task data;
  Node *next;
};

class LinkedList {
private:
  Node *head;
  Node *tail;

public:
  LinkedList();
  ~LinkedList();

  void insertTask(Task t);
  void displayTasks();
  bool removeTaskById(int id);
};

#endif

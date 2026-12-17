
#ifndef MAXHEAP_H
#define MAXHEAP_H

#include "Task.h"
#include <vector>

using namespace std;

class MaxHeap {
private:
  vector<Task> heap;

  bool higherPriority(Task a, Task b);
  void heapifyUp(int index);
  void heapifyDown(int index);

public:
  void insertTask(Task t);
  Task getNextTask();
  void removeTop();
  bool removeTaskById(int id);
  void displayHeap();
  bool isEmpty();
};

#endif

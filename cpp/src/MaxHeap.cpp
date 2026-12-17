#include "MaxHeap.h"
#include <algorithm>
#include <iostream>

using namespace std;

// Compare deadlines in DDMMYYYY format
bool earlierDeadline(int a, int b) {
  int dayA = a / 1000000;
  int monthA = (a / 10000) % 100;
  int yearA = a % 10000;

  int dayB = b / 1000000;
  int monthB = (b / 10000) % 100;
  int yearB = b % 10000;

  if (yearA != yearB)
    return yearA < yearB;

  if (monthA != monthB)
    return monthA < monthB;

  return dayA < dayB;
}

// Compare two tasks
bool MaxHeap::higherPriority(Task a, Task b) {
  if (a.priority != b.priority)
    return a.priority > b.priority;

  return earlierDeadline(a.deadline, b.deadline);
}

// Insert task
void MaxHeap::insertTask(Task t) {
  heap.push_back(t);
  heapifyUp(heap.size() - 1);
}

// Move new task upward
void MaxHeap::heapifyUp(int index) {
  while (index > 0) {
    int parent = (index - 1) / 2;

    if (higherPriority(heap[index], heap[parent])) {
      swap(heap[index], heap[parent]);
      index = parent;
    } else {
      break;
    }
  }
}

// Move a node downward
void MaxHeap::heapifyDown(int index) {
  int size = heap.size();

  while (true) {
    int left = 2 * index + 1;
    int right = 2 * index + 2;
    int best = index;

    if (left < size && higherPriority(heap[left], heap[best]))
      best = left;

    if (right < size && higherPriority(heap[right], heap[best]))
      best = right;

    if (best == index)
      break;

    swap(heap[index], heap[best]);
    index = best;
  }
}

// Get highest-priority task
Task MaxHeap::getNextTask() { return heap[0]; }

// Remove root
void MaxHeap::removeTop() {
  if (heap.empty())
    return;

  heap[0] = heap.back();
  heap.pop_back();

  if (!heap.empty())
    heapifyDown(0);
}

// Remove any task using its ID
bool MaxHeap::removeTaskById(int id) {
  int index = -1;

  for (int i = 0; i < heap.size(); i++) {
    if (heap[i].id == id) {
      index = i;
      break;
    }
  }

  if (index == -1)
    return false;

  heap[index] = heap.back();
  heap.pop_back();

  if (index < heap.size()) {
    if (index > 0 && higherPriority(heap[index], heap[(index - 1) / 2])) {
      heapifyUp(index);
    } else {
      heapifyDown(index);
    }
  }

  return true;
}

// Display heap
void MaxHeap::displayHeap() {
  for (Task t : heap)
    cout << t.id << " ";

  cout << endl;
}

// Check whether heap is empty
bool MaxHeap::isEmpty() { return heap.empty(); }

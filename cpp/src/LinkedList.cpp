
#include "LinkedList.h"
#include <iostream>

using namespace std;

// Initialize an empty list
LinkedList::LinkedList() {
  head = nullptr;
  tail = nullptr;
}

// Free allocated memory
LinkedList::~LinkedList() {
  Node *temp = head;

  while (temp != nullptr) {
    Node *nextNode = temp->next;
    delete temp;
    temp = nextNode;
  }

  head = nullptr;
  tail = nullptr;
}

// Insert task at the end in O(1)
void LinkedList::insertTask(Task t) {
  Node *newNode = new Node;
  newNode->data = t;
  newNode->next = nullptr;

  if (head == nullptr) {
    head = newNode;
    tail = newNode;
    return;
  }

  tail->next = newNode;
  tail = newNode;
}

// Remove task using its ID
bool LinkedList::removeTaskById(int id) {
  if (head == nullptr) {
    return false;
  }

  Node *temp = head;
  Node *prev = nullptr;

  while (temp != nullptr && temp->data.id != id) {
    prev = temp;
    temp = temp->next;
  }

  if (temp == nullptr) {
    return false;
  }

  // Removing the first node
  if (prev == nullptr) {
    head = temp->next;
  } else {
    prev->next = temp->next;
  }

  // Update tail if the last node is removed
  if (temp == tail) {
    tail = prev;
  }

  delete temp;

  // List becomes empty
  if (head == nullptr) {
    tail = nullptr;
  }

  return true;
}

// Display tasks in creation order
void LinkedList::displayTasks() {
  if (head == nullptr) {
    cout << "No pending tasks!\n";
    return;
  }

  Node *temp = head;

  while (temp != nullptr) {
    cout << "ID: " << temp->data.id << endl;
    cout << "Title: " << temp->data.title << endl;
    cout << "Priority: " << temp->data.priority << endl;
    cout << "Deadline: " << temp->data.deadline << endl;
    cout << "------------------\n";

    temp = temp->next;
  }
}

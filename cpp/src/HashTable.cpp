#include "HashTable.h"
#include <iostream>

using namespace std;

// Initialize all buckets
HashTable::HashTable() {
  for (int i = 0; i < SIZE; i++) {
    table[i] = nullptr;
  }
}

// Free allocated memory
HashTable::~HashTable() {
  for (int i = 0; i < SIZE; i++) {
    HashNode *temp = table[i];

    while (temp != nullptr) {
      HashNode *nextNode = temp->next;
      delete temp;
      temp = nextNode;
    }

    table[i] = nullptr;
  }
}

// Calculate bucket index
int HashTable::hashFunction(int id) { return id % SIZE; }

// Insert task
void HashTable::insertTask(Task t) {
  int index = hashFunction(t.id);

  HashNode *newNode = new HashNode;
  newNode->data = t;
  newNode->next = table[index];

  table[index] = newNode;
}

// Search task by ID
Task *HashTable::searchTask(int id) {
  int index = hashFunction(id);
  HashNode *temp = table[index];

  while (temp != nullptr) {
    if (temp->data.id == id) {
      return &temp->data;
    }

    temp = temp->next;
  }

  return nullptr;
}

// Remove task by ID
// bool HashTable::removeTaskById(int id) {
//   int index = hashFunction(id);

//   HashNode *temp = table[index];
//   HashNode *prev = nullptr;

//   while (temp != nullptr && temp->data.id != id) {
//     prev = temp;
//     temp = temp->next;
//   }

//   if (temp == nullptr) {
//     return false;
//   }

//   if (prev == nullptr) {
//     table[index] = temp->next;
//   } else {
//     prev->next = temp->next;
//   }

//   delete temp;
//   return true;
// }

// Display hash table
void HashTable::displayTable() {
  for (int i = 0; i < SIZE; i++) {
    cout << "Bucket " << i << ": ";

    HashNode *temp = table[i];

    while (temp != nullptr) {
      cout << temp->data.id << " -> ";
      temp = temp->next;
    }

    cout << "NULL" << endl;
  }
}

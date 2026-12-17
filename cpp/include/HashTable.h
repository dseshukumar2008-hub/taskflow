
#ifndef HASHTABLE_H
#define HASHTABLE_H

#include "Task.h"

const int SIZE = 10;

struct HashNode {
  Task data;
  HashNode *next;
};

class HashTable {
private:
  HashNode *table[SIZE];

  int hashFunction(int id);

public:
  HashTable();
  ~HashTable();

  void insertTask(Task t);
  Task *searchTask(int id);
  // bool removeTaskById(int id);
  void displayTable();
};

#endif

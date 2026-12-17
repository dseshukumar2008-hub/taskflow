
#ifndef BST_H
#define BST_H

#include "Task.h"

struct TreeNode {
  Task data;
  TreeNode *left;
  TreeNode *right;
};

class BST {
private:
  TreeNode *root;

  TreeNode *insert(TreeNode *node, Task t);
  void inorder(TreeNode *node);

  TreeNode *removeById(TreeNode *node, int id, bool &removed);
  TreeNode *findMin(TreeNode *node);
  void deleteTree(TreeNode *node);

public:
  BST();
  ~BST();

  void insertTask(Task t);
  void displayByDeadline();
  bool removeTaskById(int id);
};

#endif


#include "BST.h"
#include <iostream>

using namespace std;

// Initialize empty tree
BST::BST() { root = nullptr; }

// Free allocated memory
BST::~BST() { deleteTree(root); }

// Compare deadlines in DDMMYYYY format
static bool earlierDeadline(int a, int b) {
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

// Insert into BST
TreeNode *BST::insert(TreeNode *node, Task t) {
  if (node == nullptr) {
    TreeNode *newNode = new TreeNode;
    newNode->data = t;
    newNode->left = nullptr;
    newNode->right = nullptr;
    return newNode;
  }

  if (earlierDeadline(t.deadline, node->data.deadline))
    node->left = insert(node->left, t);
  else
    node->right = insert(node->right, t);

  return node;
}

// Public insertion
void BST::insertTask(Task t) { root = insert(root, t); }

// Inorder traversal
void BST::inorder(TreeNode *node) {
  if (node == nullptr)
    return;

  inorder(node->left);
  cout << node->data.id << " - " << node->data.deadline << endl;
  inorder(node->right);
}

// Find smallest node in a subtree
TreeNode *BST::findMin(TreeNode *node) {
  while (node != nullptr && node->left != nullptr)
    node = node->left;

  return node;
}

// Delete a task using its ID
TreeNode *BST::removeById(TreeNode *node, int id, bool &removed) {

  if (node == nullptr)
    return nullptr;

  if (node->data.id == id) {
    removed = true;

    // Case 1: No left child
    if (node->left == nullptr) {
      TreeNode *temp = node->right;
      delete node;
      return temp;
    }

    // Case 2: No right child
    if (node->right == nullptr) {
      TreeNode *temp = node->left;
      delete node;
      return temp;
    }

    // Case 3: Two children
    TreeNode *successor = findMin(node->right);
    node->data = successor->data;

    bool successorRemoved = false;
    node->right = removeById(node->right, successor->data.id, successorRemoved);

    return node;
  }

  // Search both subtrees because BST is ordered by deadline,
  // not by task ID.
  node->left = removeById(node->left, id, removed);

  if (!removed)
    node->right = removeById(node->right, id, removed);

  return node;
}

// Public deletion
bool BST::removeTaskById(int id) {
  bool removed = false;
  root = removeById(root, id, removed);
  return removed;
}

// Display tasks by deadline
void BST::displayByDeadline() {
  if (root == nullptr) {
    cout << "No tasks in BST!\n";
    return;
  }

  inorder(root);
}

// Free all tree nodes
void BST::deleteTree(TreeNode *node) {
  if (node == nullptr)
    return;

  deleteTree(node->left);
  deleteTree(node->right);
  delete node;
}

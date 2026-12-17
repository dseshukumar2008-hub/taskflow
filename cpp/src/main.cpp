
#include "TaskManager.h"
#include <iostream>
#include <limits>

using namespace std;

int main() {
  TaskManager manager;
  int choice;

  while (true) {
    cout << "\n===== TASKFLOW =====\n";
    cout << "1. Create Task\n";
    cout << "2. View All Tasks\n";
    cout << "3. Search Task by ID\n";
    cout << "4. Show Next Priority Task\n";
    cout << "5. View Tasks by Deadline\n";
    cout << "6. Complete Task\n";
    cout << "7. View Completed Tasks\n";
    cout << "8. Exit\n";

    cout << "\nEnter your choice: ";

    if (!(cin >> choice)) {
      cout << "Invalid input! Please enter a number.\n";
      cin.clear();
      cin.ignore(numeric_limits<streamsize>::max(), '\n');
      continue;
    }

    switch (choice) {
    case 1:
      manager.createTask();
      break;

    case 2:
      manager.viewAllTasks();
      break;

    case 3:
      manager.searchTask();
      break;

    case 4:
      manager.showNextTask();
      break;

    case 5:
      manager.showTasksByDeadline();
      break;

    case 6:
      manager.completeTask();
      break;

    case 7:
      manager.viewCompletedTasks();
      break;

    case 8:
      cout << "Thank you for using TaskFlow!\n";
      return 0;

    default:
      cout << "Invalid choice! Please select 1-8.\n";
    }
  }

  return 0;
}

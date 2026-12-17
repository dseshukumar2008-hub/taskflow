cmake_minimum_required(VERSION 3.16)
project(TaskFlow VERSION 1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(SQLite3 REQUIRED)

add_executable(taskflow
    ../cpp/src/main.cpp
    ../cpp/src/TaskManager.cpp
    ../cpp/src/LinkedList.cpp
    ../cpp/src/HashTable.cpp
    ../cpp/src/MaxHeap.cpp
    ../cpp/src/BST.cpp
    ../cpp/src/Database.cpp
)

target_include_directories(taskflow PRIVATE ${CMAKE_CURRENT_SOURCE_DIR}/../cpp/include)
target_link_libraries(taskflow PRIVATE SQLite3::SQLite3)

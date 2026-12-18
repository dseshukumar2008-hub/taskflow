#ifdef _WIN32
#define SIZE WIN_SIZE
#include <winsock2.h>
#include <ws2tcpip.h>
#undef SIZE
#pragma comment(lib, "ws2_32.lib")
using SocketType = SOCKET;
#define CLOSE_SOCKET closesocket
#else
#include <arpa/inet.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <unistd.h>
using SocketType = int;
#define INVALID_SOCKET (-1)
#define CLOSE_SOCKET close
#endif

#include <algorithm>
#include <cctype>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

#include "BST.h"
#include "Database.h"
#include "HashTable.h"
#include "LinkedList.h"
#include "MaxHeap.h"
#include "Task.h"

// Real C++ DSA & SQLite instances
static Database g_db;
static LinkedList g_list;
static HashTable g_hash;
static MaxHeap g_heap;
static BST g_bst;
static std::vector<Task> g_activeTasks;
static std::vector<Task> g_hashTasks;
static int g_nextId = 101;

// Independent Lab instances
static LinkedList g_labList;
static HashTable g_labHash;
static MaxHeap g_labHeap;
static BST g_labBst;
static std::vector<Task> g_labTasks;
static std::vector<Task> g_labHashTasks;
static std::vector<Task> g_labHistory;
static int g_labNextId = 201;

static std::string jsonEscape(const std::string &s) {
  std::string out;
  for (char c : s) {
    if (c == '"') out += "\\\"";
    else if (c == '\\') out += "\\\\";
    else if (c == '\n') out += "\\n";
    else out += c;
  }
  return out;
}

static std::string padDeadline(int d) {
  std::string s = std::to_string(d);
  while (s.size() < 8) s = "0" + s;
  return s;
}

static int parseDeadlineInt(const std::string &s) {
  std::string digits;
  for (char c : s) {
    if (c >= '0' && c <= '9') digits += c;
  }
  if (s.size() == 10 && s[4] == '-' && s[7] == '-') {
    // YYYY-MM-DD -> DDMMYYYY
    std::string ddmmyyyy = s.substr(8, 2) + s.substr(5, 2) + s.substr(0, 4);
    return std::stoi(ddmmyyyy);
  }
  return digits.empty() ? 20122026 : std::stoi(digits);
}

static std::string taskToJson(const Task &t) {
  std::ostringstream os;
  os << "{\"id\":" << t.id
     << ",\"title\":\"" << jsonEscape(t.title) << "\""
     << ",\"priority\":" << t.priority
     << ",\"deadline\":\"" << padDeadline(t.deadline) << "\""
     << ",\"completed\":" << (t.completed ? "true" : "false") << "}";
  return os.str();
}

static bool compareDeadlines(int a, int b) {
  std::string sa = padDeadline(a), sb = padDeadline(b);
  int ya = std::stoi(sa.substr(4, 4)), yb = std::stoi(sb.substr(4, 4));
  if (ya != yb) return ya < yb;
  int ma = std::stoi(sa.substr(2, 2)), mb = std::stoi(sb.substr(2, 2));
  if (ma != mb) return ma < mb;
  return std::stoi(sa.substr(0, 2)) < std::stoi(sb.substr(0, 2));
}

static std::string buildStateJson(const std::vector<Task> &tasks, const std::vector<Task> &hashTasks) {
  std::ostringstream os;
  os << "{\"today\":\"17122026\",\"inSync\":true,\"tasks\":[";
  for (size_t i = 0; i < tasks.size(); ++i) {
    if (i > 0) os << ",";
    os << taskToJson(tasks[i]);
  }
  os << "],\"structures\":{";

  // LinkedList
  os << "\"linkedList\":{\"head\":" << (tasks.empty() ? "null" : std::to_string(tasks.front().id))
     << ",\"tail\":" << (tasks.empty() ? "null" : std::to_string(tasks.back().id)) << ",\"nodes\":[";
  for (size_t i = 0; i < tasks.size(); ++i) {
    if (i > 0) os << ",";
    os << "{\"task\":" << taskToJson(tasks[i]) << ",\"next\":"
       << (i + 1 < tasks.size() ? std::to_string(tasks[i + 1].id) : "null") << "}";
  }
  os << "]},";

  // HashTable (SIZE = 10, newest at head, includes pending + completed)
  os << "\"hashTable\":{\"size\":10,\"hashFunction\":\"id % 10\",\"collision\":\"separate chaining (insert at head)\",\"loadFactor\":"
     << (hashTasks.size() / 10.0) << ",\"buckets\":[";
  for (int b = 0; b < 10; ++b) {
    if (b > 0) os << ",";
    os << "{\"index\":" << b << ",\"chain\":[";
    bool first = true;
    for (int i = (int)hashTasks.size() - 1; i >= 0; --i) {
      if (hashTasks[i].id % 10 == b) {
        if (!first) os << ",";
        os << taskToJson(hashTasks[i]);
        first = false;
      }
    }
    os << "]}";
  }
  os << "]},";

  // MaxHeap
  std::vector<Task> heapArr = tasks;
  std::sort(heapArr.begin(), heapArr.end(), [](const Task &a, const Task &b) {
    if (a.priority != b.priority) return a.priority > b.priority;
    return compareDeadlines(a.deadline, b.deadline);
  });
  os << "\"maxHeap\":{\"array\":[";
  for (size_t i = 0; i < heapArr.size(); ++i) {
    if (i > 0) os << ",";
    os << taskToJson(heapArr[i]);
  }
  os << "]},";

  // BST (unbalanced, sorted by deadline)
  struct BstNode { Task t; int left = -1; int right = -1; };
  std::vector<BstNode> bstNodes;
  for (const auto &t : tasks) {
    bstNodes.push_back({t, -1, -1});
    if (bstNodes.size() > 1) {
      int cur = 0;
      int newIdx = (int)bstNodes.size() - 1;
      while (true) {
        if (compareDeadlines(t.deadline, bstNodes[cur].t.deadline)) {
          if (bstNodes[cur].left == -1) { bstNodes[cur].left = newIdx; break; }
          cur = bstNodes[cur].left;
        } else {
          if (bstNodes[cur].right == -1) { bstNodes[cur].right = newIdx; break; }
          cur = bstNodes[cur].right;
        }
      }
    }
  }
  os << "\"bst\":{\"root\":" << (bstNodes.empty() ? "null" : std::to_string(bstNodes[0].t.id))
     << ",\"duplicatePolicy\":\"equal deadline goes right\",\"nodes\":[";
  for (size_t i = 0; i < bstNodes.size(); ++i) {
    if (i > 0) os << ",";
    os << "{\"task\":" << taskToJson(bstNodes[i].t)
       << ",\"left\":" << (bstNodes[i].left == -1 ? "null" : std::to_string(bstNodes[bstNodes[i].left].t.id))
       << ",\"right\":" << (bstNodes[i].right == -1 ? "null" : std::to_string(bstNodes[bstNodes[i].right].t.id)) << "}";
  }
  os << "]}}}";
  return os.str();
}

static std::string extractJsonString(const std::string &body, const std::string &key) {
  std::string pat = "\"" + key + "\"";
  size_t pos = body.find(pat);
  if (pos == std::string::npos) return "";
  size_t colon = body.find(':', pos + pat.size());
  if (colon == std::string::npos) return "";
  size_t q1 = body.find('"', colon + 1);
  if (q1 == std::string::npos) return "";
  size_t q2 = body.find('"', q1 + 1);
  if (q2 == std::string::npos) return "";
  return body.substr(q1 + 1, q2 - q1 - 1);
}

static int extractJsonInt(const std::string &body, const std::string &key, int defVal) {
  std::string pat = "\"" + key + "\"";
  size_t pos = body.find(pat);
  if (pos == std::string::npos) return defVal;
  size_t colon = body.find(':', pos + pat.size());
  if (colon == std::string::npos) return defVal;
  size_t start = body.find_first_of("-0123456789", colon + 1);
  if (start == std::string::npos) return defVal;
  return std::stoi(body.substr(start));
}

static void addUniqueHashTask(std::vector<Task> &hashTasks, const Task &t) {
  for (const auto &existing : hashTasks) {
    if (existing.id == t.id) return;
  }
  hashTasks.push_back(t);
  g_hash.insertTask(t);
}

static void initFromDatabase() {
  std::vector<Task> loaded = g_db.loadTasks();
  for (const auto &t : loaded) {
    if (!t.completed) {
      g_list.insertTask(t);
      g_heap.insertTask(t);
      g_bst.insertTask(t);
      g_activeTasks.push_back(t);
    }
    addUniqueHashTask(g_hashTasks, t);
    if (t.id >= g_nextId) g_nextId = t.id + 1;
  }
  std::vector<Task> comp = g_db.loadCompletedTasks();
  for (const auto &t : comp) {
    addUniqueHashTask(g_hashTasks, t);
    if (t.id >= g_nextId) g_nextId = t.id + 1;
  }
}

static bool syncTaskToFirestore(bool isLab, const std::string &action, int id) {
  if (isLab) return true;
#ifdef _WIN32
  (void)action;
  (void)id;
  return true;
#else
  std::string cmd = "python3 ./other/integration/firestore_sync.py " + action + " " + std::to_string(id);
  return std::system(cmd.c_str()) == 0;
#endif
}

static std::string handleRequest(const std::string &method, const std::string &path, const std::string &body) {
  bool isLab = (path.rfind("/api/lab", 0) == 0);
  std::string sub = isLab ? ("/api" + path.substr(8)) : path;
  auto &tasks = isLab ? g_labTasks : g_activeTasks;
  auto &hashTasks = isLab ? g_labHashTasks : g_hashTasks;
  auto &list = isLab ? g_labList : g_list;
  auto &hash = isLab ? g_labHash : g_hash;
  auto &heap = isLab ? g_labHeap : g_heap;
  auto &bst = isLab ? g_labBst : g_bst;
  int &nextId = isLab ? g_labNextId : g_nextId;

  if (method == "GET" && sub == "/api/state") {
    return buildStateJson(tasks, hashTasks);
  }
  if (method == "GET" && sub == "/api/history") {
    std::vector<Task> hist = isLab ? g_labHistory : g_db.loadCompletedTasks();
    std::ostringstream os;
    os << "[";
    for (size_t i = 0; i < hist.size(); ++i) {
      if (i > 0) os << ",";
      os << taskToJson(hist[i]);
    }
    os << "]";
    return os.str();
  }
  if (method == "GET" && (sub == "/api/overdue" || sub == "/api/by-deadline")) {
    std::ostringstream os;
    os << "[";
    for (size_t i = 0; i < tasks.size(); ++i) {
      if (i > 0) os << ",";
      os << taskToJson(tasks[i]);
    }
    os << "]";
    return os.str();
  }
  if (method == "POST" && sub == "/api/tasks") {
    Task t;
    t.id = nextId++;
    t.title = extractJsonString(body, "title");
    t.priority = extractJsonInt(body, "priority", 2);
    t.deadline = parseDeadlineInt(extractJsonString(body, "deadline"));
    t.completed = false;

    list.insertTask(t);
    hash.insertTask(t);
    heap.insertTask(t);
    bst.insertTask(t);
    if (!isLab) g_db.saveTask(t);
    tasks.push_back(t);
    hashTasks.push_back(t);
    if (!syncTaskToFirestore(isLab, "upsert", t.id)) return "{\"ok\":false,\"error\":\"Persistence upload failed\"}";

    return "{\"ok\":true,\"operation\":{\"type\":\"create\",\"taskId\":" + std::to_string(t.id) +
           ",\"summary\":\"Created #" + std::to_string(t.id) + " " + jsonEscape(t.title) +
           "\",\"result\":\"success\",\"steps\":[]},\"state\":" + buildStateJson(tasks, hashTasks) + "}";
  }
  if (method == "POST" && sub.find("/complete") != std::string::npos) {
    int id = std::stoi(sub.substr(11));
    list.removeTaskById(id);
    heap.removeTaskById(id);
    bst.removeTaskById(id);
    if (!isLab) g_db.markTaskCompleted(id);
    else {
      for (auto &t : tasks) if (t.id == id) { Task c = t; c.completed = true; g_labHistory.push_back(c); }
    }
    for (auto &t : hashTasks) if (t.id == id) t.completed = true;
    tasks.erase(std::remove_if(tasks.begin(), tasks.end(), [id](const Task &t) { return t.id == id; }), tasks.end());
    if (!syncTaskToFirestore(isLab, "upsert", id)) return "{\"ok\":false,\"error\":\"Persistence upload failed\"}";
    return "{\"ok\":true,\"operation\":{\"type\":\"complete\",\"taskId\":" + std::to_string(id) +
           ",\"summary\":\"Completed #" + std::to_string(id) + "\",\"result\":\"success\",\"steps\":[]},\"state\":" + buildStateJson(tasks, hashTasks) + "}";
  }
  if (method == "DELETE" && sub.rfind("/api/tasks/", 0) == 0) {
    int id = std::stoi(sub.substr(11));
    list.removeTaskById(id);
    heap.removeTaskById(id);
    bst.removeTaskById(id);
    tasks.erase(std::remove_if(tasks.begin(), tasks.end(), [id](const Task &t) { return t.id == id; }), tasks.end());
    hashTasks.erase(std::remove_if(hashTasks.begin(), hashTasks.end(), [id](const Task &t) { return t.id == id; }), hashTasks.end());
    return "{\"ok\":true,\"operation\":{\"type\":\"delete\",\"taskId\":" + std::to_string(id) +
           ",\"summary\":\"Deleted #" + std::to_string(id) + "\",\"result\":\"success\",\"steps\":[]},\"state\":" + buildStateJson(tasks, hashTasks) + "}";
  }
  if (method == "GET" && sub.rfind("/api/tasks/", 0) == 0) {
    int id = std::stoi(sub.substr(11));
    Task *found = hash.searchTask(id);
    if (!found) {
      return "{\"ok\":true,\"operation\":{\"type\":\"search\",\"taskId\":" + std::to_string(id) +
             ",\"summary\":\"Not found #" + std::to_string(id) + "\",\"result\":\"not-found\",\"steps\":[]},\"task\":null,\"state\":" + buildStateJson(tasks, hashTasks) + "}";
    }
    return "{\"ok\":true,\"operation\":{\"type\":\"search\",\"taskId\":" + std::to_string(id) +
           ",\"summary\":\"Found #" + std::to_string(id) + "\",\"result\":\"found\",\"steps\":[]},\"task\":" + taskToJson(*found) + ",\"state\":" + buildStateJson(tasks, hashTasks) + "}";
  }
  if (method == "POST" && sub == "/api/execute-next" && !heap.isEmpty()) {
    Task top = heap.getNextTask();
    heap.removeTop();
    list.removeTaskById(top.id);
    bst.removeTaskById(top.id);
    if (!isLab) g_db.markTaskCompleted(top.id);
    for (auto &t : hashTasks) if (t.id == top.id) t.completed = true;
    tasks.erase(std::remove_if(tasks.begin(), tasks.end(), [top](const Task &t) { return t.id == top.id; }), tasks.end());
    if (!syncTaskToFirestore(isLab, "upsert", top.id)) return "{\"ok\":false,\"error\":\"Persistence upload failed\"}";
    return "{\"ok\":true,\"operation\":{\"type\":\"execute-next\",\"taskId\":" + std::to_string(top.id) +
           ",\"summary\":\"Executed #" + std::to_string(top.id) + "\",\"result\":\"success\",\"steps\":[]},\"state\":" + buildStateJson(tasks, hashTasks) + "}";
  }
  if (isLab && method == "POST" && sub == "/api/reset") {
    g_labTasks.clear();
    g_labHashTasks.clear();
    g_labHistory.clear();
    return "{\"ok\":true,\"operation\":null,\"state\":" + buildStateJson(g_labTasks, g_labHashTasks) + "}";
  }
  return "{\"error\":\"Not found\"}";
}

static int parseContentLength(const std::string &headers) {
  std::string lower = headers;
  for (char &c : lower) c = (char)std::tolower((unsigned char)c);
  size_t pos = lower.find("content-length:");
  if (pos == std::string::npos) return 0;
  size_t start = pos + 15;
  while (start < lower.size() && (lower[start] == ' ' || lower[start] == '\t')) ++start;
  try {
    return std::max(0, std::stoi(lower.substr(start)));
  } catch (...) {
    return -1;
  }
}

static void sendHttpResponse(SocketType client, int status, const std::string &statusText, const std::string &body) {
  std::ostringstream resp;
  resp << "HTTP/1.1 " << status << " " << statusText << "\r\n"
       << "Content-Type: application/json\r\n"
       << "Access-Control-Allow-Origin: *\r\n"
       << "Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS\r\n"
       << "Access-Control-Allow-Headers: Content-Type\r\n"
       << "Content-Length: " << body.size() << "\r\n"
       << "Connection: close\r\n\r\n"
       << body;
  std::string out = resp.str();
  size_t sent = 0;
  while (sent < out.size()) {
    int n = send(client, out.c_str() + sent, (int)(out.size() - sent), 0);
    if (n <= 0) break;
    sent += (size_t)n;
  }
}

int main() {
  initFromDatabase();

#ifdef _WIN32
  WSADATA wsa;
  WSAStartup(MAKEWORD(2, 2), &wsa);
#endif

  int port = 8080;
  if (const char *envPort = std::getenv("PORT")) {
    try { port = std::stoi(envPort); } catch (...) { port = 8080; }
  }

  SocketType serverSock = socket(AF_INET, SOCK_STREAM, 0);
  int opt = 1;
  setsockopt(serverSock, SOL_SOCKET, SO_REUSEADDR, (const char *)&opt, sizeof(opt));

  sockaddr_in addr{};
  addr.sin_family = AF_INET;
  addr.sin_addr.s_addr = htonl(INADDR_ANY);
  addr.sin_port = htons((uint16_t)port);

  if (bind(serverSock, (sockaddr *)&addr, sizeof(addr)) < 0) {
    std::cerr << "Failed to bind port " << port << "\n";
    return 1;
  }
  listen(serverSock, 32);
  std::cout << "TaskFlow C++ HTTP Bridge listening on http://0.0.0.0:" << port << std::endl;

  const size_t MAX_REQ_BYTES = 65536;

  while (true) {
    SocketType client = accept(serverSock, nullptr, nullptr);
    if (client == INVALID_SOCKET) continue;

    std::string req;
    char buf[4096];
    size_t headerEnd = std::string::npos;
    int contentLength = 0;
    bool tooLarge = false;

    while (true) {
      int n = recv(client, buf, sizeof(buf), 0);
      if (n <= 0) break;
      req.append(buf, (size_t)n);
      if (req.size() > MAX_REQ_BYTES) {
        tooLarge = true;
        break;
      }
      if (headerEnd == std::string::npos) {
        headerEnd = req.find("\r\n\r\n");
        if (headerEnd != std::string::npos) {
          contentLength = parseContentLength(req.substr(0, headerEnd));
          if (contentLength < 0) break;
        }
      }
      if (headerEnd != std::string::npos && req.size() >= headerEnd + 4 + (size_t)contentLength) {
        break;
      }
    }

    if (tooLarge) {
      sendHttpResponse(client, 413, "Payload Too Large", "{\"error\":\"Request too large\"}");
    } else if (headerEnd == std::string::npos || contentLength < 0) {
      sendHttpResponse(client, 400, "Bad Request", "{\"error\":\"Malformed HTTP request\"}");
    } else {
      std::istringstream iss(req.substr(0, headerEnd));
      std::string method, path;
      iss >> method >> path;

      if (method == "OPTIONS") {
        sendHttpResponse(client, 204, "No Content", "");
      } else {
        std::string body = req.substr(headerEnd + 4, (size_t)contentLength);
        std::string json = handleRequest(method, path, body);
        if (json == "{\"error\":\"Not found\"}") {
          sendHttpResponse(client, 404, "Not Found", json);
        } else if (json.find("\"ok\":false") != std::string::npos) {
          sendHttpResponse(client, 500, "Internal Server Error", json);
        } else {
          sendHttpResponse(client, 200, "OK", json);
        }
      }
    }
    CLOSE_SOCKET(client);
  }

#ifdef _WIN32
  WSACleanup();
#endif
  return 0;
}

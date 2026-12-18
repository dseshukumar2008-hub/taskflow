FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ \
    libsqlite3-dev \
    sqlite3 \
    python3 \
    python3-google-auth \
    python3-requests \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY cpp/ ./cpp/
COPY other/integration/server.cpp ./other/integration/server.cpp
COPY other/integration/firestore_sync.py ./other/integration/firestore_sync.py

RUN g++ -std=c++17 -O2 -Icpp/include \
    other/integration/server.cpp \
    cpp/src/Database.cpp \
    cpp/src/LinkedList.cpp \
    cpp/src/HashTable.cpp \
    cpp/src/MaxHeap.cpp \
    cpp/src/BST.cpp \
    -lsqlite3 -o taskflow_server

EXPOSE 8080

CMD ["sh", "-c", "python3 ./other/integration/firestore_sync.py restore && exec ./taskflow_server"]

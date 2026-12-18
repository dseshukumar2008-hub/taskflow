FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ \
    libsqlite3-dev \
    sqlite3 \
    awscli \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY cpp/ ./cpp/
COPY other/integration/server.cpp ./other/integration/server.cpp
COPY other/integration/r2_sync.sh ./other/integration/r2_sync.sh
RUN chmod +x ./other/integration/r2_sync.sh

RUN g++ -std=c++17 -O2 -Icpp/include \
    other/integration/server.cpp \
    cpp/src/Database.cpp \
    cpp/src/LinkedList.cpp \
    cpp/src/HashTable.cpp \
    cpp/src/MaxHeap.cpp \
    cpp/src/BST.cpp \
    -lsqlite3 -o taskflow_server

EXPOSE 8080

CMD ["sh", "-c", "./other/integration/r2_sync.sh restore && exec ./taskflow_server"]

FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    g++ \
    libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY cpp/ ./cpp/
COPY other/integration/server.cpp ./other/integration/server.cpp

RUN g++ -std=c++17 -O2 -Icpp/include \
    other/integration/server.cpp \
    cpp/src/Database.cpp \
    cpp/src/LinkedList.cpp \
    cpp/src/HashTable.cpp \
    cpp/src/MaxHeap.cpp \
    cpp/src/BST.cpp \
    -lsqlite3 -o taskflow_server

EXPOSE 8080

CMD ["sh", "-c", "if [ -d /var/data ]; then mkdir -p /var/data/database && rm -rf /app/database && ln -s /var/data/database /app/database; else mkdir -p /app/database; fi && exec ./taskflow_server"]

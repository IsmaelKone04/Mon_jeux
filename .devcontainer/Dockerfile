FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    watchman \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /workspace

# Ports Expo/Metro : 8081 (Metro), 19000-19002 (legacy Expo Go), 19006 (web)
EXPOSE 8081 19000 19001 19002 19006

CMD ["sleep", "infinity"]

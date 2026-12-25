FROM node:24-slim
WORKDIR /app

COPY chain/package*.json chain/
RUN cd chain && npm ci
COPY indexer/package*.json indexer/
RUN cd indexer && npm ci
COPY worker/package*.json worker/
RUN cd worker && npm ci

COPY chain chain
RUN cd chain && npx hardhat compile
COPY indexer indexer
COPY worker worker

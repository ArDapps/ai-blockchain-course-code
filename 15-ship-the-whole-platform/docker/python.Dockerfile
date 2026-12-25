FROM ghcr.io/astral-sh/uv:python3.12-trixie-slim
RUN apt-get update && apt-get install -y curl
ENV SHELL=/bin/bash
RUN curl --proto '=https' --tlsv1.2 -sSf https://docs.swmansion.com/scarb/install.sh | sh -s -- -v 2.22.0
ENV PATH="/root/.local/bin:/app/service/.venv/bin:$PATH"

WORKDIR /app/service
COPY service/pyproject.toml service/uv.lock ./
RUN uv sync --locked

COPY service ./
RUN python data.py && python train.py
COPY proof ../proof
COPY chain/ActivityLog.md ../chain/

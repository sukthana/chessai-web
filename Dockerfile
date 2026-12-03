FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy pre-built Linux ChessAI binary, website, and optional Windows download binary
COPY ChessAI /app/ChessAI
COPY website/ /app/website/


RUN chmod +x /app/ChessAI

ENV PORT=7860
ENV CHESSAI_HOST=0.0.0.0
EXPOSE 7860

CMD ["python3", "website/server.py"]

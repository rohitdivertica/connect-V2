"""Entry point for local development and the Cloud Run container.

Run locally with:
    uvicorn main:app --host 0.0.0.0 --port 8090 --reload

Or via the Makefile:
    make dev
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

# Make `src/` importable without needing an editable install.
ROOT_DIR = Path(__file__).resolve().parent
SRC_DIR = ROOT_DIR / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from connect.app import create_app  # noqa: E402

app = create_app()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.environ.get("PORT", "8090")),
        reload=os.environ.get("ENVIRONMENT", "local") == "local",
    )

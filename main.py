"""Start the StudyPilot local web application.

Copyright (c) 2026 Weiyi Li. All rights reserved.
"""

from __future__ import annotations

import argparse
import webbrowser
from pathlib import Path

from studypilot.api import run_server


def main() -> None:
    parser = argparse.ArgumentParser(description="Start StudyPilot personal learning workstation.")
    parser.add_argument("--host", default="127.0.0.1", help="Host address to bind (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8765, help="Port number (default: 8765)")
    parser.add_argument("--open", action="store_true", help="Automatically open in default browser")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent
    if args.open:
        webbrowser.open(f"http://{args.host}:{args.port}")
    run_server(project_root=project_root, host=args.host, port=args.port)


if __name__ == "__main__":
    main()

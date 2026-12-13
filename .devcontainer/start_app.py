"""Start BarberHub automatically in GitHub Codespaces, if it is not running."""
from __future__ import annotations

import socket
import subprocess
import sys
import time
from pathlib import Path

HOST = "127.0.0.1"
PORT = 8000
LOG_PATH = Path("/tmp/barberhub-uvicorn.log")


def is_listening() -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.settimeout(0.25)
        return sock.connect_ex((HOST, PORT)) == 0


def main() -> None:
    # Avoid starting a second server when the Codespace is resumed.
    for _ in range(4):
        if is_listening():
            print(f"BarberHub ya está escuchando en el puerto {PORT}.")
            return
        time.sleep(0.25)

    log_file = LOG_PATH.open("ab")
    subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "app.main:app",
            "--host",
            "0.0.0.0",
            "--port",
            str(PORT),
        ],
        stdout=log_file,
        stderr=subprocess.STDOUT,
        start_new_session=True,
    )
    print(f"BarberHub está iniciando en el puerto {PORT}.")
    print(f"Si no abre, consulta el registro: {LOG_PATH}")


if __name__ == "__main__":
    main()

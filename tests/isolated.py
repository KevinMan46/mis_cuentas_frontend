"""Run with the backend virtualenv from the product root. No existing database accepted."""
import asyncio
import os
import secrets
import socket
import subprocess
import sys
import threading
import time
from pathlib import Path

sys.path.insert(0, str(Path(sys.argv[1]).resolve()))
import uvicorn
from app.main import create_app, Settings
from app.core.database import create_engine, create_sessions
from app.modules.ledger.models import LedgerBase
from app.modules.ledger.auth import LocalAuth
from app.modules.ledger.schemas import Login


def docker(*args):
    return subprocess.check_output(["docker", *args], text=True).strip()


async def initialize(settings, password):
    engine = create_engine(settings)
    try:
        async with engine.begin() as conn:
            await conn.run_sync(LedgerBase.metadata.create_all)
        await LocalAuth(create_sessions(engine)).provision(
            Login(username="tester", password=password), reset=False
        )
    finally:
        await engine.dispose()


def run():
    db = docker("run", "--rm", "-d", "-p", "127.0.0.1::3306",
                "--tmpfs", "/var/lib/mysql", "-e", "MARIADB_DATABASE=ledger_test",
                "-e", "MARIADB_RANDOM_ROOT_PASSWORD=1", "-e", "MARIADB_USER=runner",
                "-e", "MARIADB_PASSWORD", "mariadb:11.4")
    try:
        for _ in range(60):
            if subprocess.run(["docker", "exec", db, "healthcheck.sh", "--connect", "--innodb_initialized"],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0:
                break
            time.sleep(1)
        else:
            raise RuntimeError("MariaDB unavailable")
        port = int(docker("port", db, "3306/tcp").split(":")[-1])
        settings = Settings(_env_file=None, app_env="testing",
                            database_url=f"mysql+asyncmy://runner:{os.environ.pop('MARIADB_PASSWORD')}@127.0.0.1:{port}/ledger_test")
        password = secrets.token_hex(24)
        asyncio.run(initialize(settings, password))
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            server = uvicorn.Server(uvicorn.Config(create_app(settings), access_log=False, log_level="error"))
            worker = threading.Thread(target=server.run, kwargs={"sockets": [sock]}, daemon=True)
            worker.start()
            for _ in range(100):
                if server.started:
                    break
                time.sleep(.1)
            if not server.started:
                raise RuntimeError("FastAPI unavailable")
            try:
                subprocess.run(["node", "node_modules/@playwright/test/cli.js", "test", "-g", "ledger lifecycle"],
                               env=dict(os.environ, MC_DISPOSABLE_PORT=str(sock.getsockname()[1]),
                                        MC_DISPOSABLE_LOGIN=password), check=True)
            finally:
                server.should_exit = True
                worker.join(10)
    finally:
        docker("stop", db)


if __name__ == "__main__":
    os.environ["MARIADB_PASSWORD"] = secrets.token_hex(24)
    run()

#!/usr/bin/env python3
"""NOVA5 showcase web server (stdlib only).

Serves the static showcase page and a read-only status API:

  GET /api/status        JSON: robot feedback, workbench GUI process, host load, latest snapshot
  GET /api/snapshot.png  newest captures/<time>/workbench.png saved by the GUI ("保存快照")

Robot status comes from the controller's real-time feedback port 30004. The server
only *receives* packets there; it never sends a byte to the controller, so it does
not affect motion, enable state, or the workbench GUI.

Usage:
  python showcase/server.py                       # http://127.0.0.1:8080
  python showcase/server.py --bind 0.0.0.0        # share on the LAN
  python showcase/server.py --robot-host none     # no robot connection
"""
import argparse
import glob
import json
import math
import os
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
STATIC = os.path.join(HERE, 'docs')
CAPTURES = os.path.join(ROOT, 'captures')
sys.path.insert(0, ROOT)

try:  # reuse the project's verified packet decoder
    from utils.nova_robot import decode, MODES
except Exception as exc:  # pragma: no cover - keeps the page usable without the project
    decode, MODES = None, {}
    print('warning: utils.nova_robot unavailable, robot feedback disabled:', exc)

PACKET = 1440
FRESH_S = 1.0


class FeedbackMonitor:
    """Receive-only client for the 30004 feedback stream, reconnecting in the background."""

    def __init__(self, host):
        self.host = host
        self.lock = threading.Lock()
        self.state = None
        self.received_wall = 0.0
        self.connected = False
        self.last_error = ''
        self.packets = 0
        self.rate = 0.0
        if host and decode:
            threading.Thread(target=self._run, daemon=True).start()

    def _run(self):
        while True:
            try:
                with socket.create_connection((self.host, 30004), timeout=1.5) as s:
                    s.settimeout(1.5)
                    with self.lock:
                        self.connected, self.last_error = True, ''
                    buf = bytearray()
                    window_start, window_count = time.monotonic(), 0
                    while True:
                        chunk = s.recv(PACKET - len(buf))
                        if not chunk:
                            raise ConnectionError('控制器关闭了反馈连接')
                        buf.extend(chunk)
                        if len(buf) < PACKET:
                            continue
                        state = decode(bytes(buf))  # raises on misalignment -> reconnect
                        buf.clear()
                        window_count += 1
                        now = time.monotonic()
                        with self.lock:
                            self.state, self.received_wall = state, time.time()
                            self.packets += 1
                            if now - window_start >= 1:
                                self.rate = window_count / (now - window_start)
                                window_start, window_count = now, 0
            except Exception as exc:  # network down, robot off, bad packet
                with self.lock:
                    self.connected = False
                    self.last_error = f'{type(exc).__name__}: {exc}'
                time.sleep(3)

    def snapshot(self):
        with self.lock:
            s, wall = self.state, self.received_wall
            out = dict(enabled_monitor=bool(self.host and decode), host=self.host,
                       connected=self.connected, last_error=self.last_error,
                       packets=self.packets, rate_hz=round(self.rate, 1))
        if s is None:
            out.update(fresh=False)
            return out
        age = time.time() - wall
        out.update(
            fresh=self.connected and age < FRESH_S, age_s=round(age, 2),
            mode=s.mode, mode_text=MODES.get(s.mode, f'未知({s.mode})'),
            enabled=s.enabled, error=s.error, load_kg=round(s.load, 3),
            joints=[round(v, 3) for v in s.joints], pose=[round(v, 3) for v in s.pose],
            drag_status=s.drag_status, digital_inputs=s.digital_inputs,
            digital_outputs=s.digital_outputs, command_id=s.current_command_id,
            user=s.user, tool=s.tool)
        return out


def gui_processes():
    pids = []
    for path in glob.glob('/proc/[0-9]*/cmdline'):
        try:
            with open(path, 'rb') as f:
                cmd = f.read().replace(b'\0', b' ').decode(errors='replace')
        except OSError:
            continue
        if 'control_gui.py' in cmd and 'python' in cmd:
            page = re.search(r'--page\s+(\S+)', cmd)
            pids.append(dict(pid=int(path.split('/')[2]), page=page[1] if page else 'main'))
    return pids


_gpu_cache = {'t': 0, 'v': []}


def gpu_info():
    if time.time() - _gpu_cache['t'] < 2:
        return _gpu_cache['v']
    rows = []
    if shutil.which('nvidia-smi'):
        try:
            out = subprocess.run(
                ['nvidia-smi', '--query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu',
                 '--format=csv,noheader,nounits'], capture_output=True, text=True, timeout=2).stdout
            for line in out.strip().splitlines():
                name, util, used, total, temp = [x.strip() for x in line.split(',')]
                rows.append(dict(name=name, util=float(util), mem_used=float(used),
                                 mem_total=float(total), temp=float(temp)))
        except Exception:
            pass
    _gpu_cache.update(t=time.time(), v=rows)
    return rows


def host_info():
    info = dict(hostname=socket.gethostname(), cpus=os.cpu_count())
    try:
        info['load'] = [round(x, 2) for x in os.getloadavg()]
    except OSError:
        pass
    try:
        mem = {}
        with open('/proc/meminfo') as f:
            for line in f:
                k, v = line.split(':')
                mem[k] = int(v.split()[0])
        info['mem_total_gb'] = round(mem['MemTotal'] / 1048576, 1)
        info['mem_used_gb'] = round((mem['MemTotal'] - mem['MemAvailable']) / 1048576, 1)
        with open('/proc/uptime') as f:
            info['uptime_s'] = int(float(f.read().split()[0]))
    except (OSError, KeyError, ValueError):
        pass
    info['gpus'] = gpu_info()
    return info


def latest_snapshot():
    dirs = sorted(d for d in glob.glob(os.path.join(CAPTURES, '*')) if os.path.isdir(d))
    for d in reversed(dirs):
        js = os.path.join(d, 'workbench.json')
        if not os.path.isfile(js):
            continue
        out = dict(name=os.path.basename(d), saved=os.path.getmtime(js),
                   has_png=os.path.isfile(os.path.join(d, 'workbench.png')))
        try:
            with open(js, encoding='utf-8') as f:
                data = json.load(f)
            robot = data.get('robot') or {}
            out.update(host=data.get('host'), backend=data.get('backend'),
                       simulate=data.get('simulate'), gripper=data.get('gripper'),
                       mode=robot.get('mode'), mode_text=MODES.get(robot.get('mode'), ''),
                       joints=robot.get('joints'), pose=robot.get('pose'),
                       enabled=robot.get('enabled'), error=robot.get('error'))
        except (OSError, ValueError) as exc:
            out['parse_error'] = str(exc)
        return out
    return None


def _clean(obj):
    if isinstance(obj, float) and not math.isfinite(obj):
        return None
    if isinstance(obj, dict):
        return {k: _clean(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_clean(v) for v in obj]
    return obj


class Handler(SimpleHTTPRequestHandler):
    monitor = None
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.mp4': 'video/mp4', '.js': 'text/javascript', '.json': 'application/json'}

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=STATIC, **kw)

    def log_message(self, fmt, *args):  # keep the console quiet except for errors
        if args and str(args[1])[:1] in '45':
            super().log_message(fmt, *args)

    def _json(self, payload):
        body = json.dumps(_clean(payload), ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == '/api/status':
            return self._json(dict(server_time=time.time(), robot=self.monitor.snapshot(),
                                   gui=gui_processes(), host=host_info(),
                                   snapshot=latest_snapshot()))
        if path == '/api/snapshot.png':
            snap = latest_snapshot()
            if not snap or not snap.get('has_png'):
                return self.send_error(HTTPStatus.NOT_FOUND, 'no snapshot')
            return self._send_file(os.path.join(CAPTURES, snap['name'], 'workbench.png'), 'image/png')
        return self._send_file(self.translate_path(self.path))

    def do_HEAD(self):
        self.do_GET()

    def _send_file(self, fpath, ctype=None):
        """Static files with HTTP Range support so videos can be seeked."""
        if os.path.isdir(fpath):
            fpath = os.path.join(fpath, 'index.html')
        if not os.path.isfile(fpath):
            return self.send_error(HTTPStatus.NOT_FOUND)
        size = os.path.getsize(fpath)
        ctype = ctype or self.guess_type(fpath)
        start, end = 0, size - 1
        rng = self.headers.get('Range')
        m = re.fullmatch(r'bytes=(\d*)-(\d*)', rng.strip()) if rng else None
        if m and (m[1] or m[2]):
            if m[1]:
                start = int(m[1])
                end = min(int(m[2]), size - 1) if m[2] else size - 1
            else:  # suffix range
                start = max(0, size - int(m[2]))
            if start > end or start >= size:
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self.send_header('Content-Range', f'bytes */{size}')
                self.end_headers()
                return
            self.send_response(HTTPStatus.PARTIAL_CONTENT)
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        else:
            self.send_response(HTTPStatus.OK)
        length = end - start + 1
        self.send_header('Content-Type', ctype)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(length))
        self.send_header('Cache-Control', 'no-cache' if ctype.startswith(('text/', 'image/png')) else 'max-age=3600')
        self.end_headers()
        if self.command == 'HEAD':
            return
        try:
            with open(fpath, 'rb') as f:
                f.seek(start)
                remaining = length
                while remaining > 0:
                    chunk = f.read(min(256 * 1024, remaining))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    remaining -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass  # browser cancelled a range request while seeking


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--bind', default='127.0.0.1')
    ap.add_argument('--port', type=int, default=8080)
    ap.add_argument('--robot-host', default='192.168.5.1',
                    help='controller IP for read-only 30004 feedback; "none" disables it')
    args = ap.parse_args()
    host = None if args.robot_host.lower() in ('', 'none', 'off') else args.robot_host
    Handler.monitor = FeedbackMonitor(host)
    server = ThreadingHTTPServer((args.bind, args.port), Handler)
    server.daemon_threads = True
    print(f'NOVA5 showcase: http://{args.bind}:{args.port}  (robot feedback: {host or "disabled"})')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()

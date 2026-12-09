import os
import subprocess
import tempfile
import time
import urllib.request
from PIL import Image

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
REPO_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 3917
BASE_URL = f"http://127.0.0.1:{PORT}"


def wait_for_server(url, timeout=12.0):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            time.sleep(0.3)
    raise RuntimeError(f"Server did not become ready at {url}")


def write_harness_html(path, tier):
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="{BASE_URL}/css/regaarder-shell.css?v=25">
  <style>
    body {{ margin: 0; background: #07080f; color: #f8fafc; font-family: Inter, sans-serif; }}
    #tpl-modal-preview-stage {{ width: 960px; height: 540px; margin: 40px auto; background: #141622; position: relative; border-radius: 12px; }}
  </style>
</head>
<body>
  <div id="tpl-modal-preview-stage"></div>
  <script>
    window.topCustomizerState = {{ currentTpl: {{ id: 'spatial-3d-motion-suite', title: 'Spatial 3D Motion Suite', tier: 'pro' }} }};
    window.duration = 84;
  </script>
  <script src="{BASE_URL}/js/regaarder-entitlements.js?v=1"></script>
  <script src="{BASE_URL}/js/regaarder-draft-watermark.js?v=3"></script>
  <script>
    window.addEventListener('DOMContentLoaded', () => {{
      if (window.RegaarderDraftMode) {{
        window.RegaarderDraftMode.sync();
        window.RegaarderDraftMode.openPlanInfoModal('{tier}');
      }}
    }});
  </script>
</body>
</html>"""
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)


def run_edge_screenshot(file_url, screenshot_path):
    cmd_shot = [
        EDGE_PATH,
        "--headless=new",
        "--disable-gpu",
        "--window-size=1440,900",
        f"--screenshot={screenshot_path}",
        file_url,
    ]
    subprocess.run(cmd_shot, check=True, timeout=20, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def analyze_screenshot(path):
    img = Image.open(path).convert("RGB")
    w, h = img.size
    assert (w, h) == (1440, 900), f"Unexpected screenshot size: {w}x{h}"

    purple_cta_hits = 0
    for y in range(460, 720, 4):
        for x in range(700, 1180, 6):
            r, g, b = img.getpixel((x, y))
            if b > 190 and r > 100 and g < 130:
                purple_cta_hits += 1

    return {
        "size": (w, h),
        "corner_rgb": img.getpixel((40, 40)),
        "center_rgb": img.getpixel((720, 450)),
        "purple_cta_hits": purple_cta_hits,
    }


def main():
    if not os.path.exists(EDGE_PATH):
        raise FileNotFoundError(f"Edge not found at {EDGE_PATH}")

    env = os.environ.copy()
    env["PORT"] = str(PORT)
    server_proc = subprocess.Popen(
        ["node", "server.js"],
        cwd=REPO_DIR,
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        wait_for_server(f"{BASE_URL}/api/pricing/plans")
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmpdir:
            passes = [
                ("Pass 1 (Creator Plan Modal + Stage Watermark)", "creator"),
                ("Pass 2 (Pro Plan Modal + Stage Watermark)", "pro"),
            ]
            for idx, (label, tier) in enumerate(passes):
                html_path = os.path.join(tmpdir, f"pass_{idx}.html")
                shot_path = os.path.join(tmpdir, f"pass_{idx}.png")
                write_harness_html(html_path, tier)
                file_url = "file:///" + html_path.replace("\\", "/")

                run_edge_screenshot(file_url, shot_path)
                metrics = analyze_screenshot(shot_path)
                assert metrics["purple_cta_hits"] > 20, f"{label}: expected purple CTA button, got {metrics['purple_cta_hits']}"
                print(f"{label} PASSED: metrics={metrics}", flush=True)

        print("ALL 2-PASS PYTHON VISUAL REFERENCE CHECKS PASSED!", flush=True)
    finally:
        server_proc.terminate()
        try:
            server_proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server_proc.kill()


if __name__ == "__main__":
    main()

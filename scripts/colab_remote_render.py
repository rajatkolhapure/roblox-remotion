"""Runs inside the Google Colab T4 GPU VM via `colab exec -f scripts/colab_remote_render.py`."""
import os
import shutil
import subprocess

REPO_URL = "https://github.com/rajatkolhapure/roblox-remotion.git"


def run(cmd: str, check: bool = True, cwd: str | None = None) -> subprocess.CompletedProcess:
    print(f"+ {cmd}", flush=True)
    proc = subprocess.Popen(
        cmd,
        shell=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        cwd=cwd,
    )
    assert proc.stdout is not None
    for line in proc.stdout:
        print(line, end="", flush=True)
    rc = proc.wait()
    if check and rc != 0:
        raise RuntimeError(f"Command failed ({rc}): {cmd}")
    return subprocess.CompletedProcess(cmd, rc)


def main() -> None:
    if os.path.isdir("/content"):
        os.chdir("/content")
    print(f"Working directory: {os.getcwd()}", flush=True)

    # 1. Locate uploaded daily-inputs.tar.gz (<2 MB)
    inputs_candidates = [
        "daily-inputs.tar.gz",
        "/content/daily-inputs.tar.gz",
        "/root/daily-inputs.tar.gz",
    ]
    inputs_path = next((p for p in inputs_candidates if os.path.exists(p)), None)
    if not inputs_path:
        raise FileNotFoundError(
            f"daily-inputs.tar.gz not found in {inputs_candidates}; cwd={os.getcwd()}"
        )

    # 2. Clone public repo fast at Google datacenter speed
    repo_dir = "/content/roblox-remotion" if os.path.isdir("/content") else os.path.abspath("roblox-remotion")
    if os.path.exists(repo_dir):
        shutil.rmtree(repo_dir)
    run(f"git clone --depth 1 {REPO_URL} {repo_dir}")

    # 3. Extract generated story, cues, storyboard, and wav into cloned repo
    run(f"tar -xzf {os.path.abspath(inputs_path)} -C {repo_dir}")

    # 4. Ensure Node.js 20+ is installed
    node_ok = subprocess.run("node -v", shell=True, capture_output=True, text=True)
    if node_ok.returncode != 0 or not node_ok.stdout.strip().startswith(("v20.", "v22.")):
        run("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs")

    # 5. Ensure Chromium + GPU/EGL system dependencies + ffmpeg are installed
    run(
        "apt-get update -qq && "
        "PKGS='ffmpeg libnss3 libnspr4 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 "
        "libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libegl1 libgles2'; "
        "for p in libasound2 libatk1.0-0 libatk-bridge2.0-0 libcups2; do "
        "if apt-cache show ${p}t64 >/dev/null 2>&1; then PKGS=\"$PKGS ${p}t64\"; else PKGS=\"$PKGS $p\"; fi; "
        "done; "
        "DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends $PKGS"
    )

    # 6. Install npm deps & Remotion headless browser inside cloned repo
    run("npm ci --no-audit --no-fund", cwd=repo_dir)
    run("npx remotion browser ensure", cwd=repo_dir)

    # 7. Render using Colab T4 GPU (angle-egl), with swangle fallback if needed
    os.makedirs(os.path.join(repo_dir, "out"), exist_ok=True)
    gpu_cmd = (
        "npx remotion render DynamicStoryShort out/dynamic-story.mp4 "
        "--gl=angle-egl --concurrency=2 --crf=19"
    )
    res = run(gpu_cmd, check=False, cwd=repo_dir)
    if res.returncode != 0:
        print("angle-egl failed; falling back to swangle...", flush=True)
        run(
            "npx remotion render DynamicStoryShort out/dynamic-story.mp4 "
            '--gl=swangle --chromium-flags=\'{"enable-unsafe-swiftshader":true}\' '
            "--scale=0.5 --concurrency=2 --crf=21",
            cwd=repo_dir,
        )
        src_mp4 = os.path.join(repo_dir, "out", "dynamic-story.mp4")
        tmp_mp4 = os.path.join(repo_dir, "out", "dynamic-story-540.mp4")
        shutil.move(src_mp4, tmp_mp4)
        run(
            'ffmpeg -y -i out/dynamic-story-540.mp4 -vf "scale=1080:1920:flags=lanczos" '
            "-c:v libx264 -preset veryfast -crf 20 -c:a copy out/dynamic-story.mp4",
            cwd=repo_dir,
        )

    out_mp4 = os.path.join(repo_dir, "out", "dynamic-story.mp4")
    if not os.path.exists(out_mp4) or os.path.getsize(out_mp4) == 0:
        raise RuntimeError("Rendered out/dynamic-story.mp4 is missing or empty")

    # Copy to /content/out/dynamic-story.mp4 for colab download
    os.makedirs("out", exist_ok=True)
    shutil.copy2(out_mp4, "out/dynamic-story.mp4")
    size_mb = os.path.getsize("out/dynamic-story.mp4") / (1024 * 1024)
    print(f"Colab render complete: {os.path.abspath('out/dynamic-story.mp4')} ({size_mb:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()

"""Quick 20-frame GPU benchmark on Colab T4."""
import os
import shutil
import subprocess
import time

REPO_URL = "https://github.com/rajatkolhapure/roblox-remotion.git"


def run(cmd: str, check: bool = True, cwd: str | None = None) -> tuple[int, float]:
    print(f"+ {cmd}", flush=True)
    t0 = time.time()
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
    dt = time.time() - t0
    if check and rc != 0:
        raise RuntimeError(f"Command failed ({rc}): {cmd}")
    return rc, dt


def main() -> None:
    if os.path.isdir("/content"):
        os.chdir("/content")
    run("nvidia-smi", check=False)

    repo_dir = "/content/roblox-remotion"
    if os.path.exists(repo_dir):
        shutil.rmtree(repo_dir)
    run(f"git clone --depth 1 {REPO_URL} {repo_dir}")
    run(f"tar -xzf /content/daily-inputs.tar.gz -C {repo_dir}")

    node_ok = subprocess.run("node -v", shell=True, capture_output=True, text=True)
    if node_ok.returncode != 0 or not node_ok.stdout.strip().startswith(("v20.", "v22.")):
        run("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs")

    run(
        "apt-get update -qq && "
        "PKGS='ffmpeg libnss3 libnspr4 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 "
        "libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libegl1 libgles2 libvulkan1'; "
        "for p in libasound2 libatk1.0-0 libatk-bridge2.0-0 libcups2; do "
        "if apt-cache show ${p}t64 >/dev/null 2>&1; then PKGS=\"$PKGS ${p}t64\"; else PKGS=\"$PKGS $p\"; fi; "
        "done; "
        "DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends $PKGS"
    )

    run("npm ci --no-audit --no-fund", cwd=repo_dir)
    run("npx remotion browser ensure", cwd=repo_dir)
    os.makedirs(os.path.join(repo_dir, "out"), exist_ok=True)

    for gl_flag in ["--gl=vulkan", "--gl=angle-egl"]:
        print(f"\n=== BENCHMARKING {gl_flag} (20 frames: 0-19) ===", flush=True)
        rc, dt = run(
            f"npx remotion render DynamicStoryShort out/bench.mp4 {gl_flag} --frames=0-19 --concurrency=2 --crf=20",
            check=False,
            cwd=repo_dir,
        )
        print(f"RESULT {gl_flag}: rc={rc}, elapsed={dt:.1f}s", flush=True)


if __name__ == "__main__":
    main()

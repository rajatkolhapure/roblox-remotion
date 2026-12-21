import base64
import json
import os
import subprocess
import sys

def run_gh(args, json_data=None):
    cmd = ['gh', 'api'] + args
    if json_data is not None:
        cmd.extend(['--input', '-'])
        input_str = json.dumps(json_data)
    else:
        input_str = None
    res = subprocess.run(cmd, input=input_str, text=True, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"gh api error: {res.stderr.strip()}")
    return json.loads(res.stdout) if res.stdout.strip() else {}

def push_files(file_paths, commit_message, branch='main'):
    import glob
    expanded = []
    for p in file_paths:
        matched = glob.glob(p)
        if matched:
            expanded.extend(matched)
        elif os.path.exists(p):
            expanded.append(p)
        else:
            print(f"Skipping non-existent path: {p}")
    
    if not expanded:
        print("No files to push!")
        return

    print(f"Pushing {len(expanded)} files to {branch} with message: {commit_message}")
    
    # 1. Get current ref
    ref_data = run_gh([f"/repos/rajatkolhapure/roblox-remotion/git/ref/heads/{branch}"])
    parent_sha = ref_data['object']['sha']
    
    # Get base tree sha
    commit_data = run_gh([f"/repos/rajatkolhapure/roblox-remotion/git/commits/{parent_sha}"])
    base_tree_sha = commit_data['tree']['sha']
    
    tree_items = []
    for fpath in expanded:
        if not os.path.exists(fpath):
            print(f"Skipping missing file: {fpath}")
            continue
        rel_path = os.path.relpath(fpath, os.getcwd()).replace('\\', '/')
        
        # Read file as bytes
        with open(fpath, 'rb') as f:
            data = f.read()
        
        # Determine if binary
        try:
            content_str = data.decode('utf-8')
            blob = run_gh(['--method', 'POST', '/repos/rajatkolhapure/roblox-remotion/git/blobs'], {
                'content': content_str,
                'encoding': 'utf-8'
            })
        except UnicodeDecodeError:
            b64_str = base64.b64encode(data).decode('ascii')
            blob = run_gh(['--method', 'POST', '/repos/rajatkolhapure/roblox-remotion/git/blobs'], {
                'content': b64_str,
                'encoding': 'base64'
            })
        
        blob_sha = blob['sha']
        print(f"  Uploaded blob for {rel_path} -> {blob_sha}")
        
        tree_items.append({
            'path': rel_path,
            'mode': '100644',
            'type': 'blob',
            'sha': blob_sha
        })
    
    # 2. Create tree
    tree = run_gh(['--method', 'POST', '/repos/rajatkolhapure/roblox-remotion/git/trees'], {
        'base_tree': base_tree_sha,
        'tree': tree_items
    })
    new_tree_sha = tree['sha']
    print(f"Created tree: {new_tree_sha}")
    
    # 3. Create commit
    commit = run_gh(['--method', 'POST', '/repos/rajatkolhapure/roblox-remotion/git/commits'], {
        'message': commit_message,
        'tree': new_tree_sha,
        'parents': [parent_sha]
    })
    new_commit_sha = commit['sha']
    print(f"Created commit: {new_commit_sha}")
    
    # 4. Update branch ref
    updated_ref = run_gh(['--method', 'PATCH', f"/repos/rajatkolhapure/roblox-remotion/git/refs/heads/{branch}"], {
        'sha': new_commit_sha
    })
    print(f"Updated {branch} ref to: {updated_ref['object']['sha']}")
    
    # 5. Sync local git tracking
    subprocess.run(['git', 'fetch', 'origin', branch], check=True)
    subprocess.run(['git', 'reset', '--hard', f"origin/{branch}"], check=True)
    print("Local working directory cleanly synced!")

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python3 scripts/gh_push_to_main.py <commit_message> <file1> [file2...]")
        sys.exit(1)
    msg = sys.argv[1]
    files = sys.argv[2:]
    push_files(files, msg)

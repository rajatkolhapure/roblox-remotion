// finds ffmpeg and the headless browser on this computer (setup.mjs installs what is missing)
import fs from"fs";import path from"path";import os from"os";import{execFileSync}from"child_process";import{createRequire}from"module";
const here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,"$1")),rq=createRequire(import.meta.url);export const DIR=decodeURIComponent(here);
const works=x=>{try{execFileSync(x,["-version"],{stdio:"ignore"});return true}catch{return false}};
export const ffmpeg=()=>{if(process.env.FFMPEG)return process.env.FFMPEG;if(works("ffmpeg"))return"ffmpeg";try{const f=rq("ffmpeg-static");if(f&&works(f))return f}catch{}return null};
const walk=(d,n=6)=>{if(n<0||!fs.existsSync(d))return null;for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){const r=walk(p,n-1);if(r)return r}else if(/^chrome-headless-shell(\.exe)?$/.test(e.name))return p}return null};
export const browser=()=>process.env.SHELL_EXE||walk(path.join(DIR,"chrome"))||null;
export const gpuArgs=()=>process.env.CPU?["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--no-sandbox"]:[os.platform()==="win32"?"--use-angle=d3d11":os.platform()==="darwin"?"--use-angle=metal":"--use-angle=vulkan","--enable-gpu","--ignore-gpu-blocklist","--no-sandbox","--force_high_performance_gpu"];

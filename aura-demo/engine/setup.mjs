// node setup.mjs   run once: packages, browser, ffmpeg (only if missing), all 3D shapes. About 1-3 minutes
import fs from"fs";import{execSync}from"child_process";const run=c=>{console.log(">",c);execSync(c,{stdio:"inherit"})};
if(+process.versions.node.split(".")[0]<20){console.log("Node 20 or newer is needed (this is "+process.versions.node+"). Get it from nodejs.org");process.exit(1)}
if(!fs.existsSync("node_modules/three")||!fs.existsSync("node_modules/puppeteer-core"))run("npm install --no-audit --no-fund");
const{ffmpeg,browser}=await import("./tools.mjs");if(!ffmpeg())run("npm install --no-audit --no-fund ffmpeg-static");if(!browser())run("npx --yes @puppeteer/browsers install chrome-headless-shell@stable --path ./chrome");
fs.mkdirSync("out",{recursive:true});fs.mkdirSync("bake",{recursive:true});run("node bake.mjs");
console.log("ffmpeg:",ffmpeg()??"MISSING","\nbrowser:",browser()??"MISSING","\nshapes:",fs.readdirSync("bake").filter(f=>f.endsWith(".bin")).length,"\nTest picture: S=.4 Q=.8 node render.mjs still out/test 1.2 6.9");

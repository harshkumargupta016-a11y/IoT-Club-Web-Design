import { spawn } from "node:child_process";
import path from "node:path";

const children = [];

function spawnProcess(label, command, args) {
  const proc = spawn(command, args, {
    stdio: "inherit",
    shell: false,
    env: process.env,
  });
  proc.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });
  children.push(proc);
  return proc;
}

const nodeBin = process.execPath;
const viteBin = path.resolve("node_modules", "vite", "bin", "vite.js");

spawnProcess("API", nodeBin, ["--watch", "server/server.js"]);
spawnProcess("WEB", nodeBin, [viteBin]);

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

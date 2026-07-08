#!/usr/bin/env node
import { existsSync, mkdirSync, writeFileSync } from "node:fs"
import { spawnSync } from "node:child_process"

function usage() {
  console.error(`Usage:
  npm run deploy:pgs -- --project my-wiki

Options:
  --project <name>  Required pgs project name.
  --host <host>     SSH host. Default: pgs.sh.
  --skip-build      Deploy existing public/ without running Quartz build first.
`)
}

function parseArgs(argv) {
  const args = { host: "pgs.sh" }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "--skip-build") {
      args.skipBuild = true
    } else if (arg.startsWith("--")) {
      const key = arg.slice(2)
      const value = argv[++i]
      if (!value || value.startsWith("--")) {
        throw new Error(`Missing value for ${arg}`)
      }
      args[key] = value
    } else {
      throw new Error(`Unknown argument: ${arg}`)
    }
  }
  return args
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: process.platform === "win32" })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

try {
  const args = parseArgs(process.argv.slice(2))
  if (!args.project) {
    usage()
    process.exit(1)
  }

  if (!args.skipBuild) {
    run("node", ["quartz/bootstrap-cli.mjs", "build"])
  }

  if (!existsSync("public")) {
    throw new Error("public/ does not exist. Build the site before deploying.")
  }

  mkdirSync("public", { recursive: true })
  writeFileSync("public/_pgs_ignore", "# pgs.sh should publish generated Quartz files only\n", "utf8")
  writeFileSync(
    "public/_headers",
    "/*\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n",
    "utf8",
  )

  run("rsync", ["--delete", "-rv", "public/", `${args.host}:/${args.project}/`])
} catch (error) {
  console.error(error.message)
  process.exit(1)
}

#!/usr/bin/env node
import { existsSync, readdirSync } from "node:fs"
import { spawnSync } from "node:child_process"

function usage() {
  console.error(`Usage:
  npm run new-wiki -- --title "My Wiki" --base-url user-project.pgs.sh
  npm run new-wiki -- --title "My Wiki" --pgs-user user --pgs-project project

Options:
  --title <text>          Quartz page title.
  --base-url <host>       Public host without protocol. Required unless --pgs-user and --pgs-project are set.
  --pgs-user <name>       pico/pgs username used to derive <user>-<project>.pgs.sh.
  --pgs-project <name>    pgs project name used to derive <user>-<project>.pgs.sh.
  --template <name>       Quartz template: default, obsidian, ttrpg, or blog. Default: obsidian.
  --links <mode>          Link mode: shortest, absolute, or relative. Default: shortest.
  --force                 Allow replacing existing content during Quartz create.
`)
}

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "--force") {
      args.force = true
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

function ensureGitRepository() {
  const result = spawnSync("git", ["rev-parse", "--is-inside-work-tree"], {
    encoding: "utf8",
    shell: process.platform === "win32",
  })
  if (result.status === 0 && result.stdout.trim() === "true") return
  run("git", ["init"])
}

function contentHasUserFiles() {
  if (!existsSync("content")) return false
  return readdirSync("content").some((entry) => entry !== ".gitkeep")
}

try {
  const args = parseArgs(process.argv.slice(2))
  const title = args.title
  const template = args.template ?? "obsidian"
  const links = args.links ?? "shortest"
  const baseUrl =
    args["base-url"] ?? (args["pgs-user"] && args["pgs-project"]
      ? `${args["pgs-user"]}-${args["pgs-project"]}.pgs.sh`
      : undefined)

  if (!title || !baseUrl) {
    usage()
    process.exit(1)
  }

  if (contentHasUserFiles() && !args.force) {
    throw new Error("content/ already contains files. Re-run with --force to let Quartz replace it.")
  }

  ensureGitRepository()

  run("node", [
    "quartz/bootstrap-cli.mjs",
    "create",
    "--strategy",
    "new",
    "--template",
    template,
    "--links",
    links,
    "--base-url",
    baseUrl,
  ])

  run("node", ["scripts/set-site-title.mjs", title])
} catch (error) {
  console.error(error.message)
  process.exit(1)
}

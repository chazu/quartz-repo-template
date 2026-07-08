#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs"
import YAML from "yaml"

const title = process.argv.slice(2).join(" ").trim()
if (!title) {
  console.error("Usage: node scripts/set-site-title.mjs \"Site Title\"")
  process.exit(1)
}

const path = "quartz.config.yaml"
const config = YAML.parse(readFileSync(path, "utf8"))
config.configuration ??= {}
config.configuration.pageTitle = title

for (const plugin of config.plugins ?? []) {
  const source = typeof plugin.source === "string" ? plugin.source : plugin.source?.repo
  if (source?.includes("og-image")) {
    plugin.enabled = false
  }
}

writeFileSync(path, YAML.stringify(config), "utf8")

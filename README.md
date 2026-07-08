# Quartz pgs.sh Template

Template repository for agent-created Quartz wikis that deploy to [pgs.sh](https://pgs.sh/).

It vendors the current Quartz v5 source from [jackyzha0/quartz](https://github.com/jackyzha0/quartz) and adds non-interactive scripts an assistant can run after cloning.

## Requirements

- Node.js 22+
- npm 10.9.2+
- `rsync`
- SSH access to `pgs.sh`

## Agent Workflow

```sh
npm ci
npm run new-wiki -- --title "My Wiki" --pgs-user <pgs-user> --pgs-project <project>
npm run preview
npm run deploy:pgs -- --project <project>
```

Use `--base-url <host-without-https>` instead of `--pgs-user/--pgs-project` when deploying behind a custom domain.

## Content

Write notes in `content/`. Quartz supports Obsidian-style Markdown, wikilinks, backlinks, graph view, search, and folder pages through the default `obsidian` initializer used by this template.

The initializer disables Quartz's generated Open Graph image plugin by default so builds do not depend on fetching remote font files. Re-enable `github:quartz-community/og-image` in `quartz.config.yaml` if you want generated social images.

## Deployment

`npm run deploy:pgs -- --project <project>` runs the local Quartz build, writes pgs metadata files into `public/`, then uploads with:

```sh
rsync --delete -rv public/ pgs.sh:/<project>/
```

pgs.sh creates projects on first upload and serves them at `https://<pgs-user>-<project>.pgs.sh`.

## Useful Commands

```sh
npm run build
npm run preview
npm run install-plugins
npm run quartz -- --help
npm run deploy:pgs -- --project <project> --skip-build
```

## Upstream Quartz

Quartz documentation: <https://quartz.jzhao.xyz/>

To update the vendored Quartz source later, pull from upstream carefully and preserve the template-specific files in `scripts/`, `README.md`, and `AGENTS.md`.

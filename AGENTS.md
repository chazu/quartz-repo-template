# Agent Instructions

This repository is a Quartz v5 template for creating public wikis and deploying them to pgs.sh.

## Create a New Wiki

1. Install dependencies with `npm ci`.
2. Initialize a new wiki non-interactively:

   ```sh
   npm run new-wiki -- --title "My Wiki" --pgs-user <pgs-user> --pgs-project <project>
   ```

   If the final hostname is already known, use:

   ```sh
   npm run new-wiki -- --title "My Wiki" --base-url <host-without-https>
   ```

3. Add Markdown notes under `content/`.
4. Preview locally with `npm run preview`.
5. Deploy with:

   ```sh
   npm run deploy:pgs -- --project <project>
   ```

## Notes

- Quartz requires Node 22 or newer and npm 10.9.2 or newer.
- pgs.sh identifies the user by SSH key. Make sure the deploying machine has a working SSH key registered with pico.sh/pgs.sh.
- The deploy script publishes only `public/`, after running the local Quartz build.
- If plugin configuration changes, run `npm run install-plugins` before building.
- Keep private notes out of `content/`; pgs.sh serves uploaded files publicly by default.

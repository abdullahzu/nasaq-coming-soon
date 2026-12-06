# NASAQ Email Studio

The composer is served at `/ET` and `/ET/`. Readers can select an original bilingual template or start from a new topic. Editable drafts, local saved templates and the portable AI brief work without a configured model service.

## Use and resume a run

The composer leads the writer through scenario selection, fact entry and final review. Open `/ET#runs` to start a separate build run or import its portable JSON. The last checkpoint records the stage, substep, evidence and exact next action. The embedded prompt remains pinned to the edition used when the run started. Browser storage is per device. A portable export restores the run on another device or in a new chat. Existing backup histories are preserved when two copies diverge.

Select a backup folder for automatic, versioned files on browsers that support folder access. Each successful file write is verified by reading it back. A desktop-synced folder can carry these files to the owner's cloud service. The website reports local verification only. Other browsers can download the same portable JSON.

A coding agent can maintain the same run record from a private directory outside the website checkout. Examples from the repository root:

```sh
node scripts/et-run.mjs start /private/et-runs ET-example "Distributor onboarding"
node scripts/et-run.mjs record /private/et-runs ET-example /private/fields.json
node scripts/et-run.mjs resume /private/et-runs ET-example
node scripts/et-run.mjs import /private/et-runs /private/downloaded-backup.json
```

Each new record includes the full pinned prompt and history. A fields file supplies `stage`, `substep`, `status`, `notes`, `evidence` and `nextAction`. Intermediate completion records need evidence. Record the next stage as active to continue. The optional `eventId` makes retries replay-safe, and `previousCheckpointId` rejects a stale edit. Resume reports the exact saved path and command. Mirror each new numbered file to the authorized private backup folder and include the working files identified in its evidence. Publish website changes through the normal review and release process.

## Maintain the catalog

Edit `catalog.json` to add a scenario. Choose a unique ID, business pack, topic and message model. Supply English and Arabic subjects and bodies, search keywords and a list of input fields. Use `{{key}}` consistently across both languages. Keep examples fictional. Entries represent distinct business needs. Greeting, signature and subject reference are added by the editor.

The `predev` and `prebuild` scripts assemble the editor with its catalog and refinement client into `public/ET/index.html`. Run `node scripts/build-email-studio.mjs` to produce a portable single-file copy. Run `npm run verify` to check the entire website, the Worker routing and its deployment configuration.

The web editor saves personal template edits to local browser storage. Sharing new default templates with all visitors requires a reviewed catalog change. Drafts and saved personal templates are never published by the editor.

## Optional hosted AI

The public editor can prepare an editing brief and preview a revision pasted back from the user's chosen assistant. The direct provider route is disabled by default. To operate it for an authorized team, protect `/ET/api/refine` with Cloudflare Access and configure these bindings on the existing Worker.

| Setting | Value |
| --- | --- |
| AI | Workers AI binding |
| ET_QUOTA | D1 database binding |
| ET_ACCESS_ISSUER | Full HTTPS origin for the Access team |
| ET_ACCESS_AUD | Audience tag for the protected application |
| ET_AI_ENABLED | Set to `true` when ready |

Create the quota table before enabling hosted requests.

```sql
CREATE TABLE IF NOT EXISTS et_ai_quota (
  principal TEXT PRIMARY KEY,
  hour INTEGER NOT NULL,
  used INTEGER NOT NULL CHECK (used >= 0)
);
```

The handler permits twelve attempts per signed-in user per UTC clock hour. The editor transmits the current subject, body, language and instruction only when the user chooses hosted refinement. It shows a candidate revision for review before applying it. Test account access, quota behavior and a fictional draft before enabling the hosted option for a team.

[Cloudflare Workers AI bindings](https://developers.cloudflare.com/workers-ai/configuration/bindings/) · [Access token validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) · [D1](https://developers.cloudflare.com/d1/worker-api/prepared-statements/)

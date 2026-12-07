# Email Studio V3 development plan

Start a new development run from Batch 05, revision 66e4ccb6293fe499b9c30d54449edcead0182b63. The released catalog contains 181 bilingual families, 14 business packs and eight message models. The long-term editorial target is 1,200 distinct families. Each English/Arabic pair counts once. Run the count again when changing the base revision.

## First branch increment

The composer opens at `/ET` or `/ET/`. Use **Find a scenario** to enter English, Arabic or an exact catalog ID. Narrow the results by pack, topic and model, choose one of up to three results, then use the existing facts and review steps. For a search miss, select **Write my own topic**. Family suggestions use the public catalog locally. Topic labels retain the catalog wording. The language toggle localizes the finder. The original composer controls the draft language. Download the public V3 master prompt from a new run. A restored run retains its own edition.

Try `ss-drawing`, a quotation follow-up, or an Arabic search for a supplier payment. Try an unrelated subject and carry the query into a custom draft. Test changes with an edited draft open. Offer the writer a way to retain their edit before switching. Build with `node scripts/build-email-studio.mjs`. The generated portable file is `public/ET/index.html`.

## Stage 2 benchmark edition 3.1

Open the Stage 2 route planner in Build runs. No saved run is required to browse. The initial benchmark register contained 44 routes and 12 writing methods. The current branch register below expands coverage to 64 routes. Search a route ID or a phrase in English or Arabic. Each card identifies its nearest released family, a decision owner, the supporting facts and what happens next. Open **Compare published template** in the card to read the actual approved English and Arabic subjects and bodies with their field placeholders.

| Lane | Routes | Prospective new | Extend | Reuse |
| --- | ---: | ---: | ---: | ---: |
| Sales and customer success | 12 | 6 | 3 | 3 |
| Marketing and retention | 12 | 8 | 2 | 2 |
| Operations and service | 12 | 6 | 3 | 3 |
| Cross-functional approvals | 8 | 5 | 1 | 2 |
| Initial benchmark total | 44 | 25 | 9 | 10 |

The initial benchmark identified 25 prospective families. Publishing all 25 after duplicate, evidence and language checks would bring that cohort’s 181-family baseline to 206. The ten reuses improve findability and the nine extensions change an existing decision path. Neither adds to the family count. The 1,200 goal leaves 1,019 additional distinct families at the current published baseline. Contributions to that goal are counted only at release.

Use the assistant commands `ET BENCHMARK`, `ET MAP`, `ET WRITE VARIANTS` and `ET RANK` in the embedded master prompt. To find the complete plan register see [planning-routes.json](planning-routes.json). New scenarios stay in planning until reviewed. The branch’s approved composer still has 181 families.

### Current branch planning register

The branch planner contains 64 decisions across eight lanes. The 20 discovery cards below add eight candidates, ten extensions and two reuses to the initial 44. All eight lanes use the same 12 writing methods. The approved composer contains 181 bilingual families. The pinned 3.1 master prompt preserves the 44-route register that accompanied that edition.

| Newly added lane | Planning IDs | Cards | Candidate | Extend | Reuse |
| --- | --- | ---: | ---: | ---: | ---: |
| Bilingual authoring | A01–A05 | 5 | 2 | 2 | 1 |
| Engineering and procurement | E01–E05 | 5 | 4 | 1 | 0 |
| Shared inbox and scheduling | I01–I05 | 5 | 0 | 5 | 0 |
| Transactional events | T01–T05 | 5 | 2 | 2 | 1 |
| Discovery increment | Four new lanes | 20 | 8 | 10 | 2 |
| Current branch total | All eight lanes | 64 | 33 | 19 | 12 |

Search in English or Arabic, open the planning card, and compare its nearest approved template. For example, E01 asks the RFI manager to designate a governing response when consultants disagree. I02 checks whether a second shared-inbox reply is necessary, and T01 checks whether a repeated event represents the same payment posting. Each card identifies the reader, required evidence, next action, decision when evidence is missing, and source. A verified planning classification grants no authority to issue a document or release goods. Publishing all 33 distinct candidates after editorial review would bring the current 181-family baseline to 214. Extensions and reuses add zero to this count.

### Which practices informed the expansion

| Benchmark | Practice adapted for Email Studio |
| --- | --- |
| [HubSpot](https://knowledge.hubspot.com/sequences/unenroll-from-sequence) and [Gainsight](https://support.gainsight.com/docs/success-plan-faqs) | End a follow-up when the reader replies or a meeting is booked. Track the owner and agreed customer outcome after the sale. |
| [Klaviyo](https://help.klaviyo.com/hc/en-us/articles/115003872251) and [Mailchimp](https://mailchimp.com/help/create-ab-tests/) | Tie a restock notice to the requested variant. For a campaign comparison, vary a single copy element. |
| [Zendesk](https://support.zendesk.com/hc/en-us/articles/4408832783642-Building-macro-action-statements) and [Statuspage](https://support.atlassian.com/statuspage/docs/create-an-incident/) | Separate internal assignment, customer-facing status, partial recovery and resolution. |
| [Asana](https://help.asana.com/s/article/giving-feedback-and-approvals?language=en_US) and [Jira Service Management](https://support.atlassian.com/jira-service-management-cloud/docs/what-are-approvals/) | Route revisions to their owners and require a recorded approval to advance the workflow. |
| [Really Good Emails](https://reallygoodemails.com/templates) and [Litmus](https://www.litmus.com/blog/litmus-101-a-how-to-on-previews-pre-send-checks) | Offer multiple discovery categories and inspect a campaign proof with Arabic, links and mobile rendering. |

### Retrieval pilot and decision

The 24 supported original EN/AR sentence requests focused on payment versus release, stock reassignment versus collection, and service intake versus repair authorization. Six other queries deliberately fell outside the catalog. The v3.0 metadata finder returned no results on any of the thirty. BM25 with bilingual bodies and a 50% term gate retrieved 5 of 24 in the top three. Removing the gate, tested as a follow-up diagnostic, found 20 of 24 in the top three and returned incorrect suggestions on all six controls. Keep automated selection disabled for the diagnostic. Compare a clarification step with an independently calibrated confidence threshold on new queries before changing the approved finder.

## Proposed next increments

| Pilot window | Owner | Product change | Acceptance evidence |
| --- | --- | --- | --- |
| Week 1 | Product and operations | Benchmark the released search. Keep a private source register and neutral intent cards for all candidates considered for promotion. | Trace every source to a disposition. Keep possible matches and documented lineage separate. |
| Weeks 2–3 | Creative development and QA | Enrich discovery with audience, transaction state, prerequisites, a reason for each suggestion and a discriminating question. Separate requests with different recipients or authority. | Test select, clarify, split, hold and custom outcomes. An unmatched query and edited wording survive route changes. |
| Weeks 3–4 | Sales, marketing, English and Arabic editors | Review the highest-cost wrong decisions. Write original bilingual families in batches of up to 25. Add candidate relations, eligibility predicates and successor states to the catalog through a backwards-compatible extension. | A new ID has a distinct trigger, reader decision or required facts. Old IDs, saved variants and localized placeholders still resolve. |
| Weeks 5–6 | AI developer and content leads | Trial structured extraction and optional semantic retrieval against the local baseline. Compare alternate openings or subjects for eligible campaigns. Present the original and revisions for human selection. | Preserve values and roles, source status and authority in both languages. Measure by language and audience. Recover from a timeout, an unavailable provider or an invalid response. |
| Weeks 7–8 | QA, product and release | Run paired user tasks and a blind editorial comparison. Record defects, verified revision, rollout decision and rollback. | Exercise the regular verify and browser suites, old-backup restore, missing facts, EN/AR copy and TXT export. Production release follows its separate authorization and verification process. |

These are planning estimates. Workstreams may overlap.

## Example decisions

- A buyer asks to move reserved stock between orders. Start with `br-v2-stock-transfer`. Verify the identified orders, units per set and allocation authority before collection.
- A payment is disputed and the buyer requests dispatch. Route reconciliation and the release decision separately. Applying a transfer to an invoice does not establish that Finance authorized shipping.
- A dealer wants a demo after an event and asks to stop receiving campaigns. Answer the individual request. Carry the marketing preference into the campaign path.
- A signed drawing is pending for one line of a custom order. Separate that line from released lines. Keep the revision, decision owner and state bound together.
- A campaign offers an approved 15-minute layout review. Test a question-led subject against an action-led one. Both variants preserve the audience, offer and requested reply. Record qualified replies per delivered message over a fixed window.

## Proposed evaluation gates

Measure first-choice and top-three accuracy on thread-disjoint eligible cases. Start with at least 100 single-intent cases per language, plus critical, mixed-intent and abstention cases reported separately. Proposed thresholds are 90% top-one and 95% top-three for each language. Measure clarification quality, false holds, time to accepted draft, cost and latency. Require zero unsupported critical commitments and complete role/value parity on the critical bilingual suite. Keep counts, denominators and reviewer disagreements. The test thresholds are pilot goals.

The optional AI path accepts current facts and an eligible family. Source documents, customer details, private identifiers and unfinished families stay in the authorized private workspace. Hold or ask when a missing fact changes the outcome. A model can offer wording. The writer reviews the draft. Only an authorized business record can establish a payment, shipment, permission or approval.

[Released baseline](https://github.com/abdullahzu/nasaq-coming-soon/commit/66e4ccb6293fe499b9c30d54449edcead0182b63) · [Workflow design](https://www.anthropic.com/research/building-effective-agents) · [AI evaluation](https://developers.openai.com/api/docs/guides/evaluation-best-practices) · [Arabic mixed-direction markup](https://www.w3.org/International/articles/inline-bidi-markup/)

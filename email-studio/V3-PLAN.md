# Email Studio V3 development plan

Start a new development run from Batch 05, revision 66e4ccb6293fe499b9c30d54449edcead0182b63. The released catalog contains 181 bilingual families, 14 business packs and eight message models. The long-term editorial target is 1,200 distinct families. Each English/Arabic pair counts once. Run the count again when changing the base revision.

## First branch increment

The composer opens at `/ET` or `/ET/`. Use **Find a scenario** to enter English, Arabic or an exact catalog ID. Narrow the results by pack, topic and model, choose one of up to three results, then use the existing facts and review steps. For a search miss, select **Write my own topic**. Family suggestions use the public catalog locally. Topic labels retain the catalog wording. The language toggle localizes the finder. The original composer controls the draft language. Download the public V3 master prompt from a new run. A restored run retains its own edition.

Try `ss-drawing`, a quotation follow-up, or an Arabic search for a supplier payment. Try an unrelated subject and carry the query into a custom draft. Test changes with an edited draft open. Offer the writer a way to retain their edit before switching. Build with `node scripts/build-email-studio.mjs`. The generated portable file is `public/ET/index.html`.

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

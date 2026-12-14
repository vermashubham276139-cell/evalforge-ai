# EvalForge AI

Evaluate retrieval and answer quality question by question. Compare a BM25 baseline with weighted character TF-IDF search or, in the Mac edition, English sentence embeddings. Inspect each reference, ranked passage, answer and review flag.

## Try it

Run `python3 -m http.server 8819 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8819. No keys required. The browser edition uses local storage on each device. Export JSON before clearing site data. Use a trusted PDF with selectable text, TXT, Markdown or a labeled dataset. Review generated drafts before using them. Browser AI is optional and requires an available Prompt API model.

1. Run the included Atlas example with K=2 and vector weight 60%.
2. Repeat with K=1, keeping the dataset and weight fixed.
3. Open Compare runs and inspect the changed ranks. Open Test cases to verify evidence. Try a new held-out dataset before drawing broader conclusions.

## Mac edition

Double-click mac/Start-EvalForge.command or run `python3 mac/local.py` and open http://127.0.0.1:8767. Keep Terminal running. The local Python service stores history in SQLite. On Apple silicon with the macOS 26 SDK or later, the launcher attempts to compile Model.swift for on-device inference. Under Evaluate → Optional AI models, use apple-english for English embeddings. The encoder reads up to 1,500 characters per passage. Use apple-local for chat only when Apple Intelligence is enabled and the connection test succeeds. Availability varies by system. On other systems use plain extractive mode or configure an OpenAI-compatible endpoint via LLM_BASE_URL and LLM_API_KEY. Never commit keys. External endpoints receive questions and passages and may charge fees.

Optional FastAPI server from mac/ after installing requirements.txt: `python3 -m uvicorn app:app --host 127.0.0.1`. Keep the Python edition local. It has no multi-user access controls.

## Evaluation

Each question has one labeled passage. Recall@K is the share with the label among the top K. MRR@K averages reciprocal ranks with zero for misses. Answer F1 uses multiset token overlap. Exact match compares normalized token sequences. Missing evidence and unexpected numbers are flagged for human review. These signals cannot establish factual accuracy. Response timing excludes retrieval.

The 12 synthetic sample questions at K=2, 60% character weight yield 9/12 BM25 hits and 11/12 hybrid hits. This is a regression fixture, not an estimate of generalization. Generated fill-in-the-blank questions can overstate performance by copying source words.

## Tests

Run `node test.cjs` and `cd mac && python3 -m unittest test_local`. With optional FastAPI dependencies installed use `python3 -m unittest` in mac/. PDF.js and pypdf are bundled with their licenses. Keep runtime databases, model binaries and personal documents out of source control.

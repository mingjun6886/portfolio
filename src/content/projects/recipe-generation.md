---
title: Recipe generation
summary: From a hand-built GRU to LoRA-tuned T5 and GPT-2, plus a retrieval-augmented menu designer, all generating recipes from ingredient lists.
course: FIT5217
team_size: 1
period: Semester 1, 2026
tags: [AI/ML]
stack: [PyTorch, Transformers, PEFT (LoRA), rank_bm25, Groq API, Google Colab]
metrics:
  - { value: "0.082", label: "BLEU-4 for T5-small + LoRA, vs 0.025 for the best from-scratch RNN" }
  - { value: "0.97%", label: "of T5-small's parameters trained with LoRA (590k of 61M)" }
  - { value: "165k", label: "recipes indexed for the retrieval-augmented menu designer" }
code_public: false
featured: false
order: 22
---
## The problem

Given a list of ingredients, write the cooking recipe. The coursework walks one task through three generations of technique, so the interesting question is what each step actually buys.

## What I built

Three notebooks, run in order on Google Colab with a fixed seed.

- **From scratch.** A GRU encoder-decoder baseline, then a Bahdanau-attention version, in PyTorch. Hyperparameters were chosen with small ablations on a 5k-recipe subset, and the vocabulary drops tokens seen only once.
- **Pretrained, fine-tuned with LoRA.** T5-small with three LoRA ranks (4, 8, 16) and GPT-2 trained on `ingredients + delimiter + recipe`, compared under greedy and beam search (k = 4).
- **Menu designer.** A BM25 index over about 165,000 recipes feeds a retrieval-augmented prompt to a Llama model on Groq, which writes a menu. A second model scores the menus on four criteria, once as a self-evaluation by the same model and once as a cross-evaluation by a larger one.

This is a coursework assessment, so I describe the work here and do not publish the code or the course dataset.

## Results

Scores on the 1,081-recipe test set. BERTScore here is the cosine similarity of `all-MiniLM-L6-v2` sentence embeddings.

| Model | BLEU-4 | METEOR | BERTScore |
|---|---|---|---|
| GRU baseline | 0.010 | 0.085 | 0.417 |
| GRU + attention | 0.025 | 0.158 | 0.599 |
| GPT-2 + LoRA (greedy) | 0.057 | 0.206 | 0.621 |
| GPT-2 + LoRA (beam, k = 4) | 0.080 | 0.242 | 0.660 |
| T5-small + LoRA (r = 16) | 0.082 | 0.243 | 0.667 |

Pretraining mattered most: the best pretrained model scores more than three times the best from-scratch one on BLEU-4. Beam search lifted GPT-2 from 0.057 to 0.080, enough to nearly match T5-small. Higher LoRA rank gave lower dev loss, at 147k, 295k and 590k trainable parameters for r = 4, 8 and 16.

## What I learned

Absolute scores stay low for every model, because a recipe has many valid wordings and BLEU rewards only one. The attention heatmap showed the model mostly looking at quantity tokens such as "1" and "c" rather than ingredient names, so the metric gain was real but the alignment had not converged. I kept that finding in the write-up rather than only reporting the better numbers.

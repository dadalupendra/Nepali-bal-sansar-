# Class 2 exam practice: pattern notes

Status: M1 (engine, content bank and tests). No page is linked yet; the UI comes in M2.

## What this is and is not
- Practice for Class 2 Maths and English, built from the **pattern** of a school's Second Terminal Examination (question types, marks, difficulty and time).
- The questions, passages and wording are **original**. No question, passage or sentence from any school paper is copied, and no photo of a paper is stored in this repository.
- **Not an official curriculum, not an official exam, and not endorsed by any school.**

## Paper pattern (marks)

| Subject | Section | Marks | Items | Auto-marked |
| --- | --- | --- | --- | --- |
| Maths | MQ1 Choose the correct answer | 10 | 10 × 1 | yes |
| Maths | MQ2 Number name (2–3 digits, up to 999) | 5 | 5 × 1 | yes (tiles or typed) |
| Maths | MQ3 Arabic ↔ Nepali numerals | 5 | 5 × 1 | yes |
| Maths | MQ4 Place value (H, T, O) | 5 | 5 × 1 | yes |
| Maths | MQ5 Expanded form (zeros shown) | 5 | 5 × 1 | yes |
| Maths | MQ6 Compare with >, <, = | 5 | 5 × 1 | yes |
| Maths | MQ7 Even or odd numbers: circle, then order | 5 | 5 × 1 | yes |
| Maths | MQ8 Tens and hundreds | 5 | 5 × 1 | yes |
| Maths | MQ9 Addition, 4-digit with carrying | 3 | 3 × 1 | yes |
| Maths | MQ10 Subtraction, 4-digit with borrowing | 2 | 2 × 1 | yes |
| English | EQ1 Reading passage | 15 | fill 3 + choice 4 × 1 + short 4 × 2 | fill and choice yes; short self-checked |
| English | EQ2 Opposite words | 2 | 2 × 1 | yes |
| English | EQ3 Arrange the sentence | 4 | 4 × 1 | yes (every valid order) |
| English | EQ4 Plural nouns | 5 | 5 × 1 | yes |
| English | EQ5 a, an, the | 5 | 5 × 1 | yes |
| English | EQ6 some or any | 4 | 4 × 1 | yes |
| English | EQ7 How much or How many | 5 | 5 × 1 | yes |
| English | EQ8 Subject of the sentence | 5 | 5 × 1 | yes |
| English | EQ9 Short essay | 5 | 1 × 5 | no: self or parent check with a rubric |

- Full mock paper: 50 marks for Maths and 50 for English. Pass mark: 20 of 50 (40%).
- Short mock paper: about 20 marks. Maths: MQ1 + MQ3 + MQ6 (20). English: EQ2 + EQ3 + EQ4 + EQ5 + EQ6 (20). Pass mark: 8 of 20.
- The 2-hour countdown is a UI feature for the mock paper only (M2), and it is optional.

## How items are made
- Each item is generated from the content bank in `exam-class2-data.js` with a **seeded** random generator. The same seed always gives the same paper; a new seed gives fresh questions.
- Every answer key is **computed** by code (for example `n × factor`, a plural rule, a vowel rule, a word-order rule). Tests recompute each key with separate code (`tests/exam-pattern.cjs`).
- Mock papers never contain two identical items.
- Choice items have 3 options; the distractors are plausible wrong answers (for example, a dropped zero in an expanded form).

## Language
- Instructions and labels exist in Nepali and English. Nepali text is kept in Nepali.
- Numbers: Nepali digits (०–९) and Arabic digits are both accepted for number answers.
- Passage bodies and model answers are English learning text. Questions, hints and explanations have Nepali text. A full Nepali translation of the passages is still to be done.
- Number names (MQ2) are in English, as the English-medium pattern expects.

## Privacy
- No names, no network calls, no analytics, no advertisements. Progress is planned to stay on the device (M2).

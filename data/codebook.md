# Codebook of the datasets (`data/`)

**voice 0 = AI voice (125 children), 1 = human voice (119 children)**; **age group 0 = younger (< 8 years, 112 children), 1 = older (>= 8 years, 132 children)**; openings **0 = plain, 1 = Mental, 2 = Emotion**.

## children.csv (one row per child, N = 244)
| Variable | Meaning |
|---|---|
| child_id | Anonymous index (C001 to C244), file order only |
| voice | Voice heard by the child on every trial (between children): `ai` or `human` |
| voice_code | 0 = AI voice, 1 = human voice (`src` in the notebook and in WebPPL) |
| age | Age in years (4.0 to 10.99) |
| age_group | `younger` = under 8 years, `older` = 8 years and above (`grp` 0 / 1 in the notebook and in WebPPL) |
| k_plain, k_mental, k_emotion | Number of the two trials with that opening on which the child judged the speaker to be human (0, 1 or 2) |

## trials.csv (one row per judgment, 1,464 rows)
| Variable | Meaning |
|---|---|
| child_id, voice, age, age_group | As above |
| opening | `plain` (no social language), `mental` (a mental-state phrase, implying agency), `emotion` (an emotion phrase, implying experience) |
| occurrence | 1 or 2: first or second time the child heard that opening |
| said_human | 1 = the child judged the speaker to be human, 0 = AI |

## study_data.json / study_data.wppl (the records used by the WebPPL workspace, `STUDY`)
One record per child: `src` (voice code), `age`, `c` (opening of each of the six trials, 0/1/2) and `r` (1 = the child said Human on that trial). `study_data.wppl` is the same data as a WebPPL `var STUDY = [...]` line (paste it at the top of a program).

## units_voice_answers.csv / .json (51 patterns)
Children with identical (voice, counts) grouped into one row: `src`, `k_plain`, `k_mental`, `k_emotion`, `count` (number of children). This is `UNITS` of the workspace. The `.json` version (`k` = the three counts) is what `webppl/ccs_all.wppl` embeds.

## units_voice_age_answers.csv (86 units)
The units used by the model: as above plus `grp` (age group, cut at 8 years). Each unit stands for `count` children; the likelihood is added over units with `count` as a weight.

## data_summary.csv
Descriptive statistics: for all children, the two age groups and the two voices: `n`, `mean_age`, number of children by voice, percentage of "Human" answers on each opening, and the phrase effect (mean of Mental and Emotion minus plain, in percentage points).
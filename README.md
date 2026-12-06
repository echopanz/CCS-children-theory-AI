# Children's theory of AI

244 children aged 4 to 11 judged whether recorded answers came from a human or an AI. The answers started plainly, with a phrase implying agency (Mental), or with a phrase implying experience (Emotion). A probabilistic program (softmax speaker, Bayesian listener, mixture over four theories of what an AI has) infers children's theory of AI from their source judgment.

**workspace:** [https://echopanz.github.io/CCS-children-theory-AI/workspace/workspace.html](https://echopanz.github.io/CCS-children-theory-AI/workspace/workspace.html)

Detailed notes about the model and about the decisions on the priors can be found in the workspace. 

## Running the workspace

The workspace runs in a web browser. There are three ways to open it.

**1. Online.** Open the link at the top of this page.

**2. From the repository.** Download the repository (on GitHub: *Code → Download ZIP*) and unzip it. Open `workspace/workspace.html`. The page loads its libraries from `workspace/assets/` and the data from `workspace/data/`. If the code boxes do not run when the page is opened from disk, serve the folder and open the page from the local address:

```bash
cd CCS-children-theory-AI/workspace
python3 -m http.server
```

then open <http://localhost:8000/workspace.html>.

**3. Open the file.** `workspace/workspace-children-theory-ai.html` is the workspace with all libraries and the data built inside.


## Analyses and result files

| Content | Results |
|---|---|
| Data | `data_descriptives.csv` |
| Speaker | `speaker_probabilities.csv` |
| Child as a Bayesian listener | `listener_llr_eta4.csv` |
| From belief to judgment | `response_probabilities_tryout.csv` |
| Likelihood | `likelihood_tryout.csv` |
| Programs and inference | `programs.csv`, `toolbox_tryout.csv` |
| Priors of b0 and dS | `prior_scale_*.csv`, `prior_widths_b0_dS.csv` |
| Priors of the theory scores | `prior_scores_*.csv`, `prior_widths_theory_scores.csv` |
| Priors of the age terms | `prior_age_*.csv`, `prior_widths_age_terms.csv` |
| Prior predictive check | `prior_predictive.csv` |
| Main fit (MIX4) | `posterior_main.csv`, `posterior_draws_main.csv`, `parameter_prior_posterior.csv`, `posterior_predictive_*.csv` |
| Statements about the shares | `posterior_statements.csv` |
| Six programs, evidence | `evidence_table.csv`, `posterior_model_probabilities.csv`, `occam_prior_predictive.csv`, `baseline_programs.csv` |
| Occam penalty, WAIC | `predictive_table.csv`, `learning_hierarchy.csv` |
| Theory probabilities per child | `child_posteriors*.csv`, `child_theory_by_group.csv` |
| Answers by age | `age_descriptives.csv`, `age_by_year.csv` |
| Age programs (M0, MB, MT, MBT) | `age_programs.csv`, `age_terms_mbt.csv` |
| Separate fits by age group | `age_separate_fits.csv`, `posterior_draws_age_separate.csv` |
| Sensitivity to η and ε | `sensitivity_eta_eps.csv`, `sensitivity_grid_eta_eps.csv` |
| Cross-validation over children | `cv_table.csv`, `cv_by_fold.csv` |
| Metropolis–Hastings check | `sampler_comparison.csv`, `sampler_validation.csv`, `key_results.csv` |

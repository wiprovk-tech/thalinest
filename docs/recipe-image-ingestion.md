# Free Indian food dataset evaluation

## Dataset selected

- Kaggle: https://www.kaggle.com/datasets/anshulmehtakaggl/themassiveindianfooddataset
- Hugging Face mirror: https://huggingface.co/datasets/bharat-raghunathan/indian-foods-dataset
- Dataset card reports 4,770 images, 15 labels, 300×300 images, and a CC0-1.0 dataset-level license declaration.
- Labels: biryani, cholebhature, dabeli, dal, dhokla, dosa, jalebi, kathiroll, kofta, naan, pakora, paneer, panipuri, pavbhaji, vadapav.
- The dataset card also says images were collected by scraping Google Images. A dataset-level CC0 label does not independently establish the rights of every underlying photograph. Therefore this first workflow is deliberately an audit/matching workflow and does not copy images into ThaliNest or overwrite live image URLs.

## Run the coverage audit

Run GitHub Actions → **Audit free Kaggle Indian food dataset** → Run workflow.

Required repository secrets: `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

The workflow queries published recipes and regional dishes, conservatively matches names against the 15 dataset labels/aliases, and uploads two artifacts:
- `kaggle-dish-match-manifest.csv`: one row per ThaliNest dish, candidate class, alias, existing image URL and review status.
- `kaggle-dataset-audit.json`: aggregate coverage and full row manifest.

## Production image policy

Do not bulk-copy/re-host this dataset's photos solely because the mirror declares CC0. Before production import, verify the original image rights or obtain a clear grant from the dataset curator that covers commercial public display, storage, optimization and CDN delivery. Keep unmatched dishes in the queue for other free datasets or separately licensed images. Existing non-empty image URLs are never overwritten by this audit.

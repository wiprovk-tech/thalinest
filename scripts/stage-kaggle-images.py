#!/usr/bin/env python3
"""Stage the public Indian-food dataset in a PRIVATE Supabase review bucket.
Nothing is written to recipes.image_url; all records remain review-only.
"""
import io, os, re, sys, time, json
from urllib.parse import quote
import requests
import pyarrow.parquet as pq

BASE=os.environ["SUPABASE_URL"].rstrip("/")
KEY=os.environ["SUPABASE_SERVICE_ROLE_KEY"]
DATASET="https://huggingface.co/datasets/bharat-raghunathan/indian-foods-dataset"
LABELS=["biryani","cholebhature","dabeli","dal","dhokla","dosa","jalebi","kathiroll","kofta","naan","pakora","paneer","panipuri","pavbhaji","vadapav"]\nFILES=[
 "https://huggingface.co/datasets/bharat-raghunathan/indian-foods-dataset/resolve/main/data/train-00000-of-00002-5de00600cb70f0ee.parquet",
 "https://huggingface.co/datasets/bharat-raghunathan/indian-foods-dataset/resolve/main/data/train-00001-of-00002-7cca688335b50fc2.parquet",
 "https://huggingface.co/datasets/bharat-raghunathan/indian-foods-dataset/resolve/main/data/test-00000-of-00001-75236f054535aed8.parquet",
]
HEAD={"apikey":KEY,"Authorization":"Bearer "+KEY}
SESSION=requests.Session()
def request(method,url,**kw):
    for attempt in range(6):
        r=SESSION.request(method,url,timeout=180,**kw)
        if r.status_code not in (429,500,502,503,504): return r
        time.sleep(min(60,2**attempt))
    r.raise_for_status()
    return r
def extract_image(value):
    if isinstance(value,dict): return value.get("bytes")
    return None
def main():
    total=uploaded=skipped=0
    for fi,url in enumerate(FILES):
        local=f"/tmp/indian-food-{fi}.parquet"
        if not os.path.exists(local):
            with request("GET",url,stream=True) as r:
                r.raise_for_status()
                with open(local,"wb") as f:
                    for chunk in r.iter_content(1024*1024):
                        if chunk: f.write(chunk)
        pf=pq.ParquetFile(local)
        for batch in pf.iter_batches(batch_size=64,columns=["image","label"]):
            for item in batch.to_pylist():
                total+=1
                image=extract_image(item["image"])
                raw_label=item["label"]\n                label=LABELS[int(raw_label)] if isinstance(raw_label,(int,)) else str(raw_label).strip().lower()
                if not image: skipped+=1; continue
                if len(image)>8*1024*1024: skipped+=1; continue
                # Preserve the source row identity; don't pretend the coarse class is a specific recipe.
                ext="jpg"
                if image[:8]==b"\x89PNG\r\n\x1a\n": ext="png"
                elif image[:4]==b"RIFF" and image[8:12]==b"WEBP": ext="webp"
                path=f"massive-indian-food/{fi}/{total:05d}-{re.sub('[^a-z0-9]+','-',label)}.{ext}"
                mime={"jpg":"image/jpeg","png":"image/png","webp":"image/webp"}[ext]
                storage=f"{BASE}/storage/v1/object/dataset-image-review/{quote(path,safe='/')}"
                up=request("POST",storage,headers={**HEAD,"Content-Type":mime,"x-upsert":"true"},data=image)
                if up.status_code not in (200,201): raise RuntimeError(f"Storage upload failed {up.status_code}: {up.text[:500]}")
                public_path=f"{BASE}/storage/v1/object/sign/dataset-image-review/{quote(path,safe='/')}"
                signed=request("POST",public_path,headers={**HEAD,"Content-Type":"application/json"},json={"expiresIn":31536000})
                if signed.status_code not in (200,201): raise RuntimeError(f"Could not create review URL: {signed.status_code} {signed.text[:300]}")
                token=signed.json().get("signedURL") or signed.json().get("signedUrl")
                if not token: raise RuntimeError("Storage did not return signed URL")
                image_url=token if token.startswith("http") else BASE+token
                record={"dataset_key":f"massive-indian-food:{fi}:{total}","dataset_label":label,"image_path":path,"image_url":image_url,"source_dataset_url":DATASET,"source_license_label":"CC0-1.0 (dataset card)","source_note":"Dataset card reports Google Images scraping. Private staging only; verify original photo rights and dish match before public use.","review_status":"needs_review"}
                ins=request("POST",f"{BASE}/rest/v1/dataset_image_review_queue",headers={**HEAD,"Content-Type":"application/json","Prefer":"resolution=ignore-duplicates"},json=record)
                if ins.status_code not in (200,201,204): raise RuntimeError(f"Queue insert failed {ins.status_code}: {ins.text[:500]}")
                uploaded+=1
                if uploaded%100==0: print(json.dumps({"rows_read":total,"images_staged":uploaded,"skipped":skipped}),flush=True)
    print(json.dumps({"rows_read":total,"images_staged":uploaded,"skipped":skipped,"dataset":DATASET},indent=2),flush=True)
if __name__=="__main__": main()

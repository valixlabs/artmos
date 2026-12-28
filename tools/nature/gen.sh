#!/bin/bash
# 사용: gen.sh <장면> <p|l> — Z-Image-Turbo(Apache 2.0)를 stable-diffusion.cpp로 CPU에서 돌려 장면 이미지를 만듦
set -e
S=$1;O=$2;[ "$O" = p ] && W=704 H=1280 || { W=1280;H=704; }
git clone -q --recursive --depth 1 --shallow-submodules https://github.com/leejet/stable-diffusion.cpp /tmp/sd
cmake -S /tmp/sd -B /tmp/sd/build -DCMAKE_BUILD_TYPE=Release >/dev/null && cmake --build /tmp/sd/build -j4 --target sd-cli 2>&1 | tail -2
pip install -q huggingface_hub
python - <<'P'
from huggingface_hub import list_repo_files,hf_hub_download as d
import re,os
def pick(r,pats):
    f=list_repo_files(r);print(r,f)
    for p in pats:
        m=[x for x in f if re.search(p,x,re.I)]
        if m:return d(r,m[0])
    raise SystemExit('no file '+r)
os.symlink(pick('leejet/Z-Image-Turbo-GGUF',[r'Q8_0\.gguf',r'Q6_K\.gguf',r'Q5',r'Q4_K']),'/tmp/dit.gguf')
os.symlink(pick('unsloth/Qwen3-4B-GGUF',[r'/?Qwen3-4B-Q6_K\.gguf',r'Q5_K_M\.gguf',r'Q4_K_M\.gguf']),'/tmp/llm.gguf')
os.symlink(pick('unsloth/Z-Image-Turbo-ComfyUI',[r'ae\.safetensors']),'/tmp/ae.safetensors')
P
mkdir -p out
P=$(python -c "import json,sys;print(json.load(open('tools/nature/prompts.json'))['$S'])")
for seed in ${SEEDS:-11 42}; do
  time /tmp/sd/build/bin/sd-cli --diffusion-model /tmp/dit.gguf --llm /tmp/llm.gguf --vae /tmp/ae.safetensors -p "$P" --cfg-scale 1.0 --steps 8 -W $W -H $H --seed $seed --diffusion-fa --vae-tiling -t 4 -o out/$S-$O-$seed.png
done

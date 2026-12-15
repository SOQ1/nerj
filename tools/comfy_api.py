"""
Tiny ComfyUI API helper (local server 127.0.0.1:8188), no extra packages.
  cutout(photo_path, prefix)                -> transparent PNG (BiRefNet)
  zimage(prompt, w, h, prefix, seed)        -> text-to-image (Z-Image-Turbo)
  zimage_img2img(img_path, prompt, denoise) -> gentle relight of a composite
Outputs are copied into the folder you pass as `out`.
"""
import json, time, uuid, urllib.request, urllib.parse, shutil
from pathlib import Path

URL = "http://127.0.0.1:8188"
COMFY_OUT = Path(r"C:\Users\USER\Documents\comfy\ComfyUI\output")


def _post(path, data, ctype="application/json"):
    req = urllib.request.Request(URL + path, data=data, headers={"Content-Type": ctype})
    return json.loads(urllib.request.urlopen(req).read())


def upload(path):
    path = Path(path)
    b = uuid.uuid4().hex
    body = (f"--{b}\r\nContent-Disposition: form-data; name=\"overwrite\"\r\n\r\ntrue\r\n"
            f"--{b}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"{path.name}\"\r\n"
            f"Content-Type: application/octet-stream\r\n\r\n").encode() + path.read_bytes() + f"\r\n--{b}--\r\n".encode()
    return _post("/upload/image", body, f"multipart/form-data; boundary={b}")["name"]


def run(graph, out, timeout=900):
    pid = _post("/prompt", json.dumps({"prompt": graph}).encode())["prompt_id"]
    t0 = time.time()
    while time.time() - t0 < timeout:
        h = json.loads(urllib.request.urlopen(f"{URL}/history/{pid}").read())
        if pid in h:
            st = h[pid].get("status", {})
            if st.get("status_str") == "error":
                raise RuntimeError(json.dumps(st)[:2000])
            files = []
            for o in h[pid]["outputs"].values():
                for im in o.get("images", []):
                    src = COMFY_OUT / im.get("subfolder", "") / im["filename"]
                    dst = Path(out) / im["filename"]
                    Path(out).mkdir(parents=True, exist_ok=True)
                    shutil.copy(src, dst)
                    files.append(dst)
            return files
        time.sleep(1.5)
    raise TimeoutError(pid)


def cutout(photo, prefix, out):
    name = upload(photo)
    g = {
        "1": {"class_type": "LoadImage", "inputs": {"image": name}, "_meta": {"title": "Load product photo"}},
        "2": {"class_type": "LoadBackgroundRemovalModel", "inputs": {"bg_removal_name": "birefnet.safetensors"}, "_meta": {"title": "Load BiRefNet"}},
        "3": {"class_type": "RemoveBackground", "inputs": {"bg_removal_model": ["2", 0], "image": ["1", 0]}, "_meta": {"title": "Mask product"}},
        "6": {"class_type": "InvertMask", "inputs": {"mask": ["3", 0]}, "_meta": {"title": "Invert mask for alpha"}},
        "4": {"class_type": "JoinImageWithAlpha", "inputs": {"image": ["1", 0], "alpha": ["6", 0]}, "_meta": {"title": "Cut out product"}},
        "5": {"class_type": "SaveImage", "inputs": {"images": ["4", 0], "filename_prefix": prefix}, "_meta": {"title": "Save cutout PNG"}},
    }
    return run(g, out)


def _z_common(prompt):
    return {
        "10": {"class_type": "UNETLoader", "inputs": {"unet_name": "z_image_turbo_bf16.safetensors", "weight_dtype": "default"}, "_meta": {"title": "Load Z-Image-Turbo"}},
        "11": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["10", 0], "shift": 3}, "_meta": {"title": "Sampling shift"}},
        "12": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_3_4b.safetensors", "type": "lumina2", "device": "default"}, "_meta": {"title": "Load text encoder"}},
        "13": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}, "_meta": {"title": "Load VAE"}},
        "14": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["12", 0], "text": prompt}, "_meta": {"title": "Prompt"}},
        "15": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["14", 0]}, "_meta": {"title": "Empty negative"}},
    }


def zimage(prompt, w, h, prefix, out, seed=7, steps=8):
    g = _z_common(prompt)
    g.update({
        "16": {"class_type": "EmptySD3LatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}, "_meta": {"title": "Canvas size"}},
        "17": {"class_type": "KSampler", "inputs": {"model": ["11", 0], "positive": ["14", 0], "negative": ["15", 0], "latent_image": ["16", 0],
               "seed": seed, "steps": steps, "cfg": 1, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1}, "_meta": {"title": "Generate"}},
        "18": {"class_type": "VAEDecode", "inputs": {"samples": ["17", 0], "vae": ["13", 0]}, "_meta": {"title": "Decode"}},
        "19": {"class_type": "SaveImage", "inputs": {"images": ["18", 0], "filename_prefix": prefix}, "_meta": {"title": "Save"}},
    })
    return run(g, out)


def zimage_img2img(img, prompt, prefix, out, denoise=0.25, seed=7, steps=8):
    name = upload(img)
    g = _z_common(prompt)
    g.update({
        "20": {"class_type": "LoadImage", "inputs": {"image": name}, "_meta": {"title": "Load composite"}},
        "21": {"class_type": "VAEEncode", "inputs": {"pixels": ["20", 0], "vae": ["13", 0]}, "_meta": {"title": "Encode composite"}},
        "17": {"class_type": "KSampler", "inputs": {"model": ["11", 0], "positive": ["14", 0], "negative": ["15", 0], "latent_image": ["21", 0],
               "seed": seed, "steps": steps, "cfg": 1, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": denoise}, "_meta": {"title": "Relight"}},
        "18": {"class_type": "VAEDecode", "inputs": {"samples": ["17", 0], "vae": ["13", 0]}, "_meta": {"title": "Decode"}},
        "19": {"class_type": "SaveImage", "inputs": {"images": ["18", 0], "filename_prefix": prefix}, "_meta": {"title": "Save"}},
    })
    return run(g, out)

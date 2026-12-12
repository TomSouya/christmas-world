#!/usr/bin/env python3
"""Meshy GLB intake check for Christmas World (no dependencies).

Usage:
    python3 tools/glb_intake.py <file.glb> [--asset chr_souya_real] [--json]

Reports file size, triangle count, materials/textures, skins/animations and
the world-space bounding box (node TRS/matrix applied to POSITION accessor
min/max corners). With --asset it compares against the target size from
assets/ASSET_MANIFEST.md and prints the uniform scale factor to apply.
It does NOT judge likeness/consistency -- that still needs a visual check
against the final reference images.
"""
import argparse, json, math, struct, sys
from pathlib import Path

# Target sizes from assets/ASSET_MANIFEST.md: (axis, metres, label)
TARGETS = {
    "chr_souya_real": ("y", 1.85, "souya 身高 1.85 m"),
    "chr_ker_real": ("y", 1.72, "可儿身高 1.72 m"),
    "furn_sofa_01": ("x", 2.1, "沙发宽约 2.1 m"),
    "furn_coffee_table_01": ("x", 1.2, "茶几长约 1.2 m"),
    "furn_fireplace_01": ("x", 1.5, "壁炉宽约 1.5 m"),
    "env_lamppost_01": ("y", 3.2, "路灯高约 3.2 m"),
    "env_pine_01": ("y", 5.0, "松树高 4-6 m（取 5 m）"),
    "decor_snowman_01": ("y", 1.4, "雪人高约 1.4 m"),
    "decor_wreath_01": ("x", 0.6, "花环直径约 0.6 m"),
    "env_mailbox_01": ("y", 1.1, "邮箱高约 1.1 m"),
    "furn_dining_set_01": ("x", 1.0, "圆桌直径约 1.0 m（整套含椅以实际为准）"),
    "furn_kitchen_cabinets_01": ("x", 2.4, "橱柜长约 2.4 m"),
    "prop_hot_chocolate_01": ("y", 0.12, "杯高约 0.12 m"),
    "decor_gift_box_01": ("x", 0.35, "礼物盒边长约 0.35 m（变体缩放）"),
}

def parse_glb(path):
    data = Path(path).read_bytes()
    if len(data) < 20 or data[:4] != b"glTF":
        raise ValueError("不是 GLB 文件（magic 不是 glTF）")
    version, length = struct.unpack_from("<II", data, 4)
    off, gltf = 12, None
    while off < len(data):
        clen, ctype = struct.unpack_from("<I4s", data, off)
        chunk = data[off + 8: off + 8 + clen]
        if ctype == b"JSON":
            gltf = json.loads(chunk)
        off += 8 + clen
    if gltf is None:
        raise ValueError("GLB 里没有 JSON chunk")
    return data, version, gltf

def mat_mul(a, b):
    return [sum(a[r * 4 + k] * b[k * 4 + c] for k in range(4)) for r in range(4) for c in range(4)]

def node_matrix(node):
    if "matrix" in node:  # column-major in glTF
        m = node["matrix"]
        return [m[c * 4 + r] for r in range(4) for c in range(4)]
    t = node.get("translation", [0, 0, 0]); s = node.get("scale", [1, 1, 1])
    x, y, z, w = node.get("rotation", [0, 0, 0, 1])
    r = [
        1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
        2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
        2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
    ]
    return [
        r[0] * s[0], r[1] * s[1], r[2] * s[2], t[0],
        r[3] * s[0], r[4] * s[1], r[5] * s[2], t[1],
        r[6] * s[0], r[7] * s[1], r[8] * s[2], t[2],
        0, 0, 0, 1,
    ]

IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

def world_bbox(gltf):
    accessors, meshes, nodes = gltf.get("accessors", []), gltf.get("meshes", []), gltf.get("nodes", [])
    lo, hi = [math.inf] * 3, [-math.inf] * 3
    def visit(idx, parent):
        node = nodes[idx]
        world = mat_mul(parent, node_matrix(node))
        if "mesh" in node:
            for prim in meshes[node["mesh"]].get("primitives", []):
                acc = accessors[prim["attributes"]["POSITION"]]
                mn, mx = acc.get("min"), acc.get("max")
                if not mn or not mx:
                    continue
                for cx in (mn[0], mx[0]):
                    for cy in (mn[1], mx[1]):
                        for cz in (mn[2], mx[2]):
                            p = [world[r * 4] * cx + world[r * 4 + 1] * cy + world[r * 4 + 2] * cz + world[r * 4 + 3] for r in range(3)]
                            for i in range(3):
                                lo[i], hi[i] = min(lo[i], p[i]), max(hi[i], p[i])
        for child in node.get("children", []):
            visit(child, world)
    scene = gltf.get("scenes", [{}])[gltf.get("scene", 0)]
    for root in scene.get("nodes", []):
        visit(root, IDENT)
    return None if math.isinf(lo[0]) else (lo, hi)

def inspect(path, asset=None):
    data, version, g = parse_glb(path)
    accessors = g.get("accessors", [])
    tris = prims = 0
    for mesh in g.get("meshes", []):
        for prim in mesh.get("primitives", []):
            prims += 1
            mode = prim.get("mode", 4)
            count = accessors[prim["indices"]]["count"] if "indices" in prim \
                else accessors[prim["attributes"]["POSITION"]]["count"]
            tris += count // 3 if mode == 4 else max(count - 2, 0) if mode in (5, 6) else 0
    mats = g.get("materials", [])
    pbr = sum(1 for m in mats if m.get("pbrMetallicRoughness", {}).get("baseColorTexture") is not None)
    images = g.get("images", [])
    bbox = world_bbox(g)
    size = [hi - lo for lo, hi in zip(*bbox)] if bbox else None
    out = {
        "file": str(path), "size_mb": round(len(data) / 1e6, 2), "glb_version": version,
        "meshes": len(g.get("meshes", [])), "primitives": prims, "triangles": tris,
        "materials": len(mats), "materials_with_basecolor_texture": pbr,
        "images": [{"mime": im.get("mimeType"), "name": im.get("name")} for im in images],
        "skins": len(g.get("skins", [])), "animations": [a.get("name") for a in g.get("animations", [])],
        "bbox_min": [round(v, 3) for v in bbox[0]] if bbox else None,
        "bbox_size_m": [round(v, 3) for v in size] if size else None,
        "warnings": [],
    }
    if out["size_mb"] > 10: out["warnings"].append("文件 >10 MB，入库前需压缩（减面/贴图）")
    if tris > 500_000: out["warnings"].append(f"三角面 {tris:,} > 50 万，网页版需减面")
    if mats and pbr == 0: out["warnings"].append("材质没有 baseColor 贴图，确认 Meshy 是否开了 PBR/贴图")
    if bbox and abs(bbox[0][1]) > 0.05: out["warnings"].append(f"底面 y={bbox[0][1]:.3f} 不在 0 附近，落地需校准（或带底座）")
    if asset:
        if asset not in TARGETS:
            out["warnings"].append(f"未知 asset id：{asset}（可选：{', '.join(TARGETS)}）")
        elif size:
            axis, target, label = TARGETS[asset]
            cur = size["xyz".index(axis)]
            out["asset"], out["target"] = asset, label
            out["uniform_scale_to_target"] = round(target / cur, 4) if cur > 0 else None
    return out

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("files", nargs="+")
    ap.add_argument("--asset", help="资产 ID（单个文件时），见 TARGETS")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    results = [inspect(f, args.asset if len(args.files) == 1 else None) for f in args.files]
    if args.json:
        print(json.dumps(results, ensure_ascii=False, indent=2)); return
    for r in results:
        print(f"\n{r['file']}  {r['size_mb']} MB  三角面 {r['triangles']:,}  mesh {r['meshes']}/{r['primitives']} prim")
        print(f"  材质 {r['materials']}（带 baseColor 贴图 {r['materials_with_basecolor_texture']}）  贴图 {len(r['images'])} 张  骨骼 skin {r['skins']}  动画 {r['animations'] or '无'}")
        print(f"  包围盒尺寸(m) {r['bbox_size_m']}  最低点 {r['bbox_min']}")
        if "target" in r:
            print(f"  目标：{r['target']} → 统一缩放系数 {r['uniform_scale_to_target']}")
        for w in r["warnings"]:
            print(f"  ⚠ {w}")
        if not r["warnings"]:
            print("  ✓ 无结构性警告（像不像、底座/多余部件仍需看图验收）")

if __name__ == "__main__":
    main()

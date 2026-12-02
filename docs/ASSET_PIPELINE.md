# GTV 6 Asset Pipeline

## Non-negotiable rule

Use original work or assets whose licence explicitly permits the intended use. Never copy protected game maps, characters, logos, UI, story text, missions, audio, or distinctive designs from another commercial game. A free download is not automatically copyright-free.

## Approved starting libraries

These are candidate sources, not blanket approval for every file linked elsewhere:

| Source | Useful content | Licence evidence |
|---|---|---|
| [Poly Haven](https://polyhaven.com/) | PBR materials, HDRIs, environment models | All library assets are CC0: [official licence](https://polyhaven.com/license) |
| [ambientCG](https://ambientcg.com/) | PBR materials, textures, HDRIs and models | Downloadable assets are CC0 1.0: [official licence](https://docs.ambientcg.com/license/) |

CC0 permits copying, modification and commercial use. Still record the exact asset page, creator, licence URL and downloaded file hash. Do not assume the site's branding, preview artwork, or unrelated user content shares the asset licence.

## Asset intake workflow

1. Search the approved libraries for a need that already exists in the research/design documents.
2. Open the exact asset page and verify its current licence and creator.
3. Reject unclear, non-commercial, or incompatible licences. Conditional licences require a separate review before use.
4. Download the original asset and calculate its SHA-256 hash.
5. Add one row to `ASSET_REGISTER.csv` before placing the asset in the shipped project.
6. Optimize a working copy: file format, texture dimensions, mesh complexity, LODs, draw calls and mobile memory.
7. Keep the original file and licence evidence; record the optimized output path and test status in notes.
8. Run `npm run validate:assets` and the normal build before merging.

## Register fields

- `asset_id`: stable unique identifier.
- `name`, `creator`, `source_url`, `licence`, `licence_url`: exact provenance.
- `commercial_use`, `modification_allowed`: `yes`, `no`, or `conditional`; never guess.
- `redistribution_restrictions`: note restrictions on shipping source files or packs.
- `date_checked`: date the exact asset licence was reviewed (YYYY-MM-DD).
- `original_hash`: SHA-256 of the downloaded original.
- `output_path`: path of the optimized project copy.
- `attribution_text` and `notes`: required credit and technical details.

The automated validator checks completeness and field formats. It cannot decide whether a licence is legally compatible or verify that the recorded hash belongs to the creator's original file; those checks remain part of human review.

## Performance gate

Prefer reusable materials and instanced meshes for repeated props. Keep high-detail originals as source files, but ship optimized derivatives with sensible texture sizes, LODs and collision proxies. Validate PC and Android separately; CI build success is not device-performance proof.

## Design authority

Asset selection and world placement must follow the preserved source design documents in `docs/source/` and the user's research reference. Current `WORLD_LAYOUT.md` is a working proposal, not permission to invent or lock the final map.

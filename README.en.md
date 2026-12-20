<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/foothold-project/foothold-brand/main/assets/logo/v1/foothold-lockup-primary-dark.svg">
    <img src="https://raw.githubusercontent.com/foothold-project/foothold-brand/main/assets/logo/v1/foothold-lockup-primary-light.svg" width="320" alt="FOOTHOLD">
  </picture>
</p>

<h2 align="center">Deployment repository of the FOOTHOLD public research log</h2>

<p align="center">Deployment repository of the FOOTHOLD public research log, generated from foothold-lab and served by Vercel.</p>

<p align="center"><a href="README.md">한국어</a> · <b>English</b></p>

<p align="center">
  <a href="https://foothold-project.vercel.app"><img src="https://img.shields.io/badge/site-foothold--project.vercel.app-0e7a6e" alt="Site"></a>
  <a href="https://foothold-project.vercel.app/deliverables"><img src="https://img.shields.io/badge/deliverables-PDF%208-4a5566" alt="Deliverables"></a>
  <a href="https://foothold-project.vercel.app/assets/final-deck-1210/deck.html"><img src="https://img.shields.io/badge/final%20deck-2026--12--10-161c26" alt="Final deck"></a>
</p>

This repository holds the static files served at [foothold-project.vercel.app](https://foothold-project.vercel.app). Vercel deploys whatever lands on `main`. The HTML here is generated from documents in [foothold-lab](https://github.com/foothold-project/foothold-lab), so content changes go into the source documents in lab.

| | |
|---|---|
| Program | AI Academy cohort 7, demonstration team 02, FOOTHOLD. Excellence Award (President of NIPA) at the final presentation on 2026-12-10 |
| Timeline | Repository started 2026-08-07 · work began 08-20 · MVP midterm 09-30 · deliverables submitted 12-01 · final presentation 12-10 |
| Address | https://foothold-project.vercel.app |
| Source | `docs/` and `web/` in foothold-lab (generator `web/_build/build.py`) |

## What is on the site

The site itself is in Korean.

| Page | What |
|---|---|
| [Research log](https://foothold-project.vercel.app/research) | Investigation and measurement notes from lab `docs/research/`, including judgments we got wrong and how we corrected them |
| [Deliverables](https://foothold-project.vercel.app/deliverables) | The eight final deliverable PDFs submitted on 12/01 (project plan, WBS, requirements, big-data analysis spec, database requirements, screen design, RL experiment report, mentoring log) plus the planning and MVP submissions |
| [Final deck (12/10)](https://foothold-project.vercel.app/assets/final-deck-1210/deck.html) | The deck shown at the final presentation |
| [MVP deck (09/30)](https://foothold-project.vercel.app/assets/mvp-deck/index.html) · [MVP report](https://foothold-project.vercel.app/assets/deliverables/mvp-submission.pdf) | Midterm presentation (rsl_rl baseline policy) |
| [Gallery](https://foothold-project.vercel.app/gallery) | Evaluation videos and figures |
| [Domain encyclopedia](https://foothold-project.vercel.app/encyclopedia) · [Study curriculum](https://foothold-project.vercel.app/curriculum) | Early study material (August to September) |
| Meetings · notices · digests | Meeting notes, team notices and weekly summaries since August |

## How it is built

1. Edit `docs/` (research notes, deliverable sources) and `web/` (page templates, figures) in lab.
2. The lab generator `web/_build/build.py` renders the HTML, runs checks such as sensitive-data and link checks, and copies the result into this repository.
3. A push to `main` here triggers the Vercel deployment. `vercel.json` sets clean URLs (no `.html`) and the cache policy.

Hand edits to the HTML in this repository are overwritten on the next build. To look at it locally, serve it statically:

```bash
git clone https://github.com/foothold-project/foothold-site
cd foothold-site && python3 -m http.server 8000   # http://localhost:8000
```

A local server does not apply the clean URLs or the redirects in `vercel.json`; check real behavior at the public address.

## Related repositories

| Repository | What it does |
|---|---|
| [foothold-lab](https://github.com/foothold-project/foothold-lab) | Training, experiments, research records. Source documents and generator for this site |
| [foothold-go2](https://github.com/foothold-project/foothold-go2) | Real-robot transfer contract and policy bundles |
| [foothold-app](https://github.com/foothold-project/foothold-app) | Control web, control server, Jetson agent |
| **foothold-site** (here) | Deployed copy of the public research log |
| [foothold-brand](https://github.com/foothold-project/foothold-brand) | Logo, color, type |

## Team

| Name | Position | Work |
|---|---|---|
| Oh Heungjae (오흥재), lead | Physical AI Robotics Lead | Team lead · START locomotion training · real Go2 X integration |
| Lim Seokheon (임석헌) | Robot Learning Engineer | AME-2 quadruped port · rough-terrain policy training |
| Oh Hyeonmin (오현민) | Robot Operations Engineer | Robot control, connectivity, and the app/simulation integration |
| Lee Minwoo (이민우) | Autonomous Navigation Engineer | LiDAR-based autonomous navigation (Point-LIO · SLAM · Nav2 · A*) |

Team structure and roles are in the [team document](https://github.com/foothold-project/foothold-lab/blob/main/deliverables/final/team-roles.md) (Korean).

## Image credits

Outside images used in the early study pages, with licenses. Each caption also carries its credit.

| File | Source | License |
|---|---|---|
| `muybridge-walk.gif` | Eadweard Muybridge (1878), Wikimedia Commons | Public Domain |
| `hildebrand-map.jpg` · `trot-force-geom.jpg` | Usherwood & Self Davies, *eLife* 2017;6:e29495 | CC BY |
| `isaaclab-go2-rough.jpg` | NVIDIA Isaac Lab documentation | Attribution |
| `elevation-map.jpg` · `unreliable-map.gif` | ETH Zürich RSL, *Learning Robust Perceptive Locomotion* | Attribution |
| `vr-robo-pipeline.jpg` | VR-Robo project page | Attribution |
| `unitree-go2.jpg` | google-deepmind/mujoco_menagerie | BSD-3-Clause |

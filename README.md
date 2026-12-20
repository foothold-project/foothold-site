<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/foothold-project/foothold-brand/main/assets/logo/v1/foothold-lockup-primary-dark.svg">
    <img src="https://raw.githubusercontent.com/foothold-project/foothold-brand/main/assets/logo/v1/foothold-lockup-primary-light.svg" width="320" alt="FOOTHOLD">
  </picture>
</p>

<h2 align="center">FOOTHOLD 공개 연구 기록 사이트의 배포 저장소</h2>

<p align="center">Deployment repository of the FOOTHOLD public research log, generated from foothold-lab and served by Vercel.</p>

<p align="center"><b>한국어</b> · <a href="README.en.md">English</a></p>

<p align="center">
  <a href="https://foothold-project.vercel.app"><img src="https://img.shields.io/badge/site-foothold--project.vercel.app-0e7a6e" alt="Site"></a>
  <a href="https://foothold-project.vercel.app/deliverables"><img src="https://img.shields.io/badge/deliverables-PDF%208-4a5566" alt="Deliverables"></a>
  <a href="https://foothold-project.vercel.app/assets/final-deck-1210/deck.html"><img src="https://img.shields.io/badge/final%20deck-2026--12--10-161c26" alt="Final deck"></a>
</p>

이 저장소는 [foothold-project.vercel.app](https://foothold-project.vercel.app) 에 올라가는 정적 파일을 담습니다. `main` 에 들어온 커밋을 Vercel 이 그대로 배포합니다. 여기 있는 HTML 은 [foothold-lab](https://github.com/foothold-project/foothold-lab) 의 문서에서 생성한 것이라, 내용을 고치려면 lab 의 원본 문서를 고칩니다.

| | |
|---|---|
| 과정 | 인공지능사관학교 7 기 실증 02 팀 FOOTHOLD. 2026-12-10 최종 발표에서 정보통신산업진흥원장상 (우수상) |
| 기간 | 2026-08-07 저장소 시작 · 08-20 착수 · 09-30 MVP 중간 발표 · 12-01 산출물 제출 · 12-10 최종 발표 |
| 주소 | https://foothold-project.vercel.app |
| 원본 | foothold-lab 의 `docs/` · `web/` (생성기 `web/_build/build.py`) |

## 사이트에 있는 것

| 쪽 | 무엇 |
|---|---|
| [연구 기록](https://foothold-project.vercel.app/research) | lab `docs/research/` 의 조사 · 실측 문서. 틀렸던 판단과 그 정정도 함께 둡니다 |
| [산출물](https://foothold-project.vercel.app/deliverables) | 12/01 제출 최종 산출물 PDF 8 종 (기획서 · WBS · 요구사항 정의서 · 빅데이터 분석 정의서 · DB 요구사항 분석서 · 화면설계서 · 강화학습 실험 종합 보고서 · 멘토링 일지) 과 기획 · MVP 단계 제출물 |
| [최종 발표 덱 (12/10)](https://foothold-project.vercel.app/assets/final-deck-1210/deck.html) | 최종 발표에서 띄운 덱 |
| [MVP 발표 덱 (09/30)](https://foothold-project.vercel.app/assets/mvp-deck/index.html) · [MVP 종합보고서](https://foothold-project.vercel.app/assets/deliverables/mvp-submission.pdf) | 중간 발표 (rsl_rl 기준 정책) |
| [갤러리](https://foothold-project.vercel.app/gallery) | 평가 영상과 그림 |
| [도메인 백과](https://foothold-project.vercel.app/encyclopedia) · [학습 커리큘럼](https://foothold-project.vercel.app/curriculum) | 초기 (8 ~ 9 월) 공부 자료 |
| 회의 · 공지 · 다이제스트 | 8 월부터의 회의록 · 팀 공지 · 주간 요약 |

## 어떻게 만들어지나

1. lab 의 `docs/` (연구 기록 · 산출물 원본) 와 `web/` (쪽 틀 · 그림) 을 고칩니다.
2. lab 의 생성기 `web/_build/build.py` 가 HTML 을 만들고, 민감 정보 검사 · 링크 검사 같은 관문을 거쳐 이 저장소로 복사합니다.
3. 이 저장소 `main` 에 push 하면 Vercel 이 배포합니다. `vercel.json` 이 깔끔한 주소 (`.html` 없이) 와 캐시 정책을 정합니다.

그래서 이 저장소의 HTML 을 손으로 고치면 다음 생성 때 덮어써집니다. 확인만 할 때는 정적 서버로 엽니다.

```bash
git clone https://github.com/foothold-project/foothold-site
cd foothold-site && python3 -m http.server 8000   # http://localhost:8000
```

로컬 서버에서는 `.html` 없는 주소와 `vercel.json` 의 넘김이 동작하지 않습니다. 실제 동작은 공개 주소에서 봅니다.

## 다른 저장소와의 관계

| 저장소 | 하는 일 |
|---|---|
| [foothold-lab](https://github.com/foothold-project/foothold-lab) | 학습 · 실험 · 연구 기록. 이 사이트의 원본 문서와 생성기 |
| [foothold-go2](https://github.com/foothold-project/foothold-go2) | 실기 Go2 X 이식 계약과 정책 묶음 |
| [foothold-app](https://github.com/foothold-project/foothold-app) | 관제 웹 · 관제 서버 · Jetson 에이전트 |
| **foothold-site** (여기) | 공개 연구 기록 사이트 배포본 |
| [foothold-brand](https://github.com/foothold-project/foothold-brand) | 로고 · 색 · 글꼴 |

## 팀

| 이름 | 포지션 | 맡은 일 |
|---|---|---|
| 오흥재 (팀장) | Physical AI Robotics Lead | 팀 총괄 · START 보행 정책 학습 · 실기 Go2 X 통합 |
| 임석헌 | Robot Learning Engineer | AME-2 사족보행 이식 · 험지 정책 학습 |
| 오현민 | Robot Operations Engineer | 로봇 관제 · 연결 · 앱 시뮬 통합 시스템 개발 |
| 이민우 | Autonomous Navigation Engineer | 라이다 기반 자율 주행 (Point-LIO · SLAM · Nav2 · A*) |

팀 구성과 역할은 [팀 구성 문서](https://github.com/foothold-project/foothold-lab/blob/main/deliverables/final/team-roles.md) 에 있습니다.

## 그림 출처

초기 공부 자료 쪽에 쓴 바깥 그림과 라이선스입니다. 각 그림 캡션에도 적었습니다.

| 파일 | 출처 | 라이선스 |
|---|---|---|
| `muybridge-walk.gif` | Eadweard Muybridge (1878), Wikimedia Commons | Public Domain |
| `hildebrand-map.jpg` · `trot-force-geom.jpg` | Usherwood & Self Davies, *eLife* 2017;6:e29495 | CC BY |
| `isaaclab-go2-rough.jpg` | NVIDIA Isaac Lab 공식 문서 | 출처 표기 |
| `elevation-map.jpg` · `unreliable-map.gif` | ETH Zürich RSL, *Learning Robust Perceptive Locomotion* | 출처 표기 |
| `vr-robo-pipeline.jpg` | VR-Robo 프로젝트 페이지 | 출처 표기 |
| `unitree-go2.jpg` | google-deepmind/mujoco_menagerie | BSD-3-Clause |

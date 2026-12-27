// heroin.digital v34.0 — Plane Data, Quotes, Examples & Dock Keys (ES Module)

export const PLANE_MARKET_STATS = [
        {
          ja: '市場規模: 米ソフト品質不良損失 年2.41兆ドル・技術負債1.52兆ドル (CISQ)',
          en: '$2.41T/YR US POOR-SOFTWARE COST · $1.52T TECH DEBT (CISQ)'
        },
        {
          ja: '市場規模: 生成AI年2.6〜4.4兆ドル創出 (McKinsey) · 米ソフト品質不良損失 年2.41兆ドル (CISQ)',
          en: '$2.6T-$4.4T/YR AI VALUE (MCKINSEY) · $2.41T/YR US BAD-SOFTWARE COST (CISQ)'
        },
        {
          ja: '市場規模: 世界防衛支出 過去最高2.887兆ドル・10年で+41%成長 (SIPRI 2025/2026)',
          en: '$2.887T RECORD GLOBAL DEFENSE SPEND · +41% DECADE SURGE (SIPRI 2025)'
        },
        {
          ja: '市場規模: 新薬開発平均26.7億ドル (Deloitte) · 前臨床から市販到達率わずか約8.5% (HHS/ASPE)',
          en: '$2.67B AVG DRUG R&D COST (DELOITTE) · 91.5% PIPELINE ATTRITION (HHS/ASPE)'
        },
        {
          ja: 'マズロー第3階層危機: 世界の6人に1人が孤独・年87.1万人死亡 (WHO 2025) · 生産性損失 年1兆ドル',
          en: 'MASLOW TIER 3 CRISIS: 1 IN 6 LONELY · 871K DEATHS/YR (WHO 2025) · $1T LOST PRODUCTIVITY'
        },
        {
          ja: '市場規模: 米国データ侵害平均コスト過去最高 1,022万ドル・無統制AIで+67万ドル悪化 (IBM 2025)',
          en: '$10.22M RECORD US BREACH COST · +$670K SHADOW-AI PENALTY (IBM 2025)'
        },
        {
          ja: 'ロサンゼルス都市交通: 渋滞損失 年88時間 (INRIX) · 非熱意損失 年10兆ドル (Gallup)',
          en: 'LOS ANGELES CORRIDOR: 88 HRS/YR GRIDLOCK (INRIX) VS. $10T COASTING LOSS (GALLUP)'
        },
        {
          ja: '世界AI長期経済圏 年15.5〜22.9兆ドル (McKinsey) · OC・大阪・シチリア・ソウル・NY・パリを繋ぐ',
          en: '$15.5T-$22.9T AI FRONTIER (MCKINSEY) · OC · OSAKA · SICILY · SEOUL · NYC · PARIS'
        }
      ];

export const PLANES = [
        {
          id: 'gates',
          kanji: '門',
          scaleLabel: '01 · GATE',
          bgHex: 0x03050c,
          fogDensity: 0.016,
          duration: 21500,
          ja: {
            tag: '第01層 // 知は力なり · 実社会のAIとソフトウェアのものづくり',
            pillar: '2020年から静かに鍛え続けた「AI鍛冶場」。門の向こうに四次元の実行空間が直結する',
            title: '知は力なり。人の可能性を引き上げる本物の道具をつくる。',
            lead: '門が開いた先にあるのは虚無ではない。そのまま第2次元・四次元テッセラクトへと貫通する「AIソフトウェア工場」の心臓部だ。2020年から現場でじっくり鍛え上げ、複数エージェント統御、事前学習・自己反復QA、将来モデルのためのMCP人間統制までを自らの手で実装してきた母体がここにある。',
            offshoots: [
              {
                seed: '01 // 複数AIエージェントによる自律開発ライン',
                product: 'CockpitとSCCH 26パス同期で複数AIエージェントを隔離統御。失敗ログを自動で回帰テストへ変え、人間の承認下で開発速度を複利加速する。',
                gate: '米ソフト品質不良損失 年2.41兆ドル(CISQ)を削る自律開発工場 ｜ スナップショット解剖可',
                snapId: 'ai-factory'
              },
              {
                seed: '02 // モデル事前学習・自己改善・ブラインド評価',
                product: 'モデル事前学習データ整備、10課題ブラインド監査、自己反復QAプロトコルを構築。流行り言葉ではなく手戻り分数と正答単価でAIを鍛える。',
                gate: '追加インフラ費 $0・14日起動 ｜ 独自評価データセットと盲検ゲートで幻覚を遮断',
                snapId: 'llm-pretrain-qa'
              },
              {
                seed: '03 // MCP権限境界と人間による承認・安全制御',
                product: '次世代フロンティアモデルのためのMCP権限境界と人間最終承認（Egress Diff Preview）を実装。AIが暴走せず人間の判断力を拡張する安全骨格。',
                gate: '最小権限サンドボックス＋人間統制プロトコル ｜ 次世代AI運用の標準規格',
                snapId: 'mcp-regulation'
              }
            ]
          },
          en: {
            tag: 'PLANE 01 // KNOWLEDGE IS POWER · REAL-WORLD AI & SOFTWARE CRAFT',
            pillar: 'KNOWLEDGE IS POWER · BUILDING REAL TOOLS FOR SELF-BETTERMENT & HUMANKIND',
            title: 'Knowledge is power. We build tools that make people sharper.',
            lead: 'Today, AI coding and verification tools help small teams catch silent bugs and build software that once required entire departments. Everything we have built since 2020 backs our mission: partnering with people who seek deeper knowledge for self-betterment and the good of humankind.',
            offshoots: [
              {
                seed: 'PROJECT 01 // AI SOFTWARE FACTORY & CROSS-AGENT HARNESS',
                product: 'Runs isolated multi-agent workers through Cockpit and 26-pass SCCH checks, turning every caught bug into a permanent regression test before human merge.',
                gate: 'Targets $2.41T/yr US poor-software loss (CISQ) | Full architecture snapshot inside',
                snapId: 'ai-factory'
              },
              {
                seed: 'PROJECT 02 // MODEL PRE-TRAINING, SELF-ITERATION & QA EVALS',
                product: 'Custom LLM/agent pre-training curation, self-iteration flywheels, and 10-task blind QA protocols measuring human rework minutes and true cost per accepted output.',
                gate: '14-day spin-up on $0 extra infra | Eliminates prompt-wrapper fragility',
                snapId: 'llm-pretrain-qa'
              },
              {
                seed: 'PROJECT 03 // BASELINE MCP & HUMAN REGULATION SYSTEMS',
                product: 'Deterministic Model Context Protocol (MCP) permission rails, syscall sandboxes, and human-in-the-loop egress gates built to govern future frontier models safely.',
                gate: 'Human remains the hero and final authority | Production-tested governance',
                snapId: 'mcp-regulation'
              }
            ]
          }
        },
        {
          id: 'tesseract',
          kanji: '超',
          scaleLabel: '02 · TESSERACT',
          bgHex: 0x04030e,
          fogDensity: 0.013,
          duration: 21500,
          ja: {
            tag: '第02層 // 実社会のAI推論 · 3D解析とコーチングの進化',
            pillar: '裏返る四次元セルと分岐する子テッセラクト。壊れる未来を刈り取り、勝つ時間軸だけを現実化する',
            title: 'ツール、コネクタ、アプリ——次世代モデルがすべて内包していくもの。どれほど激しいノイズの中でも、最も眩い光は貫き通る。',
            lead: '私たちが集中するのはハーネス、エコシステム、そして業界の揺れ動きに左右されない独立したプロセス——正しいシステムと現場の一次知見・・それこそが他と一線を画す。',
            offshoots: [
              {
                seed: '04 // ローカル完結型 3Dリプレイ解析エンジン',
                product: '大型タイトル（Fortnite等）の非公式3Dリプレイバイナリをローカル解析。建築・弾道・2名の交戦軌道を3D空間に完全再現し、ミリ秒単位で検証する。',
                gate: '64 MiBオンデバイス高速解析・クラウド流出ゼロ ｜ 感覚論を終わらせる空間真実',
                snapId: 'replay-parser-3d'
              },
              {
                seed: '05 // 競技ゲーミング向けAI戦術コーチ',
                product: '3Dリプレイと生体反応データをAIコーチが統合解析。「もし0.4秒早く高所を取っていたら」という反事実分岐を提示し、選手の判断を劇的に進化させる。',
                gate: '68回優勝・419回Top10・賞金$198.5K+の現場知見をAIコーチングアルゴリズムへ結晶化',
                snapId: 'ai-gaming-coach'
              },
              {
                seed: '06 // 複数エージェントによる並列シミュレーション',
                product: '子テッセラクトが示す通り、複数のAIワーカーが競合する解法や30/60/90日事業ルートを同時試行し、壊れる分岐をシミュレーション内で先に捨てる。',
                gate: '生成AI経済価値 年2.6〜4.4兆ドル(McKinsey)の本丸であるR&D時間軸を圧縮',
                snapId: 'ai-factory'
              }
            ]
          },
          en: {
            tag: 'PLANE 02 // REAL-WORLD AI REASONING · 3D TELEMETRY & COACHING',
            pillar: 'AI MATERIAL DISCOVERY, GLOBAL WEATHER MODELS & REAL-TIME 3D TELEMETRY',
            title: 'Tools, connectors, apps- all things the next version model will contain. The brightest light still shines through even through the loudest noise.',
            lead: 'We focus on the harness, the ecosystem, and the processes that allow us to remain independent of the industry’s sway- proper systems and firsthand knowledge.. this is what sets this apart',
            offshoots: [
              {
                seed: 'PROJECT 04 // UNOFFICIAL 3D REPLAY PARSERS (FORTNITE)',
                product: 'Custom binary parsers and interactive 3D wireframe viewers for major titles like Fortnite, reconstructing multi-story builds, sightlines, and combat trajectories locally.',
                gate: 'Parses 64 MiB .replay streams on-device with zero cloud egress | Orbit & Duel cams',
                snapId: 'replay-parser-3d'
              },
              {
                seed: 'PROJECT 05 // AI COMPETITIVE GAMING COACH',
                product: 'Feeds 3D spatial replay states and reaction telemetry into an AI tactical coach that maps counterfactual fight branches and prescribes one high-leverage habit fix.',
                gate: 'Forged inside operations behind 68x 1st-place wins, 419 Top-10s & $198.5K+ earned',
                snapId: 'ai-gaming-coach'
              },
              {
                seed: 'PROJECT 06 // PARALLEL MULTI-AGENT BRANCH PRUNING',
                product: 'Spawns isolated sub-agent tesseracts to test rival code architectures and 30/60/90-day venture routes in parallel, merging strictly the branch that passes hard gates.',
                gate: 'Captures the R&D core of McKinsey’s $2.6T-$4.4T/yr AI productivity frontier',
                snapId: 'ai-factory'
              }
            ]
          }
        },
        {
          id: 'cosmos',
          kanji: '宙',
          scaleLabel: '03 · COSMOS',
          bgHex: 0x010206,
          fogDensity: 0.008,
          duration: 22000,
          ja: {
            tag: '第03層 // 宇宙・地球科学のAI · 実社会のスケール運用',
            pillar: 'AIが地球軌道・太陽系共鳴・銀河暗黒物質・930億光年の膨張方程式をリアルタイム解読する',
            title: 'ようこそ最前線へ——私たちと共に、重力に抗おう。',
            lead: '開発し、革新し、反復せよ——圧力や重力に押されてではなく、「限界」と信じる壁の向こうへ挑む渇望から。唯一の敗北は、諦めることだけだ。',
            offshoots: [
              {
                seed: '07 // 全米U18 eスポーツリーグ運営の自動化',
                product: '全米規模のU18 eスポーツリーグにおけるロスター照合、対戦表生成、年齢・規約監査、結果集計、配信テレメトリをAIと決定論ワークフローで一気通貫自動化。',
                gate: '数週間かかっていた大会運営手作業を数分へ圧縮 ｜ 人的ミスと不正エントリーを排除',
                snapId: 'u18-league-automation'
              },
              {
                seed: '08 // 複雑数式ソルバー ＆ Linux KVM検証環境',
                product: 'ケプラーJ2軌道摂動から銀河回転曲線、フリードマン宇宙膨張まで多階層方程式の境界破綻をAIで監査し、自社ベアメタルLinux KVM隔離環境で安全に並列計算する。',
                gate: '世界防衛・宇宙・重要インフラ市場(2.887兆ドル SIPRI)に通じる決定論ソルバー基盤',
                snapId: 'kvm-physics-solver'
              },
              {
                seed: '09 // 100万人超のコミュニティ運用 ＆ 累計10億クリック',
                product: 'オンラインプラットフォーム（Discord等）で累計100万人以上のメンバーを管理・統制し、タレント・組織・企業との協業で累計10億回（1 BILLION+）以上のクリックを創出。',
                gate: '極限トラフィックと実コミュニティ統治の両方を実証済みの圧倒的ディストリビューション力',
                snapId: 'million-community-billion-clicks'
              }
            ]
          },
          en: {
            tag: 'PLANE 03 // AI IN SPACE & EARTH SCIENCE · REAL-WORLD SCALE',
            pillar: 'EXOPLANET DISCOVERY · BLACK HOLE IMAGING · SATELLITE WILDFIRE DETECTION',
            title: 'Welcome to the frontier—come defy gravity alongside us.',
            lead: 'Develop, innovate, iterate- not from pressure or gravity, but the desire to push beyond what we believe is “the limit”. The only loss comes from giving up.',
            offshoots: [
              {
                seed: 'PROJECT 07 // AUTOMATED NATIONWIDE U18 ESPORTS LEAGUE OPS',
                product: 'End-to-end automation for national U18 esports league operations: roster eligibility, bracket scheduling, anti-smurf telemetry verification, match arbitration, and standings.',
                gate: 'Compresses weeks of manual league administration into deterministic automated pipelines',
                snapId: 'u18-league-automation'
              },
              {
                seed: 'PROJECT 08 // AI SCIENTIFIC FORMULA SOLVERS & KVM SANDBOX',
                product: 'Pairs neuro-symbolic AI equation solvers (orbital J2 harmonics, NFW dark-matter fits, Friedmann expansion) with sub-second rollback Linux KVM bare-metal isolation.',
                gate: 'Built on owned hypervisor hardware | Addresses $2.887T defense & aerospace R&D rigor',
                snapId: 'kvm-physics-solver'
              },
              {
                seed: 'PROJECT 09 // 1,000,000+ MEMBERS & 1 BILLION+ CLICKS ACCRUED',
                product: 'Managed over 1,000,000 online community members across Discord and digital ecosystems while driving over 1,000,000,000 clicks alongside talent, orgs, and brands.',
                gate: 'Battle-tested high-concurrency moderation, bot automation & viral audience scale',
                snapId: 'million-community-billion-clicks'
              }
            ]
          }
        },
        {
          id: 'cells',
          kanji: '胞',
          scaleLabel: '04 · MITOSIS',
          bgHex: 0x021014,
          fogDensity: 0.020,
          duration: 22000,
          ja: {
            tag: '第04層 // 医療・生命科学のAI · 人の健康を支える技術',
            pillar: 'AIレーザーが分裂細胞の異常染色体を精密修復し、血流バイタルと免疫標的ロックへ連鎖する',
            title: '50年解けなかった医療の壁を、現実のAIが越え始めている。',
            lead: '中央の有糸分裂を見てほしい。AIコンピュータビジョンの走査リングが赤く変異した染色体部位を即座に捕捉し、2本の光ピンセット・マイクロビームが健全なエメラルド黄金へと修復してから細胞分裂を完了させる。左の血流ではHRV・酸素リカバリ波が脈打ち、右ではAI誘導免疫細胞が異常標的を無力化する。医療の進化と人間の認知増強を直結させる実演だ。',
            offshoots: [
              {
                seed: '10 // 医療・細胞解析向けコンピュータビジョン基盤',
                product: '独自CVモデル学習からソフト・ハード端末への推論パイプライン、さらに細胞操作・顕微鏡タイムラプスの偽陽性遮断までを一貫構築。創薬と再生医療の誤判定を防ぐ。',
                gate: '1新薬平均26.7億ドル(Deloitte)・失敗率91.5%(ASPE)の創薬R&Dを守る72標的CV監査網',
                snapId: 'cv-pipeline-hardware'
              },
              {
                seed: '11 // リアルタイムデータ解析と認知パフォーマンス支援',
                product: 'Fortnite等のリアルタイム交戦テレメトリと、睡眠・HRV・238ms反応速度などの生体データをAIで統合解析。人間の集中力・回復力・意思決定速度を科学的に増強する。',
                gate: 'ウェルネスと競技現場で実証済み ｜ 感覚頼みの根性論を再現可能な生体工学へ変換',
                snapId: 'live-analytics-cognitive'
              },
              {
                seed: '12 // AI医療支援とバイオマーカー分離台帳',
                product: 'AI誘導による標的免疫ロックと、患者の主観ログ／センサー客観バイオマーカーをスキーマレベルで完全分離する臨床台帳により、次世代予防医療と長寿研究を加速する。',
                gate: '38項目検証済みコアを85%流用 ｜ 医療・ウェルネス・ヒューマンパフォーマンス横断基盤',
                snapId: 'clinical-bio-medicine'
              }
            ]
          },
          en: {
            tag: 'PLANE 04 // AI IN MEDICINE & BIOLOGY · AUGMENTING HUMAN HEALTH',
            pillar: 'ALPHAFOLD PROTEIN FOLDING · EARLY CANCER SCREENING · NEW ANTIBIOTICS',
            title: 'Solving fifty-year medical problems in real life.',
            lead: 'We separate raw sensor biomarkers from subjective notes at the schema level. One core codebase runs across CV pipelines, HRV recovery tracking, and precision biological imaging without bolted-on hacks.',
            offshoots: [
              {
                seed: 'PROJECT 10 // COMPUTER VISION TRAINING & ENDPOINT PIPELINES',
                product: 'End-to-end CV dataset curation, model training, split-cohort false-positive guards (72 targets / 622 frames), and low-latency deployment to software and hardware endpoints.',
                gate: 'Protects $2.67B/drug R&D assays (Deloitte) & powers real-time biological manipulation QA',
                snapId: 'cv-pipeline-hardware'
              },
              {
                seed: 'PROJECT 11 // LIVE ANALYTICS & AI COGNITIVE AUGMENTATION',
                product: 'Fuses live high-speed Fortnite telemetry with HRV, sleep recovery, and 238ms neuromotor latency to augment cognitive performance, wellness, and stress resilience.',
                gate: 'Proven across 5+ years of human performance ops | Turns wellness into clean telemetry',
                snapId: 'live-analytics-cognitive'
              },
              {
                seed: 'PROJECT 12 // AI-AUGMENTED PRECISION MEDICINE LEDGERS',
                product: 'Keeps subjective patient symptom logs structurally separated from objective sensor and cellular biomarkers so AI-assisted clinical interventions measure real biological truth.',
                gate: '85% shared core with our 38-check verification engine | Ready for longevity & health labs',
                snapId: 'clinical-bio-medicine'
              }
            ]
          }
        },
        {
          id: 'brain',
          kanji: '脳',
          scaleLabel: '05 · CORTEX',
          bgHex: 0x040714,
          fogDensity: 0.015,
          duration: 22200,
          ja: {
            tag: '第05層 // 人のつながりと育成 · 現場メンタリングと支援技術',
            pillar: '恐怖（扁桃体・赤）→孤立痛（帯状回・紫）→渇望（線条体・金）→帰属（前頭内側・緑）→覚醒フロー（青）へと脳が色分け発火する',
            title: '技術は人を孤立させるためではなく、再びつなぐためにある。',
            lead: '外皮が透過した脳の内部で、人間の感情5段階（①脅威と恐怖＝赤の扁桃体・脳幹 → ②孤立の痛み＝紫の帯状回・島皮質・海馬 → ③好奇心と報酬駆動＝金の側坐核・線条体 → ④帰属と信頼＝緑の内側前頭前野・TPJ → ⑤極限フロー＝青の背外側前頭前野・視覚野・小脳）が刺激ごとに色分け発火しカメラが各部位を捉える。5年超の毎日運営（全米U18最後のオリジナル創設組織XPLOC）とP2P指導陣がこの神経回路を現実の成長へ繋ぐ。',
            offshoots: [
              {
                seed: '13 // 2020年から続く現役U18名門チームの現場運営',
                product: '2020年から毎日稼働。Calvin Tampubolon・Jeffrey Okabeが率いるXP League OCは全米最長のU18全国優勝組織であり、複数名のFNCS選手・プロを輩出。PlayVS全米大学・高校Fortnite優勝も達成。現在は親ブランドBYTEの中核アンカーとして機能。',
                gate: '$350K+運用収益・毎日現場コミット ｜ 広告型SNSが壊したマズロー第3階層（帰属）の実働解',
                snapId: 'xploc-founding-org'
              },
              {
                seed: '14 // 一人ひとりに伴走するP2Pコーチング体制',
                product: 'ビジネス・競技ゲーミング・ソフトウェア工学の3領域で、人と人が直接向き合うP2Pコーチング＆メンター陣を組織。AIが準備を整え、人間コーチが人生を変える対話を担う。',
                gate: '世界の6人に1人が孤独(WHO 2025)・年1兆ドル損失に対し、本物の師弟と仲間の結束を提供',
                snapId: 'p2p-mentorship-staff'
              },
              {
                seed: '15 // 認知グラフによる振り返りと継続改善',
                product: '外皮の奥で輝く神経網のように、ブラックボックス採点を排して本人が思考・感情・意思決定の内部グラフを所有し、AIと共に自己反復成長できる認知基盤。',
                gate: '人間理解の現場実績 × 26パス自己反復AIハーネスを両方持つ唯一の創業者ポジション',
                snapId: 'mcp-regulation'
              }
            ]
          },
          en: {
            tag: 'PLANE 05 // AI FOR HUMAN CONNECTION · ACCESSIBILITY & MENTORSHIP',
            pillar: 'SPEECH-RESTORING BCIS · REAL-TIME TRANSLATION · DAILY P2P MENTORSHIP',
            title: 'Technology should bring people back together, not isolate them.',
            lead: 'Brain-computer interfaces now restore speech to paralyzed patients, and real-time translation breaks language barriers worldwide. For the last 6 years, daily youth coaching and mentorship at XP League OC taught us that real progress always serves human connection and self-betterment.',
            offshoots: [
              {
                seed: 'PROJECT 13 // 6 YRS DAILY OPS & LAST ORIGINAL FOUNDING U18 ORG',
                product: 'In operation since 2020: Calvin Tampubolon and Jeffrey Okabe lead XP League Orange County, the longest-standing U18 National Championship-earning org, only esports org to produce multiple FNCS competitors & pros, and PlayVS Collegiate & HS Fortnite National Champions. Anchored under BYTE.',
                gate: 'The Last Original Founding Organization in National U18 Esports | $350K+ client ops revenue',
                snapId: 'xploc-founding-org'
              },
              {
                seed: 'PROJECT 14 // P2P COACHING & MENTORSHIP STAFF TEAM',
                product: 'Live Person-to-Person (P2P) coaching and mentorship staff spanning Business, Competitive Gaming, and Software Engineering, backed by AI prep harnesses so mentors give 100% human presence.',
                gate: 'Cracks Maslow’s 3rd Row (Belonging) where 1 in 6 face loneliness & $1T/yr productivity loss',
                snapId: 'p2p-mentorship-staff'
              },
              {
                seed: 'PROJECT 15 // SOVEREIGN COGNITIVE GRAPHS & MODEL SELF-ITERATION',
                product: 'Transparent inner decision and emotion graphs authored and owned by the human user, paired with self-iterating agent memory so growth compounds without manipulative feeds.',
                gate: 'Unites 6 years of real human team-building with 26-pass agentic software architecture',
                snapId: 'mcp-regulation'
              }
            ]
          }
        },
        {
          id: 'molecules',
          kanji: '原',
          scaleLabel: '06 · ISOMERS',
          bgHex: 0x060412,
          fogDensity: 0.016,
          duration: 22500,
          ja: {
            tag: '第06層 // 化学・クリーンエネルギーのAI · ハードウェアと基礎科学',
            pillar: '個別分子ショーケース（Δ9-THC → CBD → アナンダミド） → CB1受容体ロック → 次次元へ繋ぐDNA二重螺旋トランジション',
            title: '最小の仕組みを深く理解することが、より良い未来の土台になる。',
            lead: 'まず閉環アゴニスト鍵 Δ9-THC、次に同一化学式 C₂₁H₃₀O₂ で開環シールドとなる CBD、さらに脳内内因性神経脂質アナンダミド (C₂₂H₃₇NO₂) を1種類ずつ単独PBRモデルで精密に解剖。続いて7回膜貫通CB1受容体への選択的ロックと細胞内シグナル伝達を実証し、次の次元へ移る最後の瞬間のみ2nmのB-DNA二重螺旋が出現して次章へと誘う。',
            offshoots: [
              {
                seed: '16 // 実機・OSセキュリティ検証（Sony実証済・次はWindows）',
                product: 'ゲームおよびプラットフォームの低レイヤ境界・耐改ざん・カーネル保護のセキュリティ検証研究（検証達成: Sony境界 ｜ 次期研究対象: Windows / Microsoft保護境界）。攻撃手法を知り尽くすからこそ堅牢な盾が作れる。',
                gate: '米国平均1,022万ドルの過去最高データ侵害損失(IBM 2025)に対抗する実践的バイナリ・境界監査力',
                snapId: 'security-research-kernel'
              },
              {
                seed: '17 // ハードウェア開発：CVエンドポイント・組込FW・独自基板(PCB/FPGA)',
                product: 'USB/BT HIDプロトコル解析・署名済みホストツールから、C/C++/Rustによるリアルタイム組込ファームウェア、エッジCV推論エンドポイント、FPGA論理設計、多層独自PCBの回路設計・実機立ち上げまでを垂直統合で実装。',
                gate: '技術スタック: C/C++ · Rust · Verilog/HDL · USB/BLE HID · エッジCV · 多層PCB設計＆実機検証',
                snapId: 'hardware-pcb-endpoints'
              },
              {
                seed: '18 // 分子結合レベルの暗号設計と署名保護',
                product: 'ピラン環1つの開閉が受容体ロックと細胞内カスケードを180度変えるように、多層16進プロトコルと鍵派生の1ビット境界をAIファジングで徹底検証する。',
                gate: '分子幾何学からファームウェア暗号署名まで貫く「1結合・1ビット」の職人規律',
                snapId: 'security-research-kernel'
              }
            ]
          },
          en: {
            tag: 'PLANE 06 // AI IN CHEMISTRY, CLEAN ENERGY & HARDWARE FUNDAMENTALS',
            pillar: 'FUSION PLASMA CONTROL · SOLID-STATE BATTERIES · TARGETED DRUG DESIGN',
            title: 'Understanding the smallest building blocks to build a better world.',
            lead: 'AI now stabilizes superheated plasma inside nuclear fusion reactors, accelerates safer battery chemistry, and helps design targeted medicines down to a single molecular bond. Our hardware, firmware, and security research is built on that same respect for fundamentals.',
            offshoots: [
              {
                seed: 'PROJECT 16 // SECURITY TESTING RESEARCH (DEFEATED: SONY | NEXT: WINDOWS)',
                product: 'Deep low-level game and platform security testing research auditing hardware-software trust boundaries, anti-tamper handshakes, and kernel telemetry (Defeated: Sony | Next: Windows / Microsoft).',
                gate: 'Offensive-grade boundary comprehension turned into defensive armor against $10.22M breaches',
                snapId: 'security-research-kernel'
              },
              {
                seed: 'PROJECT 17 // HARDWARE DEV: CV ENDPOINTS, FIRMWARE & CUSTOM PCBS',
                product: 'End-to-end hardware engineering spanning low-level USB/Bluetooth HID & bus diagnostics, bare-metal C/C++/Rust inline firmware, low-latency edge CV endpoints, FPGA/HDL logic, and multi-layer custom PCB schematic capture & board bring-up.',
                gate: 'Stack & Capabilities: C/C++ · Rust · Verilog/HDL · USB/BLE HID · Edge CV · KiCad/Altium PCB Bring-Up',
                snapId: 'hardware-pcb-endpoints'
              },
              {
                seed: 'PROJECT 18 // ISOMER LOCK PRECISION & MULTI-LAYER HEX AUDITING',
                product: 'Applies the exact stereospecific rigor witnessed in our GPCR receptor docking storyline to multi-layer hexadecimal protocol framing, pairing keys, and signed bootloaders.',
                gate: 'One ring closure flips biology; one bit boundary flips platform security',
                snapId: 'security-research-kernel'
              }
            ]
          }
        },
        {
          id: 'civilization',
          kanji: '道',
          scaleLabel: '07 · EXPRESSWAY',
          bgHex: 0x03060f,
          fogDensity: 0.012,
          duration: 24500,
          ja: {
            tag: '第07層 // ロサンゼルス都心と高速高架 · 慣性ループを抜ける資本と実行規律',
            pillar: 'FIGUEROA街路からI-110/I-10高架本線、DTLA摩天楼へ // 30・60・90日の検証オフランプ',
            title: '昨日の出口を回る渋滞を抜け、複利で伸びる本線へ出る。',
            lead: 'ロサンゼルスの街路を歩く人々、フィゲロア通りとウィルシャーの摩天楼、そして頭上を貫くI-110・I-10高速高架。多くの組織が惰性の周回ループで燃料を燃やす中、俺たちは30・60・90日の採算ゲートと検証基盤でB2B・B2C・非営利の3車線を同じエンジンで走らせる。',
            offshoots: [
              {
                seed: '19 // 法人・個人・非営利を横断する3車線実行基盤',
                product: '法人向けAI監査・大会自動化(B2B)、個人向けコーチング・診断ツール・ハード(B2C)、青少年育成・保護者支援(Non-Profit)を同一検証コアで運用。',
                gate: '単一市場の波に左右されない複数セクター横断の収益と現場実績',
                snapId: 'multi-sector-b2b-b2c-np'
              },
              {
                seed: '20 // Altitude Speed+ と自社AI開発工場',
                product: '従量API課金ではなく定額サブスク枠で任意のLLM/エージェントを束ねる「Altitude Speed+」と自律検証ハーネスが、開発手戻りを最小化する。',
                gate: '90日ごとに実需と単体採算を検証し、未達車線は即座に切り替える資本規律',
                snapId: 'altitude-speed-plus'
              },
              {
                seed: '21 // 現場の人間スケールから都市インフラ規模への接続',
                product: '目の前の1人の生徒・1つの現場で磨いたオペレーション規律を、そのまま100万人超のコミュニティ統治と大規模トラフィック運用へ拡張する。',
                gate: '次の第08層「SKY」でオレンジカウンティ拠点から世界6都市の立体都市へ飛翔',
                snapId: 'million-community-billion-clicks'
              }
            ]
          },
          en: {
            tag: 'PLANE 07 // LOS ANGELES EXPRESSWAY · STREET REALITY TO METROPOLIS SCALE',
            pillar: 'FIGUEROA & WILSHIRE -> I-110 / I-10 VIADUCT -> 6TH ST ARCHES // 30-60-90 DAY DISCIPLINE',
            title: 'Break out of the commuter loop and build on the mainline.',
            lead: 'From pedestrian sidewalks along Figueroa and Wilshire up onto the I-110 and I-10 elevated freeway decks framing Downtown Los Angeles, most teams burn years circling the same congested loop. We run hard 30/60/90-day unit-margin off-ramps across B2B, D2C, and Non-Profit lanes so real work compounds.',
            offshoots: [
              {
                seed: 'PROJECT 19 // B2B, D2C & NON-PROFIT MULTI-LANE EXECUTION',
                product: 'Live operational capacity spanning B2B enterprise AI audits and league automation, D2C tools/coaching/hardware, and Non-Profit youth and parent programs.',
                gate: 'Three durable operating lanes sharing one verification and governance stack',
                snapId: 'multi-sector-b2b-b2c-np'
              },
              {
                seed: 'PROJECT 20 // ALTITUDE SPEED+ & SUBSCRIPTION-NATIVE ORCHESTRATION',
                product: 'Our model-agnostic take on OpenAI’s Skydive workflow—running across any LLM or agent on flat-rate subscriptions instead of metered API burn.',
                gate: 'Hard 30/60/90-day unit-margin gates decide what scales and what gets cut',
                snapId: 'altitude-speed-plus'
              },
              {
                seed: 'PROJECT 21 // FROM STREET-LEVEL CRAFT TO METROPOLIS INFRASTRUCTURE',
                product: 'Every system starts shoulder-to-shoulder with real people on the ground before scaling to 1,000,000+ community members and 1,000,000,000+ clicks.',
                gate: 'Ascend into Plane 08 (SKY) to fly from our Orange County home across 6 global 3D cities',
                snapId: 'million-community-billion-clicks'
              }
            ]
          }
        },
        {
          id: 'sky',
          kanji: '空',
          scaleLabel: '08 · SKY',
          bgHex: 0x030816,
          fogDensity: 0.00010,
          duration: 66000,
          ja: {
            tag: '第08層 // SKY · オレンジカウンティから世界6都市を巡る立体都市と人間の営み',
            pillar: 'ORANGE COUNTY · OSAKA · SICILY · SEOUL · NEW YORK · PARIS // 知は力なり・人類の善のために',
            title: '自分自身も、次のソフトウェア更新も、常識外れの事業計画も、磨き続けることを止めない人間のために。なぜYC（Y Combinator）だけに全ての力を握らせるのか？',
            lead: '本拠地オレンジカウンティ（コスタメサ・ニューポート・アーバイン）の街路を歩く人々から高度を引き上げ、大阪、シチリア、ソウル、ニューヨーク、パリへ。会場に縛られない遠隔大会運営とクラウド放送スタジオ、そして実世界で機能するAIを武器に、さらなる知と自己研鑽、人類の善を求める仲間と共に未来を築く。',
            offshoots: [
              {
                seed: '22 // 国境なき遠隔大会運営統括＆クラウド放送スタジオ',
                product: 'オレンジカウンティを起点に、物理会場ゼロで多地域ブラケット統括・遠隔ロビー進行・マルチカメラ切替・ライブHUD配信を世界規模で完結させる遠隔放送基盤。',
                gate: 'ローカル運営の限界を超え、少人数で世界複数都市の競技興行を同時統括',
                snapId: 'remote-tournament-broadcast-studio'
              },
              {
                seed: '23 // 世界ブランドとの協業実績と累計10億クリックの到達力',
                product: 'Red Bull Gaming、Norton Gaming、RESPAWN、USA Games Orlando 2022、韓国Npay、COPEとの実績、全米U18最古参XP League OC、100万人超のコミュニティ基盤。',
                gate: '2020年から毎日積み上げた現場の信用と配信網が、次のグローバル展開の滑走路になる',
                snapId: 'million-community-billion-clicks'
              },
              {
                seed: '24 // 知は力なり — 共に学び、より良い未来を築くパートナーへ',
                product: '初期$2,500創業枠（15.25%）、R1 AI基盤枠（月$250-$500）、$10エメラルド挑戦、チップ支援、$4.99市民評議会まで、志を共有する全ての人に扉を開いている。',
                gate: '下の「支援・出資 / Donate | Invest」から全プロジェクト詳細と協業ロゴを確認可能',
                snapId: 'multi-sector-b2b-b2c-np'
              }
            ]
          },
          en: {
            tag: 'PLANE 08 // SKY · LIVING STREETS TO GLOBAL 3D CITIES',
            pillar: 'ORANGE COUNTY · OSAKA · SICILY · SEOUL · NEW YORK · PARIS // KNOWLEDGE IS POWER',
            title: 'Built for people who never stop iterating - whether that be themselves, their next software update, or a completely radical business plan. Why give YC (Y Combinator) all the power?',
            lead: 'Dive down to street level where real people walk and live—starting in our Orange County home across Costa Mesa, Newport Harbor, Huntington, Irvine, and Anaheim—then zoom skyward across Osaka, Sicily, Seoul, New York, and Paris. Knowledge is power. We want to work with those who seek more knowledge in the pursuit of self-betterment and the good of humankind.',
            offshoots: [
              {
                seed: 'PROJECT 22 // BORDERLESS REMOTE TOURNAMENT ADMIN & CLOUD BROADCAST STUDIO',
                product: 'Multi-region bracket orchestration, cross-timezone check-ins, anti-cheat enforcement, and cloud multi-cam broadcast switching operating globally without local-venue limits.',
                gate: 'Proven remote live-production architecture connecting players and audiences across continents',
                snapId: 'remote-tournament-broadcast-studio'
              },
              {
                seed: 'PROJECT 23 // ORANGE COUNTY ROOTS & GLOBAL PARTNER PEDIGREE',
                product: 'Home to XP League Orange County (longest-standing founding U18 organization) and collaborations with Red Bull Gaming, Norton Gaming, RESPAWN, USA Games 2022, Npay (Korea), and COPE.',
                gate: '1,000,000+ community members managed and 1,000,000,000+ clicks accrued since 2020',
                snapId: 'million-community-billion-clicks'
              },
              {
                seed: 'PROJECT 24 // ECOSYSTEM MVP V1 → OPEN FOR ALIGNED PARTNERS & INVESTORS',
                product: 'Every entry lane is live today: $2,500 Founding Debt-Clear (15.25%), $250-$500/mo Round 1 AI Stack, $10 Emerald Flip, Supporter Tip Jar, and $4.99 Sovereign Council.',
                gate: 'Open "Donate | Invest" below to inspect all 17 project snapshots & partner credentials',
                snapId: 'multi-sector-b2b-b2c-np'
              }
            ]
          }
        }
      ];

export const RAIL_TITLES = ['GATE', 'TESSERACT', 'COSMOS', 'MITOSIS', 'CORTEX', 'ISOMERS', 'EXPRESSWAY', 'SKY'];

export const FOUNDING_QUOTES = [
        {
          huge: 'FOUNDING AGE',
          sub: 'DIGITAL GOLD RUSH · STEP ACROSS THE THRESHOLD',
          eye: 'SOVEREIGN GATE · 01',
          ja: '歴史が振り返るとき、ここが「本当の建国時代」だったと語る。',
          en: 'When history looks back, it will call this the true Founding Age.',
          tag: 'BY THE FOUNDER, FOR THE PEOPLE // ENTER THE FORGE'
        },
        {
          huge: 'BEYOND TIME',
          sub: 'EXPAND PERCEPTION · FOLD TEN FUTURES INTO ONE',
          eye: 'HYPER-DIMENSIONAL · 02',
          ja: '言葉を超えた視座に一度触れた人間は、二度と平面の檻には戻らない。',
          en: 'Once perception breaks past the flat wall of habit, you see ten timelines where others see a cage.',
          tag: '4D TESSERACT // HUMAN CAPABILITY MULTIPLIED'
        },
        {
          huge: 'GOLD RUSH',
          sub: 'INTELLIGENCE · CHARACTER · DAILY GRIT',
          eye: 'NEW FRONTIER · 03',
          ja: 'かつて工場と巨大資本が必要だった。今は知性と品格があれば、1人が文明を動かせる。',
          en: 'What once took factories and empires now bows to intelligence, character, and daily grit.',
          tag: 'ONE PERSON + THE TRUTH IS A MAJORITY'
        },
        {
          huge: 'ONLY NOW',
          sub: 'ONE HUMAN · INFINITE LEVERAGE',
          eye: 'INFLECTION POINT · 04',
          ja: '普通の人間が革命家・創業者・指導者になれる唯一の扉が、今まさに開いている。',
          en: 'If an ordinary human ever had the chance to become a revolutionary, a builder, or a leader, the only time is now.',
          tag: 'EARNED SCALE // ZERO FAKE TEMPLATES'
        },
        {
          huge: 'BELONGING',
          sub: 'CICERO · EVEN THE STARS MEAN MORE WITH FRIENDS',
          eye: 'MASLOW ROW THREE · 05',
          ja: 'アルゴリズムは孤独を売る。本物の居場所は、毎日現場で肩を並べる仲間としか作れない。',
          en: 'Algorithms sell isolation. Real belonging is built shoulder to shoulder, showing up every single day.',
          tag: '6 YEARS DAILY LIVE OPS // XP LEAGUE OC'
        },
        {
          huge: 'ONE BOND',
          sub: 'PRECISION FLIPS EMPIRES',
          eye: 'MOLECULAR TRUTH · 06',
          ja: '同じ部品でも結合ひとつで毒にも薬にもなる。勝負を決めるのは誠実な設計精度だ。',
          en: 'Identical parts can build opposite worlds. Honest precision is what separates medicine from noise.',
          tag: 'YOU CANNOT COMPOUND WHAT YOU KEEP CHANGING'
        },
        {
          huge: 'NEW ROADS',
          sub: 'THE META-STORY WE BUILD TOGETHER',
          eye: 'OPEN EXPRESSWAY · 07',
          ja: '昨日の出口を回り続けるな。時代を超える本線を、今ここから仲間と敷け。',
          en: 'Stop circling yesterday’s exit. Build the road that outlives the cycle.',
          tag: 'LOS ANGELES EXPRESSWAY // 30-60-90 DAY DISCIPLINE'
        },
        {
          huge: 'ONE SKY',
          sub: 'ORANGE COUNTY · OSAKA · SICILY · SEOUL · NEW YORK · PARIS',
          eye: 'GLOBAL HORIZON · 08',
          ja: '知は力なり。街角の一人ひとりの営みから高度を上げ、善き未来を求める仲間と世界を繋ぐ。',
          en: 'Knowledge is power. Start where real people live, then rise to connect builders who seek the good of humankind.',
          tag: 'FROM COSTA MESA TO THE WORLD // REMOTE BROADCAST & LIVING CITIES'
        }
      ];

export const PLANE_EXAMPLES = {
        '0-0': {
          tag: 'PLANE 01 // TACTICAL TOPOGRAPHY & REPLAY HARNESS',
          titleJa: 'ローカル完結型 3D戦術マップ & リプレイ解析エンジン',
          titleEn: 'Local-First 3D Tactical Topography & Replay Engine',
          img: 'assets/showcase-tactical-3d.webp',
          kpis: ['64 MIB ON-DEVICE', 'ZERO CLOUD EGRESS', '9 VECTOR LAYERS'],
          bulletsJa: [
            '最大64 MiBの .replay バイナリをクラウド送信ゼロでMacローカル高速解析',
            'ルート、ドロップ、ハザード、撤退線を3D等高線上にリアルタイム重畳',
            'Cockpit / SCCH の決定論的ログ検証から生まれた実戦プロダクト'
          ],
          bulletsEn: [
            'Parses 64 MiB .replay files locally on Mac with zero cloud data leakage',
            'Projects routes, hazard zones, and retreat vectors over 3D terrain contours',
            'Direct commercial proof of our local-first verification architecture'
          ],
          captionJa: '机上のスライドではなく、現場の意思決定をミリ秒単位で支える稼働中の空間ツール。',
          captionEn: 'Runs locally on Mac. Turns raw 64 MiB replay binaries into 3D route and combat breakdowns in seconds.'
        },
        '0-2': {
          tag: 'PLANE 01 // SILICON TO SOFTWARE VERTICAL',
          titleJa: 'フルスタック・ハードウェア開発：組込FWから独自基板・FPGAまで',
          titleEn: 'Full-Stack Hardware Engineering: Firmware Down to Custom Silicon',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['C/C++ · RUST FW', 'EDGE CV + FPGA', 'CUSTOM PCB BRING-UP'],
          bulletsJa: [
            'ホスト〜デバイス層: USB/Bluetooth HID・オーディオバス解析と署名済み診断・制御ドライバ実装',
            '組込・エッジ層: ベアメタル／RTOSリアルタイムFW、低遅延CV推論エンドポイント、FPGA/HDL論理設計',
            '物理基板層: 多層回路図・PCBレイアウト設計、ロジックアナライザ実機検証、小ロット試作・立ち上げ'
          ],
          bulletsEn: [
            'Host-to-Device Layer: USB/Bluetooth HID & audio bus diagnostics, signed host tooling, and protocol telemetry',
            'Embedded & Edge Layer: Bare-metal/RTOS C/C++/Rust inline firmware, quantized CV endpoints, and FPGA/HDL logic',
            'Physical Board Layer: Multi-layer schematic capture, custom PCB layout, oscilloscope/logic bring-up, and small-batch prototyping'
          ],
          captionJa: 'OSドライバ・組込ファームウェアから物理基板の回路設計・実機立ち上げまで一気通貫で担える垂直技術力。',
          captionEn: 'Vertical engineering reach from host bus diagnostics and compiled firmware straight down to custom PCBs and FPGA logic.'
        },
        '1-0': {
          tag: 'PLANE 02 // 4D HYPERCUBE & PARALLEL TIMELINES',
          titleJa: '4D テッセラクト並列実行 & 時間軸折り畳みエンジン',
          titleEn: '4D Tesseract Parallel Timeline & Branching Engine',
          img: 'assets/showcase-tesseract-3d.webp',
          kpis: ['4D STEREOGRAPHIC', 'PARALLEL WORKERS', '26-PASS MEMORY'],
          bulletsJa: [
            '複数の自律ワーカーが競合する設計案を並列時間軸で同時実装・自動テスト',
            '26パスのSCCHグラフ同期により、セッションを跨いでも文脈と教訓を完全保持',
            '失敗する分岐を隔離環境内で先に刈り取り、最良の1本だけを本線へ統合'
          ],
          bulletsEn: [
            'Runs competing architectural branches in parallel isolated sandboxes simultaneously',
            '26-pass SCCH memory synchronization preserves institutional context across time',
            'Prunes failing timelines in simulation before a dollar of market capital is spent'
          ],
          captionJa: '直線的な試行錯誤を超え、複数の未来を同時に織り上げる高次元エンジニアリング。',
          captionEn: 'Folds parallel engineering futures into the present so only verified branches survive.'
        },
        '1-1': {
          tag: 'PLANE 02 // COUNTERFACTUAL ROUTE SIMULATION',
          titleJa: '反事実ルート分岐 & 先読みトポグラフィ検証',
          titleEn: 'Counterfactual Route & Timeline Branch Simulation',
          img: 'assets/showcase-tactical-3d.webp',
          kpis: ['MULTI-PATH SIM', 'PRE-MORTEM GATES', 'ZERO BLIND BETS'],
          bulletsJa: [
            '実行前に10本の正当なルートを地図化し、今すぐ走る1本と待機させる9本を定量選別',
            '各分岐の30/60/90日採算ラインを事前に固定し、感情的なサンクコストを排除',
            '視野の広さを「迷い」ではなく「圧倒的な選択精度」へ変える意思決定構造'
          ],
          bulletsEn: [
            'Maps ten legitimate paths upfront and isolates the highest-conviction corridor',
            'Pre-commits 30/60/90-day validation gates so ego never overrides reality',
            'Turns panoramic pattern recognition into surgical execution speed'
          ],
          captionJa: '無数の可能性が見える頭脳を、冷徹な実行順序へと結晶化させる羅針盤。',
          captionEn: 'Crystallizes multidimensional foresight into disciplined, sequential execution.'
        },
        '2-0': {
          tag: 'PLANE 03 // DENIED-COMMS C2 RECONSTRUCTION',
          titleJa: '通信途絶耐性・マルチユニット3D軌道再構築',
          titleEn: 'Denied-Comms Multi-Unit 3D Trajectory Reconstruction',
          img: 'assets/showcase-fightlab-3d.webp',
          kpis: ['FAULT-TOLERANT SYNC', 'ORBIT / DUEL CAM', 'ZERO DUPLICATION'],
          bulletsJa: [
            '回線が断続する現場でも物資・ユニット状態の二重計上やドリフトを防止',
            '交戦・移動ログを3D空間に決定論的に再構築し、事後検証の曖昧さを排除',
            '災害救援から防衛兵站までそのまま適用できる高信頼ステート台帳'
          ],
          bulletsEn: [
            'Prevents duplicate supply dispatch and state drift across disconnected field teams',
            'Reconstructs multi-unit trajectories in 3D space with orbital camera telemetry',
            'Built for disaster response, contested logistics, and high-reliability operations'
          ],
          captionJa: '回線が切れた瞬間に真価を発揮する、極限環境向けの指揮・兵站データ基盤。',
          captionEn: 'State ledger and 3D spatial replay built for environments where connectivity fails.'
        },
        '2-2': {
          tag: 'PLANE 03 // KVM HYPERVISOR & PHYSICS HARNESS',
          titleJa: 'Linux KVM 隔離キューブ & 物理境界ソルバー監査',
          titleEn: 'KVM Hypervisor Isolation Cube & Physics Solver Guard',
          img: 'assets/showcase-physics-3d.webp',
          kpis: ['INSTANT ROLLBACK', 'OWNED BARE-METAL', 'BOUNDARY AUDIT'],
          bulletsJa: [
            '不審なワークロードを使い捨てKVMゲスト内に封じ込め、数秒で完全ロールバック',
            '多階層物理シミュレーションの境界条件崩壊や非物理ドリフトを自動検知',
            '自社所有ベアメタル環境で今日から稼働している実証ラボ'
          ],
          bulletsEn: [
            'Contains untrusted execution inside disposable KVM guests with instant rollback',
            'Flags boundary-condition divergence across orbital and fluid physics simulations',
            'Running today on owned bare-metal hypervisor hardware'
          ],
          captionJa: 'サイバー隔離と応用物理計算の双方を支える、決定論的検証キューブ。',
          captionEn: 'Deterministic isolation hardware backing both cyber containment and physics R&D.'
        },
        '3-0': {
          tag: 'PLANE 04 // LIVE-CELL MICROSCOPY ASSAY QA',
          titleJa: '有糸分裂タイムラプス顕微鏡・偽陽性ガード',
          titleEn: 'Live-Cell Mitosis Microscopy False-Positive Guard',
          img: 'assets/showcase-mitosis-3d.webp',
          kpis: ['72 TARGETS / 622 FRAMES', 'BATCH DRIFT AUDIT', 'WET-LAB QA'],
          bulletsJa: [
            '照明や培養プレート差によって画像AIが起こす偽陽性（+13件型の罠）を自動検出',
            '72標的×622フレームの分割コホート視覚監査ハーネスを細胞研究へ直転用',
            '誤った分類結果が論文や創薬パイプラインに混入する手前で遮断'
          ],
          bulletsEn: [
            'Catches plate and lighting artifacts before vision models misclassify cell division',
            'Direct port of our verified 72-target, 622-frame split-cohort vision audit',
            'Protects wet-lab and biotech pipelines from costly false-positive cascades'
          ],
          captionJa: '視覚AIの「もっともらしい嘘」を許さない、生命科学グレードの監査フィルター。',
          captionEn: ' stops computer-vision hallucinations from polluting cellular research.'
        },
        '3-1': {
          tag: 'PLANE 04 // HUMAN READINESS & PERFORMANCE',
          titleJa: '生体リカバリ計測 & チャンピオンシップ実績システム',
          titleEn: 'Human Readiness & Championship Performance Architecture',
          img: 'assets/showcase-readiness-3d.webp',
          kpis: ['68× 1ST PLACE', '419 TOP-10', '$198,500+ EARNED'],
          bulletsJa: [
            '68回の優勝、419回のTop10、累計賞金$198,500+を支えた実戦コンディショニング体系',
            '睡眠、HRV（心拍変動）、神経反応レイテンシ、練習負荷を一つのループで統合',
            '主観的な疲労感と客観バイオマーカーを分離追跡し、燃え尽きと怪我を防ぐ'
          ],
          bulletsEn: [
            'Proven training architecture behind 68 first-place wins and $198,500+ earned',
            'Correlates sleep, HRV waveforms, motor latency, and competitive workload',
            'Keeps subjective fatigue logs cleanly separated from objective sensor readouts'
          ],
          captionJa: '人間の集中力と回復力を再現可能なシステムへと落とし込んだ実証済みモデル。',
          captionEn: 'Repeatable human performance engineering backed by national championship results.'
        },
        '4-1': {
          tag: 'PLANE 05 // MASLOW TIER 03: BELONGING ARCHITECTURE',
          titleJa: 'マズロー第3階層（帰属と絆）の再設計ピラミッド',
          titleEn: 'Cracking Maslow’s 3rd Row: Genuine Belonging Engine',
          img: 'assets/showcase-maslow-3d.webp',
          kpis: ['1 IN 6 LONELY (WHO)', '871K DEATHS/YR', 'ZERO AD EXTRACTION'],
          bulletsJa: [
            '他社が失敗した理由: 広告・滞在時間モデルは「孤独の解消」ではなく「孤独の麻痺と依存」で収益が最大化する構造欠陥を持つ',
            '我々が突破できる理由: 本人主権の感情グラフ × 共通目標での役割分担 × 現実の育成現場($350K+実績)の知見を閉ループで反復できる',
            'AIが人を画面に閉じ込めるのではなく、人と人が現実で信頼を結ぶための触媒として機能する設計'
          ],
          bulletsEn: [
            'Why Big Tech failed: Ad-feed and AI-companion models profit by keeping users isolated and scrolling, making real belonging bad for ARPU',
            'Why we can iterate it: We measure real-world cohort cohesion, role trust, and shared mission milestones backed by $350K+ in live human ops',
            'Uses sovereign AI graphs to connect people into accountable tribes rather than trapping them in synthetic chat loops'
          ],
          captionJa: 'どれほど計算機が進化しても、人間が最後に求める第3階層の「居場所と絆」を技術と現場の両面から解き明かす。',
          captionEn: 'Turns technology from an isolation machine back into an engine for real human brotherhood and belonging.'
        },
        '4-0': {
          tag: 'PLANE 05 // SOVEREIGN COGNITIVE GRAPH',
          titleJa: '本人主権の4段階認知ループ & 感情意思決定マップ',
          titleEn: 'User-Sovereign 4-Stage Cognitive & Emotion Decision Graph',
          img: 'assets/showcase-cognition-3d.webp',
          kpis: ['PLAN · POSITION', 'EXECUTE · IMPROVE', 'ZERO OPAQUE SCORING'],
          bulletsJa: [
            'ブラックボックスなAI採点を排し、本人が自分の感情と選択の地図を編集・所有',
            'Plan → Position → Execute → Improve の4象限で思考と振り返りを構造化',
            '本人が許可した範囲だけを臨床家やコーチと安全に共有できる高信頼設計'
          ],
          bulletsEn: [
            'Zero hidden AI scoring: users author, edit, and own their cognitive and emotional maps',
            'Structures high-pressure growth into Plan, Position, Execute, and Improve loops',
            'Selective clinician and coach sharing built on transparent user consent'
          ],
          captionJa: '人の内面を勝手に採点せず、本人の手綱を取り戻させるための認知インフラ。',
          captionEn: 'Transparent cognitive tooling that restores agency instead of scoring people in secret.'
        },
        '5-0': {
          tag: 'PLANE 06 // ISOMER LOCK & HEX-CRYPTOLOGY',
          titleJa: 'C₂₁H₃₀O₂ 構造反転と16進プロトコル境界から専用基板まで',
          titleEn: 'Isomer Bond Precision, Hex-Cryptology & Custom PCB Stack',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['C₂₁H₃₀O₂ RING FLIP', 'HEX LAYER AUDIT', 'TRACEABLE SILICON'],
          bulletsJa: [
            'ピラン環1つでCBDからΔ9-THCへ作用が反転する厳密さをプロトコル監査へ適用',
            'ペアリング鍵派生やファームウェア署名の1ビット境界を認可環境でストレステスト',
            'ソフト診断で顧客基盤を固めた上で、高粗利なカスタム基板・実機製造へ接続'
          ],
          bulletsEn: [
            'Mirrors how one C₂₁H₃₀O₂ ring closure flips receptor locking in 16-bit protocol audits',
            'Stress-tests pairing key derivation, installer signing, and multi-layer hex wrappers',
            'Bridges verified firmware directly into traceable custom PCB hardware batches'
          ],
          captionJa: '1結合・1ビットの精度にこだわる姿勢が、暗号とハードウェアの信頼を決める。',
          captionEn: 'Single-bond, single-bit discipline applied across cryptography and custom silicon.'
        },
        '6-0': {
          tag: 'PLANE 07 // N3XUS 3D SPATIAL ARENA',
          titleJa: 'N3XUS 3D 空間リプレイ & 建築ワイヤーフレーム再構築',
          titleEn: 'N3XUS 3D Spatial Arena & Wireframe Telemetry Replay',
          img: 'assets/showcase-fightlab-3d.webp',
          kpis: ['3D WIREFRAME ARENA', '0.5× / 1× / 2× SCRUB', 'LIVE DAMAGE HUD'],
          bulletsJa: [
            '多層建築と2名の軌道（Alphaシアン / Betaクリムゾン）を3D空間で完全再現',
            'Orbit / Follow / Duel カメラ切替とタイムライン可変速スクラブで判断の癖を可視化',
            '感覚の反省会を終わらせ、次の1手で直すべき行動を即座に抽出する高速ループ'
          ],
          bulletsEn: [
            'Reconstructs multi-story structures and dual trajectories in interactive 3D wireframe',
            'Orbit, Follow, and Duel cameras with 0.5x/1x/2x scrubbing expose exact decision habits',
            'Turns vague post-mortems into one immediate, verifiable adjustment'
          ],
          captionJa: '惰性の反復を断ち切り、1回の経験を確実な進化へ変えるための空間検証エンジン。',
          captionEn: 'Breaks repetitive habit loops by turning raw experience into exact spatial feedback.'
        },
        '6-1': {
          tag: 'PLANE 07 // EXPRESSWAY & OFF-RAMP ARCHITECTURE',
          titleJa: '複利の高速本線と30 / 60 / 90日オフランプ設計図',
          titleEn: 'Compounding Expressway & 30/60/90-Day Sovereign Off-Ramps',
          img: 'assets/showcase-tactical-3d.webp',
          kpis: ['30 / 60 / 90D GATES', 'DOWNSIDE PROTECTED', 'COMPOUNDING CORE'],
          bulletsJa: [
            '先行事業で鍛えたAI隔離・監査・決済の共通基盤が次事業の立ち上げ時間を劇的短縮',
            '30/60/90日ゲートごとに「拡張・有償コンシェルジュ化・ハード派生・撤退」を冷静に選択',
            'サンクコストの罠に陥らず、勝てる本線だけに燃料を注ぎ続ける資本配分規律'
          ],
          bulletsEn: [
            'Shared isolation, audit, and billing harnesses slash spin-up time on every new venture',
            'Hard 30/60/90-day gates unlock scale, concierge tiers, hardware spin-outs, or clean exits',
            'Eliminates sunk-cost loops so capital compounds strictly inside winning lanes'
          ],
          captionJa: 'いつでも自在にオフランプを切れる設計だからこそ、本線では誰よりも速く踏み込める。',
          captionEn: 'Knowing every off-ramp is mapped lets us run full throttle on the mainline.'
        }
      };

export const EXTRA_PLANE_EXAMPLES = {
        '0-1': {
          tag: 'PLANE 01 // MODEL PRE-TRAINING, SELF-ITERATION & BLIND QA',
          titleJa: 'LLM事前学習キュレーション & 10課題ブラインドQA監査基盤',
          titleEn: 'Model Pre-Training, Self-Iteration & 10-Task Blind QA Engine',
          img: 'assets/showcase-tesseract-3d.webp',
          kpis: ['PRE-TRAIN CURATION', '10-TASK BLIND QA', '$0 EXTRA INFRA'],
          bulletsJa: [
            'ドメイン特化コーパス選別・合成軌道生成から自己反復ファインチューニングまで一貫設計',
            '人間の手戻り分数・失敗率・1承認成果あたり実コストを盲検テストで定量測定',
            '本番失敗ログを自動で評価ベンチマークへ還流させる自己進化ループ'
          ],
          bulletsEn: [
            'Curates high-signal pre-training trajectories and synthetic verification pairs',
            'Measures hard failure rates, human review minutes, and cost per accepted output',
            'Feeds every production edge case back into permanent blind regression suites'
          ],
          captionJa: 'AIを雰囲気ではなく冷徹な計測プロトコルで鍛え上げる評価工場。',
          captionEn: 'Turns model evaluation and self-iteration into a measurable engineering discipline.'
        },
        '1-2': {
          tag: 'PLANE 02 // AI COMPETITIVE GAMING COACH & FIGHT LAB',
          titleJa: 'AI競技ゲーミングコーチ & 反事実ファイトラボ分岐解析',
          titleEn: 'AI Competitive Gaming Coach & Counterfactual Fight-Lab Engine',
          img: 'assets/showcase-fightlab-3d.webp',
          kpis: ['68× 1ST PLACE', '$198,500+ EARNED', 'COUNTERFACTUAL AI'],
          bulletsJa: [
            '3D空間リプレイから交戦前の角度・高所・資源消費・反応遅延を自動抽出',
            '「どの1手を変えれば勝率が反転したか」をAIコーチが反事実シミュレーションで提示',
            '全米トップ水準の育成実績（68回優勝・419回Top10）をソフトウェアへ体系化'
          ],
          bulletsEn: [
            'Extracts sightlines, layer control, resource burn, and reaction timing from 3D replays',
            'Simulates counterfactual micro-decisions to isolate the single highest-EV adjustment',
            'Encodes coaching methodology behind 68 first-place finishes and $198.5K+ prize earnings'
          ],
          captionJa: 'トップ選手の頭脳とコーチの眼をAI推論パイプラインへ落とし込んだ実戦システム。',
          captionEn: ' Championship coaching intelligence distilled into an interactive 3D AI coach.'
        },
        '2-1': {
          tag: 'PLANE 03 // NATIONWIDE U18 LEAGUE AUTOMATION & 1M+ SCALE',
          titleJa: '全米U18 eスポーツリーグ自動化 & 100万人コミュニティ基盤',
          titleEn: 'Nationwide U18 League Automation & 1M+ Community Infrastructure',
          img: 'assets/showcase-physics-3d.webp',
          kpis: ['NATIONWIDE U18', '1M+ DISCORD MEMBERS', '1 BILLION+ CLICKS'],
          bulletsJa: [
            '全米規模のロスター資格照合、対戦表自動編成、試合テレメトリ回収、裁定ログを一元自動化',
            'Discord等で累計100万人超のメンバーを管理してきた高負荷ボット＆モデレーション網',
            'タレント・組織・ブランド協業で累計10億クリック超を生み出した配信導線と直結'
          ],
          bulletsEn: [
            'Automates national U18 roster verification, bracket ops, match telemetry, and standings',
            'Backed by battle-tested Discord architecture that has managed over 1,000,000 members',
            'Connected directly to media and talent engines with over 1,000,000,000 clicks accrued'
          ],
          captionJa: '全国規模の大会運営と100万人規模のコミュニティを少人数で回す自動化インフラ。',
          captionEn: 'High-concurrency league and community automation proven at nationwide scale.'
        },
        '3-2': {
          tag: 'PLANE 04 // AI-AUGMENTED PRECISION MEDICINE & CELL REPAIR',
          titleJa: 'AI誘導セルマニピュレーション & 臨床バイオマーカー分離台帳',
          titleEn: 'AI-Guided Cell Manipulation QA & Clinical Biomarker Ledger',
          img: 'assets/showcase-mitosis-3d.webp',
          kpis: ['OPTICAL-TWEEZER QA', 'SUBJECTIVE ≠ SENSOR', 'LONGEVITY & MED'],
          bulletsJa: [
            '顕微鏡CVスキャンで分裂異常を即座に特定し、精密操作プロセスの偽陽性を遮断',
            '患者の主観申告とウェアラブル・血液・細胞センサー値をスキーマレベルで完全分離',
            '創薬R&Dから予防医療・コンディショニングまで応用可能な高信頼バイオ台帳'
          ],
          bulletsEn: [
            'Real-time CV anomaly detection guiding micro-manipulation and wet-lab assay QA',
            'Structurally separates subjective patient logs from objective clinical sensor biomarkers',
            'Bridges precision cellular medicine, recovery science, and longitudinal health tracking'
          ],
          captionJa: 'AIの視覚精度と厳格なデータ分離で医療とウェルネスの再現性を引き上げる。',
          captionEn: 'Brings deterministic CV verification and clean attribution to AI-augmented medicine.'
        },
        '4-2': {
          tag: 'PLANE 05 // 5+ YRS DAILY OPS & P2P MENTORSHIP TEAM',
          titleJa: '5年超の毎日運営（XPLOC）& P2P専門コーチングスタッフ陣',
          titleEn: '5+ Yrs Daily Live Ops (XPLOC) & P2P Mentorship Staff Team',
          img: 'assets/showcase-maslow-3d.webp',
          kpis: ['EST. 2020 / 2021', 'LAST FOUNDING U18 ORG', 'P2P STAFF TEAM'],
          bulletsJa: [
            '2021年創設Tier 2組織から発展し、全米U18最後のオリジナル創設組織XPLOCを毎日運営',
            'ビジネス・競技ゲーミング・ソフトウェア工学のP2P（対人密着）指導スタッフ陣を統括',
            'AIが事務と分析を黒子として担い、人間メンターが100%の熱量で向き合う理想の分業'
          ],
          bulletsEn: [
            'Founded Tier 2 org in 2021 -> operating XP League OC, Last Original Founding U18 Org',
            'Staffed P2P mentorship across Business, Competitive Gaming, and Software Engineering',
            'Ambient AI handles prep and telemetry so human coaches deliver 100% personal presence'
          ],
          captionJa: '画面の向こうのアルゴリズムではなく、毎日顔を合わせる人間の信頼をAIで支える。',
          captionEn: 'Real daily human mentorship supercharged by ambient AI harnesses.'
        },
        '5-1': {
          tag: 'PLANE 06 // HARDWARE ENDPOINTS, FIRMWARE & SECURITY RESEARCH',
          titleJa: 'プラットフォーム境界セキュリティ研究 & 専用ハードウェア開発',
          titleEn: 'Platform Security Boundary Research & Custom Hardware Stack',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['SONY → WINDOWS', 'C/C++ · RUST FW', 'FPGA / CUSTOM PCB'],
          bulletsJa: [
            'コンソールからOSカーネル境界（Sony達成 → 次期Windows）まで踏み込む低レイヤ検証力',
            'USB/BTバス解析・署名済みインラインFWからエッジCVエンドポイント、FPGA、独自PCB設計まで垂直実装',
            '1ビットのプロトコル不整合も見逃さない防御・ハードウェア一体設計'
          ],
          bulletsEn: [
            'Low-level platform & anti-tamper security testing research (Defeated: Sony | Next: Windows)',
            'Full-stack hardware engineering across bare-metal inline firmware, edge CV endpoints, FPGA logic & custom PCBs',
            'Bit-exact hardware-software boundary mastery turned into resilient embedded & defensive systems'
          ],
          captionJa: '最深部のバイナリと物理基板の両方を触れる稀有なフルスタック実装力。',
          captionEn: 'Rare full-stack reach from kernel/protocol boundaries straight down to custom silicon.'
        },
        '5-2': {
          tag: 'PLANE 06 // RECEPTOR DOCKING STORYLINE & HEX-CRYPTOLOGY',
          titleJa: 'GPCR受容体ロック・細胞内カスケードと多層16進暗号監査',
          titleEn: 'GPCR Receptor Docking Cascade & Multi-Layer Hex-Cryptology',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['ORTHOSTERIC LOCK', 'ALLOSTERIC SHIELD', 'HEX BIT AUDIT'],
          bulletsJa: [
            '閉環Δ9-THCが7回膜貫通ポケットを起動し細胞内シグナルを発火させる一方、開環CBDは側面調整枠へ結合',
            '「同じ材料でも1結合で役割が激変する」原理をそのまま暗号鍵派生と署名監査へ応用',
            '平均1,022万ドルのデータ侵害リスク(IBM 2025)をプロトコル境界で封じ込める'
          ],
          bulletsEn: [
            'Closed-ring THC locks the 7-helix pocket & fires G-protein cascades; open-ring CBD modulates the side pocket',
            'Mirrors how a single bit flip in hex-protocol framing separates valid auth from total breach',
            'Hardens pairing handshakes, firmware signatures, and enterprise agent egress boundaries'
          ],
          captionJa: '分子の立体選択性と暗号のビット境界を一つの美しい物語として可視化。',
          captionEn: 'Visualizes why microscopic structural fidelity governs both pharmacology and security.'
        },
        '6-2': {
          tag: 'PLANE 07 // B2B · B2C · NON-PROFIT & PARTNER ECOSYSTEM',
          titleJa: '2020年からの蓄積：3セクター運用力とグローバル協業実績',
          titleEn: 'In Production Since 2020: B2B/B2C/Non-Profit, Broadcast Studio & Partner Pedigree',
          img: 'assets/showcase-tactical-3d.webp',
          kpis: ['RED BULL · NORTON', 'RESPAWN · NPAY', 'USA GAMES · COPE'],
          bulletsJa: [
            'Red Bull Gaming, Norton Gaming, RESPAWN, USA Games 2022, Npay(Korea), COPEとの実績',
            'B2B法人契約・B2C消費者製品・Non-Profit青少年/保護者活動の全車線で実働可能',
            '6年間の仕込みを終え、初期パートナー・コミュニティと共に一気にスケールする転換点'
          ],
          bulletsEn: [
            'Worked alongside Red Bull Gaming, Norton Gaming, RESPAWN, USA Games 2022, Npay (Korea) & COPE',
            'Proven operational capacity across B2B enterprise, B2C direct-to-consumer, and Non-Profit lanes',
            '6 years of foundation-laying since 2020 now ready to compound alongside early backers'
          ],
          captionJa: '一過性の思いつきではない。2020年から積み上げた実績と信用が次の飛躍を支える。',
          captionEn: 'Six years of real partnerships, audience scale, and daily execution ready to accelerate.'
        }
      };

export const PLANE_DOCK_KEYS = [
        ['0-0', '0-2'],
        ['1-0', '1-1'],
        ['2-2', '2-0'],
        ['3-0', '3-1'],
        ['4-1', '4-0'],
        ['5-0'],
        ['6-0', '6-1'],
        ['6-1', '6-0']
      ];

// heroin.digital v58.0 - Plane Data, Quotes, Examples & Dock Keys (ES Module)

export const PLANE_MARKET_STATS = [
        {
          ja: '市場規模: 米ソフト品質不良損失 年2.41兆ドル・技術負債1.52兆ドル (CISQ)',
          en: '$2.41T/YR US POOR-SOFTWARE COST · $1.52T TECH DEBT (CISQ)'
        },
        {
          ja: '市場規模: 生成AI年2.6〜4.4兆ドル創出 (McKinsey) · 米ソフト品質不良損失 年2.41兆ドル (CISQ)',
          en: '$2.6T-$4.4T/YR AI VALUE (MCKINSEY) · $2.41T/YR US POOR-SOFTWARE COST (CISQ)'
        },
        {
          ja: '市場規模: 世界防衛支出 過去最高2.887兆ドル・10年で+41%成長 (SIPRI 2025/2026)',
          en: '$2.887T RECORD GLOBAL DEFENSE SPEND · +41% DECADE GROWTH (SIPRI 2025)'
        },
        {
          ja: '市場規模: 新薬開発平均26.7億ドル (Deloitte) · 前臨床から市販到達率 約8.5% (HHS/ASPE)',
          en: '$2.67B AVG DRUG R&D COST (DELOITTE) · 91.5% PIPELINE ATTRITION (HHS/ASPE)'
        },
        {
          ja: '社会的孤立コスト: 世界の6人に1人が孤独・年87.1万人死亡 (WHO 2025) · 生産性損失 年1兆ドル',
          en: 'SOCIAL DISCONNECTION: 1 IN 6 LONELY · 871K DEATHS/YR (WHO 2025) · $1T LOST PRODUCTIVITY'
        },
        {
          ja: '市場規模: 米国データ侵害平均コスト過去最高 1,022万ドル・未管理AIで+67万ドル増加 (IBM 2025)',
          en: '$10.22M RECORD US BREACH COST · +$670K UNGOVERNED-AI COST (IBM 2025)'
        },
        {
          ja: 'ロサンゼルス都市交通: 渋滞損失 年88時間 (INRIX) · 低エンゲージメント損失 年10兆ドル (Gallup)',
          en: 'LOS ANGELES CORRIDOR: 88 HRS/YR GRIDLOCK (INRIX) · $10T DISENGAGEMENT COST (GALLUP)'
        },
        {
          ja: '世界AI長期経済効果 年15.5〜22.9兆ドル (McKinsey) · OC・大阪・シチリア・ソウル・NY・パリを接続',
          en: '$15.5T-$22.9T AI ECONOMIC IMPACT (MCKINSEY) · OC · OSAKA · SICILY · SEOUL · NYC · PARIS'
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
            tag: '第01層 // 検証基盤とソフトウェア開発 · AIが支える日次運用',
            pillar: '隔離マルチエージェント実行 · ブラインドQA評価 · 人間統制型MCP境界',
            title: '知は力なり。現場の判断と実行を研ぎ澄ます道具をつくる。',
            lead: '2020年以来、私たちが開発するすべてのツールは、外部提供する前に毎日のライブ運営現場で検証されてきた。隔離環境でのマルチエージェント開発、10課題ブラインドQA評価、そして人間による最終承認ゲートを組み合わせ、少人数チームでも静かな回帰バグを出さずに信頼性の高いソフトウェアを継続出荷する。',
            offshoots: [
              {
                seed: '01 // マルチエージェント開発ラインと回帰検証ハーネス',
                product: 'CockpitとSCCH 26パス構文・依存関係同期で複数AIワーカーを隔離統御。検出した不具合を自動で回帰テストへ変換し、人間の承認下で安全に本番反映する。',
                gate: '米ソフト品質不良損失 年2.41兆ドル(CISQ)の課題に対する決定論的QA基盤 ｜ 構成スナップショット公開',
                snapId: 'ai-factory'
              },
              {
                seed: '02 // 推論トレース整備・自己反復改善・ブラインド評価',
                product: 'ドメイン特化の推論データ整備、10課題ブラインド監査、自己反復QAプロトコルを運用。印象論ではなく、人間の手戻り分数と承認1件あたり実コストでモデルを評価する。',
                gate: '追加インフラ費 $0・14日で評価導入 ｜ 独自データセットと盲検ゲートで品質劣化を防止',
                snapId: 'llm-pretrain-qa'
              },
              {
                seed: '03 // MCP最小権限境界と人間最終承認システム',
                product: 'Model Context Protocol (MCP) における権限スコープ制限、システムコール隔離、外部変更前の差分プレビュー（Egress Diff Preview）を実装。',
                gate: '不可逆な操作は常に人間が最終承認 ｜ 実運用で検証済みのエージェント統制基盤',
                snapId: 'mcp-regulation'
              }
            ]
          },
          en: {
            tag: 'PLANE 01 // VERIFICATION & SOFTWARE CRAFT · DAILY AI OPERATIONS',
            pillar: 'ISOLATED MULTI-AGENT HARNESSES · BLIND QA EVALS · HUMAN-GOVERNED MCP',
            title: 'Knowledge is power. We build tools that make daily operators sharper.',
            lead: 'Since 2020, every tool we build has been tested inside live daily operations before shipping externally. Our engineering stack pairs isolated multi-agent execution and blind evaluation suites with strict human sign-off gates so small teams ship reliable software without silent regressions.',
            offshoots: [
              {
                seed: 'PROJECT 01 // AI SOFTWARE FACTORY & CROSS-AGENT HARNESS',
                product: 'Runs isolated multi-agent workers through Cockpit and 26-pass SCCH repository checks, turning every caught defect into a permanent regression test before human merge.',
                gate: 'Addresses $2.41T/yr US poor-software cost (CISQ) | Full architecture snapshot inside',
                snapId: 'ai-factory'
              },
              {
                seed: 'PROJECT 02 // MODEL PRE-TRAINING, SELF-ITERATION & QA EVALS',
                product: 'Domain trajectory curation, self-iteration verification loops, and 10-task blind QA protocols measuring human rework minutes and true cost per accepted output.',
                gate: '14-day deployment on $0 extra infra | Replaces fragile prompt-only wrappers',
                snapId: 'llm-pretrain-qa'
              },
              {
                seed: 'PROJECT 03 // BASELINE MCP & HUMAN REGULATION SYSTEMS',
                product: 'Deterministic Model Context Protocol (MCP) permission rails, syscall sandboxes, and human-in-the-loop egress diff previews governing external tool actions.',
                gate: 'Human operator retains final sign-off | Production-tested permission rails',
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
            tag: '第02層 // 応用AIハーネス · 3D空間テレメトリと戦術コーチング',
            pillar: '64 MiBローカル3Dリプレイ解析 · 反事実コーチング · 並列ブランチ検証',
            title: '基盤モデルは四半期ごとに更新される。最後に残るのは検証ハーネスと現場の一次データだ。',
            lead: '単体のUIラッパーや薄い連携ツールは、次世代モデルの標準機能にすぐ吸収される。私たちが構築するのはその下層の持続的基盤、すなわち64 MiBバイナリのローカル3D解析エンジン、並列サンドボックス評価、そして6年以上の現場運営から得た一次データに基づく実務ワークフローである。',
            offshoots: [
              {
                seed: '04 // ローカル完結型 3Dリプレイ解析エンジン',
                product: '大型タイトル（Fortnite等）の3Dリプレイバイナリを端末内で高速復号。多層建築、射線、2名の交戦軌道をブラウザ上の3D空間に再現し、フレーム単位で検証する。',
                gate: '最大64 MiBをオンデバイス解析・クラウド送信ゼロ ｜ Orbit / Follow / Duel視点対応',
                snapId: 'replay-parser-3d'
              },
              {
                seed: '05 // 競技ゲーミング向けAI戦術コーチ',
                product: '3D空間リプレイと反応計測データを統合解析し、勝敗を分けた位置取りや判断タイミングの反事実分岐を算出。選手とコーチへ具体的な修正ドリルを1枚で処方する。',
                gate: '優勝68回・Top10入賞419回・獲得賞金$198.5K+の指導知見をアルゴリズム化',
                snapId: 'ai-gaming-coach'
              },
              {
                seed: '06 // 複数エージェントによる並列ブランチ検証',
                product: '隔離された複数のサブ環境で競合する実装案や30/60/90日計画を同時検証し、定量テストと採算基準を通過したブランチのみを本線へ統合する。',
                gate: '生成AI経済効果 年2.6〜4.4兆ドル(McKinsey)の中核である開発・検証リードタイムを短縮',
                snapId: 'ai-factory'
              }
            ]
          },
          en: {
            tag: 'PLANE 02 // APPLIED AI HARNESSES · 3D TELEMETRY & COACHING',
            pillar: '64 MIB LOCAL 3D REPLAY PARSING · COUNTERFACTUAL COACHING · PARALLEL BRANCH QA',
            title: 'Models commoditize every quarter. Verification harnesses and domain data endure.',
            lead: 'Standalone wrappers and thin connectors get absorbed by the next base-model release. We build the durable layer underneath: local 64 MiB binary replay parsers, parallel sandbox evaluation, and domain workflows grounded in six-plus years of firsthand operational data.',
            offshoots: [
              {
                seed: 'PROJECT 04 // UNOFFICIAL 3D REPLAY PARSERS (FORTNITE)',
                product: 'Custom binary parsers and interactive 3D wireframe viewers for major titles like Fortnite, reconstructing multi-story builds, sightlines, and combat trajectories locally.',
                gate: 'Parses 64 MiB .replay streams on-device with zero cloud egress | Orbit & Duel cams',
                snapId: 'replay-parser-3d'
              },
              {
                seed: 'PROJECT 05 // AI COMPETITIVE GAMING COACH',
                product: 'Feeds 3D spatial replay states and reaction telemetry into an AI tactical coach that maps counterfactual fight branches and prescribes one concrete habit adjustment.',
                gate: 'Built inside operations behind 68x 1st-place wins, 419 Top-10s & $198.5K+ earned',
                snapId: 'ai-gaming-coach'
              },
              {
                seed: 'PROJECT 06 // PARALLEL MULTI-AGENT BRANCH EVALUATION',
                product: 'Runs competing code implementations and 30/60/90-day operating plans inside isolated parallel sandboxes, merging strictly the branch that clears objective gates.',
                gate: 'Targets engineering rework inside McKinsey’s $2.6T-$4.4T/yr AI productivity range',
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
            tag: '第03層 // 高並行システム運用 · 大規模自動化とベアメタル隔離基盤',
            pillar: '全米U18リーグ運営自動化 · 自社ベアメタルLinux KVM · 100万人規模コミュニティ統治',
            title: '実負荷の下で破綻しない、高並行オペレーション基盤。',
            lead: '1つの現地拠点から全米規模のトーナメントや100万人超のオンラインコミュニティへ拡大すると、手作業の運用ボトルネックはすべて露呈する。決定論的なリーグ運営パイプライン、自社ベアメタルLinux KVMの高速ロールバック隔離、数理境界監査を組み合わせ、少人数チームで大規模負荷を安定運用する。',
            offshoots: [
              {
                seed: '07 // 全米U18 eスポーツリーグ運営の自動化',
                product: '全米規模のU18リーグにおけるロスター資格照合、保護者同意確認、対戦表生成、不正アカウント検知、リプレイ照合集計までを一気通貫で自動化する。',
                gate: '数週間を要した大会運営事務を自動パイプラインへ圧縮 ｜ 例外紛争のみ人間審判が対応',
                snapId: 'u18-league-automation'
              },
              {
                seed: '08 // 数理境界ソルバー監査 ＆ Linux KVM隔離検証環境',
                product: '軌道摂動（J2）から多体力学・膨張方程式までの境界条件逸脱を自動検知し、自社所有ベアメタルLinux KVMゲスト内で未検証計算を秒単位でロールバック隔離する。',
                gate: '世界防衛・宇宙R&D支出 2.887兆ドル(SIPRI)領域でも求められる決定論的隔離・検証規律',
                snapId: 'kvm-physics-solver'
              },
              {
                seed: '09 // 100万人超のコミュニティ統治 ＆ 累計10億クリック達成',
                product: 'Discord等のオンライン基盤で累計100万人以上のメンバーを管理・運用し、タレント・競技組織・企業との協業キャンペーンで累計10億回以上のクリックを創出。',
                gate: '高並行ボット統制・モデレーション自動化・大規模オーガニック送客を実運用で実証',
                snapId: 'million-community-billion-clicks'
              }
            ]
          },
          en: {
            tag: 'PLANE 03 // HIGH-CONCURRENCY SYSTEMS · AUTOMATION & ISOLATION AT SCALE',
            pillar: 'NATIONWIDE U18 LEAGUE AUTOMATION · BARE-METAL LINUX KVM · 1M+ COMMUNITY OPS',
            title: 'High-concurrency operations built to hold under real load.',
            lead: 'Scaling from one local venue to nationwide brackets and million-member communities exposes every manual bottleneck. We combine deterministic league automation, bare-metal Linux KVM isolation, and neuro-symbolic boundary checks so lean teams run large workloads cleanly.',
            offshoots: [
              {
                seed: 'PROJECT 07 // AUTOMATED NATIONWIDE U18 ESPORTS LEAGUE OPS',
                product: 'End-to-end automation for national U18 esports league operations: roster eligibility, parent consent intake, bracket dispatch, anti-smurf telemetry checks, and standings.',
                gate: 'Compresses weeks of manual league administration into deterministic automated pipelines',
                snapId: 'u18-league-automation'
              },
              {
                seed: 'PROJECT 08 // SCIENTIFIC BOUNDARY SOLVERS & KVM SANDBOX',
                product: 'Pairs neuro-symbolic equation checks (orbital J2 harmonics, NFW rotation fits, Friedmann expansion) with sub-second rollback Linux KVM bare-metal isolation.',
                gate: 'Runs on owned hypervisor hardware | Built for high-integrity compute & simulation QA',
                snapId: 'kvm-physics-solver'
              },
              {
                seed: 'PROJECT 09 // 1,000,000+ MEMBERS & 1 BILLION+ CLICKS ACCRUED',
                product: 'Managed over 1,000,000 online community members across Discord and digital platforms while generating over 1,000,000,000 clicks alongside talent, orgs, and brands.',
                gate: 'Proven high-concurrency moderation, bot automation & organic audience distribution',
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
            tag: '第04層 // 生体テレメトリと視覚QA · 毎日の現場を拡張するAI',
            pillar: '分割コホートCV監査 · HRV・神経反応計測 · 客観／主観スキーマ分離台帳',
            title: '現実の現場オペレーションを、毎日AIで拡張し実証する。',
            lead: 'センサーが計測した客観データと人間の主観メモは、データベースのスキーマレベルで厳格に分離する。単一の検証コアが72標的・622フレームのコンピュータビジョン偽陽性監査、238ms神経反応・HRVリカバリ追跡、そして長期パフォーマンス台帳を一貫して支えている。',
            offshoots: [
              {
                seed: '10 // コンピュータビジョン学習・偽陽性監査・端末推論基盤',
                product: '独自CVデータ整備からモデル学習、72標的・622フレームの分割コホート偽陽性ガード、さらにソフトおよびエッジハード端末への低遅延推論デプロイまでを一貫実装。',
                gate: '照明・バッチ差による誤判定を事前遮断 ｜ 顕微鏡アッセイやリアルタイム視覚計測へ転用可能',
                snapId: 'cv-pipeline-hardware'
              },
              {
                seed: '11 // ライブテレメトリ解析と認知コンディショニング指標',
                product: '高速試合テレメトリと睡眠・心拍変動（HRV）・238ms神経反応レイテンシを相関解析。技術低下より先に現れる疲労ドリフトを検知し、負荷と休息の配分を最適化する。',
                gate: '6年以上の競技・育成現場で継続運用 ｜ 感覚頼みの指導を再現可能な計測ループへ変換',
                snapId: 'live-analytics-cognitive'
              },
              {
                seed: '12 // 客観センサー値と主観ログを分離した計測台帳',
                product: '自己申告の体調・主観メモと、センサーおよび映像由来の客観バイオマーカーを構造的に分離保管。AI支援レビューが思い込みではなく検証可能な実測変化だけを追跡する。',
                gate: '38項目検証エンジンと85%の共通コア ｜ パフォーマンス計測から研究ラボQAまで対応',
                snapId: 'clinical-bio-medicine'
              }
            ]
          },
          en: {
            tag: 'PLANE 04 // BIOMETRIC TELEMETRY & VISION QA · DAILY AI AUGMENTATION',
            pillar: 'SPLIT-COHORT CV AUDITS · HRV & NEUROMOTOR TELEMETRY · SCHEMA-SEPARATED LEDGERS',
            title: 'Demonstrating real-world operations being augmented by AI, daily.',
            lead: 'We separate raw sensor telemetry from subjective human notes at the schema level. One verification core powers split-cohort computer-vision QA, 238ms neuromotor and HRV readiness tracking, and clean longitudinal performance ledgers.',
            offshoots: [
              {
                seed: 'PROJECT 10 // COMPUTER VISION TRAINING & ENDPOINT PIPELINES',
                product: 'End-to-end CV dataset curation, model training, split-cohort false-positive guards (72 targets / 622 frames), and low-latency deployment to software and hardware endpoints.',
                gate: 'Catches batch & lighting drift before deployment | Portable across edge & lab imaging QA',
                snapId: 'cv-pipeline-hardware'
              },
              {
                seed: 'PROJECT 11 // LIVE ANALYTICS & COGNITIVE READINESS',
                product: 'Pairs high-frequency match telemetry with HRV, sleep recovery, and 238ms neuromotor latency checks to detect fatigue drift early and sustain decision quality under load.',
                gate: 'Operated across 6+ years of daily performance training | Turns readiness into clean data',
                snapId: 'live-analytics-cognitive'
              },
              {
                seed: 'PROJECT 12 // ATTRIBUTION-SEPARATED BIOMARKER & OPS LEDGERS',
                product: 'Keeps subjective human logs structurally separated from objective sensor readouts and frame telemetry so AI-assisted reviews measure verifiable signal rather than narrative bias.',
                gate: '85% shared core with our 38-check verification engine | Built for longitudinal precision',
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
            tag: '第05層 // 人材育成と現場メンタリング · 人を支える裏方としてのAI',
            pillar: '6年超の毎日運営 (2020〜) · XP LEAGUE ORANGE COUNTY · P2P専門指導スタッフ陣',
            title: 'テクノロジーの役割は事務摩擦を消し、人が人に向き合う時間を守ることだ。',
            lead: 'XP League Orange Countyでは2020年から6年以上にわたり、現地とオンラインの指導陣が若い選手や家族と毎日直接向き合ってきた。日程調整、事前データ整理、試合計測をAIが裏方として担うことで、人間のコーチは目の前の指導と信頼構築に100%集中できる。',
            offshoots: [
              {
                seed: '13 // 2020年から毎日稼働するU18名門組織（XPLOC）の現場運営',
                product: '2020年より継続稼働。Calvin Tampubolon・Jeffrey Okabeが率いるXP League OCは全米最長のU18全国優勝組織であり、複数名のFNCS出場者・プロを輩出。PlayVS全米大学・高校Fortnite優勝も達成し、親ブランドBYTEの中核を担う。',
                gate: '全米U18最後のオリジナル創設組織 ｜ 累計$350K+のB2B・B2C・非営利運用実績',
                snapId: 'xploc-founding-org'
              },
              {
                seed: '14 // 3領域を横断する対人（P2P）コーチング＆メンター陣',
                product: 'ビジネス・競技ゲーミング・ソフトウェア工学の3領域で、人と人が直接向き合うP2P指導スタッフ陣を編成。AIハーネスが事前分析を整え、人間コーチが実践的な伴走を担う。',
                gate: '世界の6人に1人が孤立を抱える時代(WHO 2025)に、毎日の規律ある共同作業と指導環境を提供',
                snapId: 'p2p-mentorship-staff'
              },
              {
                seed: '15 // 本人主権の成長記録グラフと透明な振り返りループ',
                product: '不透明なブラックボックス採点を排し、学習者・選手本人が目標・判断・振り返りの構造化グラフを所有。本人の同意範囲でのみコーチと共有し、継続改善を積み上げる。',
                gate: '6年超の現場育成オペレーション × 26パス検証アーキテクチャを統合した実践設計',
                snapId: 'mcp-regulation'
              }
            ]
          },
          en: {
            tag: 'PLANE 05 // HUMAN DEVELOPMENT & MENTORSHIP · AI IN SUPPORT OF PEOPLE',
            pillar: '6+ YEARS DAILY LIVE OPS · XP LEAGUE ORANGE COUNTY · P2P COACHING STAFF',
            title: 'Technology should clear administrative friction so mentors can focus on people.',
            lead: 'For more than six years at XP League Orange County, our local and online staff have worked directly with young competitors and families every day. AI handles prep, scheduling, and performance telemetry in the background so human coaches deliver undivided presence.',
            offshoots: [
              {
                seed: 'PROJECT 13 // 6+ YRS DAILY OPS & LAST ORIGINAL FOUNDING U18 ORG',
                product: 'In operation since 2020: Calvin Tampubolon and Jeffrey Okabe lead XP League Orange County, the longest-standing U18 National Championship-earning org, producer of multiple FNCS competitors & pros, and PlayVS Collegiate & HS Fortnite National Champions. Anchored under BYTE.',
                gate: 'The Last Original Founding Organization in National U18 Esports | $350K+ client ops revenue',
                snapId: 'xploc-founding-org'
              },
              {
                seed: 'PROJECT 14 // P2P COACHING & MENTORSHIP STAFF TEAM',
                product: 'Live Person-to-Person (P2P) coaching and mentorship staff spanning Business, Competitive Gaming, and Software Engineering, supported by AI prep workflows so mentors focus fully on people.',
                gate: 'Counters chronic disconnection (1 in 6 lonely, WHO 2025; $1T/yr productivity cost) via real teams',
                snapId: 'p2p-mentorship-staff'
              },
              {
                seed: 'PROJECT 15 // USER-OWNED PROGRESS GRAPHS & STRUCTURED REVIEW',
                product: 'Transparent decision and skill-progression records authored and owned by the user, paired with structured review loops instead of opaque algorithmic scoring.',
                gate: 'Combines 6+ years of daily coaching operations with deterministic software governance',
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
            tag: '第06層 // 低レイヤ構造精度 · 組込ハードウェアとセキュリティ信頼境界',
            pillar: 'USB/BLE HIDバス解析 · C/C++/RUST組込FW · エッジCV・FPGA・多層独自PCB',
            title: '最下層の1ビット・1結合の精度が、最上層の信頼性を決める。',
            lead: '同一化学式 C₂₁H₃₀O₂ でもピラン環1つの開閉（Δ9-THCとCBD）で受容体結合が反転するように、ハードウェアとOSの安全性も1ビットの境界整合で決まる。私たちは自社オフラインベンチでHIDからカーネルまでの信頼境界を監査し、署名付き組込FW、エッジCV端末、FPGA論理、独自多層PCBを一貫設計する。',
            offshoots: [
              {
                seed: '16 // オフライン低レイヤ・セキュリティ境界研究（コンソールHID → Windowsカーネル）',
                product: '自社所有のオフライン実機ベンチにて、コンソール／HIDプロトコル・耐改ざんハンドシェイク・OSカーネル信頼境界を検証し、防御アーキテクチャと不正対策へ還元する。',
                gate: '米国平均1,022万ドルのデータ侵害コスト(IBM 2025)に備える防御志向の境界監査ラボ',
                snapId: 'security-research-kernel'
              },
              {
                seed: '17 // ハードウェア開発：エッジCV端末・組込FW・独自基板(PCB/FPGA)',
                product: 'USB/BT HIDバス診断・署名済みホストツールから、C/C++/Rustリアルタイム組込FW、エッジCV推論エンドポイント、FPGA論理設計、多層独自PCB回路設計・実機立ち上げまでを垂直実装。',
                gate: '技術スタック: C/C++ · Rust · Verilog/HDL · USB/BLE HID · エッジCV · 多層PCB設計＆実機検証',
                snapId: 'hardware-pcb-endpoints'
              },
              {
                seed: '18 // 16進プロトコルフレーミング監査と暗号署名ブート保護',
                product: '分子立体構造の選択性と同様に、多層16進プロトコルの境界フレーミング、ペアリング鍵派生、ファームウェア署名検証をオフラインファジングで厳密にテストする。',
                gate: 'ソフトウェア実証済みのボトルネックのみを専用ハードウェアへ昇格させる在庫ゼロ規律',
                snapId: 'security-research-kernel'
              }
            ]
          },
          en: {
            tag: 'PLANE 06 // STRUCTURAL PRECISION · EMBEDDED HARDWARE & SECURITY BOUNDARIES',
            pillar: 'USB/BLE HID DIAGNOSTICS · C/C++/RUST FIRMWARE · EDGE CV, FPGA & CUSTOM PCBS',
            title: 'Precision at the lowest layer determines reliability at the top.',
            lead: 'Just as a single pyran ring closure in C₂₁H₃₀O₂ flips receptor binding between Δ9-THC and CBD, a single bit boundary governs hardware and protocol trust. Our offline lab audits HID-to-kernel boundaries on owned benches and engineers inline firmware, edge CV endpoints, FPGA logic, and custom multi-layer PCBs.',
            offshoots: [
              {
                seed: 'PROJECT 16 // AUTHORIZED SECURITY BOUNDARY RESEARCH (CONSOLE/HID → WINDOWS KERNEL)',
                product: 'Offline lab research auditing hardware-software trust boundaries, USB/HID protocol handshakes, anti-tamper integrity, and Windows kernel/hypervisor telemetry on owned test benches.',
                gate: 'Low-level trust-boundary analysis applied to defensive hardening against $10.22M avg breaches',
                snapId: 'security-research-kernel'
              },
              {
                seed: 'PROJECT 17 // HARDWARE DEV: CV ENDPOINTS, FIRMWARE & CUSTOM PCBS',
                product: 'End-to-end hardware engineering spanning low-level USB/Bluetooth HID & bus diagnostics, bare-metal C/C++/Rust inline firmware, quantized edge CV endpoints, FPGA/HDL logic, and multi-layer custom PCB schematic capture & board bring-up.',
                gate: 'Stack: C/C++ · Rust · Verilog/HDL · USB/BLE HID · Edge CV · KiCad/Altium PCB Bring-Up',
                snapId: 'hardware-pcb-endpoints'
              },
              {
                seed: 'PROJECT 18 // MULTI-LAYER HEX PROTOCOL AUDITING & SIGNED BOOTLOADERS',
                product: 'Applies strict structural boundary verification to multi-layer hexadecimal protocol framing, device pairing key derivation, and cryptographically signed microcontroller bootloaders.',
                gate: 'Zero blind inventory: custom hardware is built strictly after live software validation',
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
            tag: '第07層 // ロサンゼルス都心と高速高架 · 資本配分と30/60/90日ゲート規律',
            pillar: 'FIGUEROA街路からI-110/I-10高架本線、DTLAへ // 30・60・90日の単体採算ゲート',
            title: '惰性の周回ループを抜け、単体採算が積み上がる本線へ出る。',
            lead: 'フィゲロア通りとウィルシャーの街路から頭上を貫くI-110・I-10高速高架まで、多くの組織が採算の見えない周回ループで時間と資本を消耗する。私たちは30・60・90日の明確な採算オフランプを敷き、B2B・D2C・非営利の3車線を単一の検証基盤で運用する。',
            offshoots: [
              {
                seed: '19 // 法人・個人・非営利を横断する3車線オペレーション',
                product: '法人向けAI監査・大会自動化(B2B)、個人向けコーチング・解析ツール・ハード(D2C)、青少年育成・保護者支援(Non-Profit)を共通の検証・データ基盤上で稼働。',
                gate: '単一市場の変動に依存しない複数セクター横断の運用実績（累計$350K+）',
                snapId: 'multi-sector-b2b-b2c-np'
              },
              {
                seed: '20 // Altitude Speed+ と定額サブスクリプション駆動オーケストレーション',
                product: '従量課金APIのコスト膨張を避け、定額サブスクリプション枠で任意のLLMやエージェントを並列統御する自社製「Altitude Speed+」により、推論コストと手戻りを抑える。',
                gate: '30/60/90日ごとに実需と単体粗利を判定し、基準未達の施策は即座に停止・転換',
                snapId: 'altitude-speed-plus'
              },
              {
                seed: '21 // 目の前の1拠点の運用規律から100万人規模の基盤へ',
                product: '現地ステーションと毎日の顧客対応で磨いた標準SOPと自動化ツールを、そのまま100万人超のコミュニティ管理と累計10億クリック超の配信導線へ接続する。',
                gate: '次の第08層「SKY」にて、オレンジカウンティ拠点から世界6都市の遠隔運用へ展開',
                snapId: 'million-community-billion-clicks'
              }
            ]
          },
          en: {
            tag: 'PLANE 07 // LOS ANGELES EXPRESSWAY · CAPITAL ALLOCATION & EXECUTION GATES',
            pillar: 'FIGUEROA & WILSHIRE -> I-110 / I-10 VIADUCT -> 6TH ST ARCHES // 30-60-90 DAY DISCIPLINE',
            title: 'Step out of the commuter loop and build where unit economics compound.',
            lead: 'From pedestrian sidewalks along Figueroa and Wilshire up onto the I-110 and I-10 elevated freeway decks framing Downtown Los Angeles, teams often burn years circling unvalidated roadmaps. We enforce 30/60/90-day unit-margin gates across B2B, D2C, and Non-Profit lanes on one shared stack.',
            offshoots: [
              {
                seed: 'PROJECT 19 // B2B, D2C & NON-PROFIT MULTI-LANE EXECUTION',
                product: 'Active operational capacity spanning B2B enterprise AI audits and league automation, D2C coaching/telemetry tools, and Non-Profit youth and parent programs.',
                gate: 'Three operating lanes sharing one verification and data stack | $350K+ ops track record',
                snapId: 'multi-sector-b2b-b2c-np'
              },
              {
                seed: 'PROJECT 20 // ALTITUDE SPEED+ & SUBSCRIPTION-NATIVE ORCHESTRATION',
                product: 'Our model-agnostic adaptation of OpenAI’s Skydive workflow, coordinating any frontier or local LLM across flat-rate subscriptions instead of metered per-token API burn.',
                gate: 'Hard 30/60/90-day unit-margin gates determine what scales and what gets cut',
                snapId: 'altitude-speed-plus'
              },
              {
                seed: 'PROJECT 21 // FROM VENUE-FLOOR SOPs TO MILLION-MEMBER INFRASTRUCTURE',
                product: 'Every workflow is proven shoulder-to-shoulder in live daily operations first, then scaled across 1,000,000+ managed community members and 1,000,000,000+ accrued clicks.',
                gate: 'Continue to Plane 08 (SKY) to inspect borderless remote broadcast ops across 6 global markets',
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
            tag: '第08層 // SKY · オレンジカウンティ拠点から世界6都市を繋ぐ遠隔大会・放送運用',
            pillar: 'ORANGE COUNTY · OSAKA · SICILY · SEOUL · NEW YORK · PARIS // 遠隔ライブ制作・大会統括',
            title: 'オレンジカウンティの現場に根を張り、6つの国際市場へ遠隔オペレーションを展開する。',
            lead: 'コスタメサ、ニューポートハーバー、アーバイン、アナハイムの現場運営を起点に、大阪、シチリア、ソウル、ニューヨーク、パリへ。物理会場コストを持たない完全遠隔のトーナメント運営統括とクラウド放送スタジオにより、少人数・高粗利で国境を越えた競技制作とパートナー連携を実行する。',
            offshoots: [
              {
                seed: '22 // 完全遠隔トーナメント運営統括＆クラウド放送スタジオ',
                product: '物理会場に依存せず、多地域ブラケット進行、時差対応チェックイン、不正検知、遠隔マルチカメラ切替、リアルタイム統計HUD配信までをクラウド上で完結させる放送・運営基盤。',
                gate: '会場固定費ゼロ・ソフトウェア水準の粗利率で多地域の競技配信とスポンサー枠を同時運用',
                snapId: 'tournament-broadcast-studio'
              },
              {
                seed: '23 // グローバルブランド協業実績と累計10億クリックの送客基盤',
                product: 'Red Bull Gaming、Norton Gaming、RESPAWN、2022 USA Games Orlando、韓国Npay、COPE等との協業実績、および全米U18最古参XP League OCと100万人超のコミュニティ運営基盤。',
                gate: '2020年から毎日積み上げた現場の信頼と配信実績が、次フェーズの事業拡大を支える',
                snapId: 'million-community-billion-clicks'
              },
              {
                seed: '24 // 透明な初期参画条件 · パートナー＆投資家ブリーフィング',
                product: '負債整理100%限定の創業枠（$2,500 / 15.25%）、ラウンド1 AI基盤枠（月$250-$500）、$10エメラルド抽選、サポーター支援、月額$4.99市民評議会まで明確な書面条件で公開。',
                gate: '下の「支援・出資 / Donate | Invest」から全17件の技術・運用スナップショットを閲覧可能',
                snapId: 'multi-sector-b2b-b2c-np'
              }
            ]
          },
          en: {
            tag: 'PLANE 08 // SKY · BORDERLESS REMOTE OPERATIONS & CLOUD BROADCAST',
            pillar: 'ORANGE COUNTY · OSAKA · SICILY · SEOUL · NEW YORK · PARIS // REMOTE LIVE PRODUCTION',
            title: 'Local operational roots in Orange County. Borderless execution across six global markets.',
            lead: 'Starting at street level across Costa Mesa, Newport Harbor, Huntington, Irvine, and Anaheim, our remote tournament administration and cloud broadcast studio connect players, observers, and brand partners across Osaka, Sicily, Seoul, New York, and Paris without physical venue overhead.',
            offshoots: [
              {
                seed: 'PROJECT 22 // BORDERLESS REMOTE TOURNAMENT ADMIN & CLOUD BROADCAST STUDIO',
                product: 'Multi-region bracket orchestration, cross-timezone check-ins, anti-cheat enforcement, and cloud multi-cam broadcast switching operating globally without physical venue bottlenecks.',
                gate: 'Remote live-production architecture delivering multi-platform broadcasts at software margins',
                snapId: 'tournament-broadcast-studio'
              },
              {
                seed: 'PROJECT 23 // ORANGE COUNTY ROOTS & GLOBAL PARTNER TRACK RECORD',
                product: 'Home to XP League Orange County (longest-standing founding U18 organization) alongside campaigns and activations with Red Bull Gaming, Norton Gaming, RESPAWN, USA Games 2022, Npay (Korea), and COPE.',
                gate: '1,000,000+ community members managed and 1,000,000,000+ clicks accrued since 2020',
                snapId: 'million-community-billion-clicks'
              },
              {
                seed: 'PROJECT 24 // TRANSPARENT PARTNER & INVESTOR ALLOCATION LANES',
                product: 'Documented entry lanes open today: $2,500 Ring-Fenced Founding Allocation (15.25%), $250-$500/mo Round 1 AI Stack, $10 Emerald Draw, Supporter Tips, and $4.99 Citizen Council.',
                gate: 'Open "Donate | Invest" below to review all 17 live architecture snapshots & partner credentials',
                snapId: 'multi-sector-b2b-b2c-np'
              }
            ]
          }
        }
      ];

export const RAIL_TITLES = ['GATE', 'TESSERACT', 'COSMOS', 'MITOSIS', 'CORTEX', 'ISOMERS', 'EXPRESSWAY', 'SKY'];

export const FOUNDING_QUOTES = [
        {
          huge: 'DAILY CRAFT',
          sub: 'VERIFIED SOFTWARE · TESTED IN LIVE OPERATIONS SINCE 2020',
          eye: 'PLANE 01 · VERIFICATION',
          ja: '外部へ出す前に、まず自分たちが毎日立つ現場で鍛え抜く。',
          en: 'Every system we ship is proven inside live daily operations before we ask anyone else to trust it.',
          tag: 'ISOLATED MULTI-AGENT QA // HUMAN SIGN-OFF'
        },
        {
          huge: 'DURABLE CORE',
          sub: 'MODELS ROTATE QUARTERLY · HARNESSES & DATA COMPOUND',
          eye: 'PLANE 02 · ARCHITECTURE',
          ja: 'モデルは90日ごとに変わる。最後に価値を持つのは検証ハーネスと一次データだ。',
          en: 'Base models rotate every quarter. Durable value lives in the verification harness and proprietary telemetry underneath.',
          tag: '64 MIB LOCAL 3D REPLAY // PARALLEL SANDBOXES'
        },
        {
          huge: 'REAL SCALE',
          sub: 'NATIONWIDE BRACKETS · BARE-METAL KVM · 1M+ MEMBERS',
          eye: 'PLANE 03 · CONCURRENCY',
          ja: '規模が100倍になるとき、手作業の曖昧さはすべて自動化と隔離設計に置き換わる。',
          en: 'At nationwide bracket and million-member scale, deterministic automation replaces manual guesswork.',
          tag: 'OWNED HYPERVISOR HARDWARE // ZERO MANUAL BOTTLENECKS'
        },
        {
          huge: 'CLEAN SIGNAL',
          sub: 'OBJECTIVE SENSOR TELEMETRY SEPARATED FROM SUBJECTIVE NOTES',
          eye: 'PLANE 04 · DAILY AI OPS',
          ja: '客観センサー値と人間の主観ログを分けることで、AIは初めて正確な現実を扱える。',
          en: 'Separating objective sensor telemetry from subjective notes turns daily operations into verifiable data.',
          tag: '72-TARGET CV GUARD // 238MS + HRV READINESS'
        },
        {
          huge: 'HUMAN FOCUS',
          sub: 'AMBIENT AI IN THE BACK · UNDIVIDED MENTORSHIP IN FRONT',
          eye: 'PLANE 05 · MENTORSHIP',
          ja: '機械が裏方の摩擦を消すからこそ、人間は目の前の相手に100%向き合える。',
          en: 'Good software clears administrative drag in the background so mentors give undivided attention to people.',
          tag: '6+ YEARS DAILY LIVE OPS // XP LEAGUE ORANGE COUNTY'
        },
        {
          huge: 'BIT-EXACT',
          sub: 'ONE MOLECULAR BOND · ONE PROTOCOL BIT · CUSTOM SILICON',
          eye: 'PLANE 06 · FUNDAMENTALS',
          ja: '1つの結合、1つのビット境界を疎かにしない設計だけが、現場のハードウェアを守る。',
          en: 'One structural bond flips receptor action; one bit boundary governs firmware and kernel trust.',
          tag: 'HID TO KERNEL LAB // SOFTWARE BEFORE HARDWARE'
        },
        {
          huge: 'CLEAR GATES',
          sub: '30 / 60 / 90-DAY UNIT ECONOMICS · ZERO SUNK-COST DRIFT',
          eye: 'PLANE 07 · CAPITAL DISCIPLINE',
          ja: '30・60・90日の採算ゲートを先に決めておくからこそ、本線では迷わず踏み込める。',
          en: 'Pre-committed 30, 60, and 90-day unit-margin gates eliminate sunk-cost drift across every operating lane.',
          tag: 'B2B · D2C · NON-PROFIT // SHARED VERIFICATION STACK'
        },
        {
          huge: 'BORDERLESS',
          sub: 'ORANGE COUNTY · OSAKA · SICILY · SEOUL · NEW YORK · PARIS',
          eye: 'PLANE 08 · GLOBAL STUDIO',
          ja: 'コスタメサの現場から世界6都市へ。会場の制約を超えた遠隔大会・放送網を動かす。',
          en: 'Anchored in Orange County and operating across six global markets through remote tournament and cloud broadcast infrastructure.',
          tag: 'BYTE ECOSYSTEM // REMOTE TOURNAMENT & BROADCAST OPS'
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
            '移動ルート、降下地点、危険領域、撤退ラインを3D等高線上にリアルタイム重畳',
            'Cockpit / SCCH の決定論的ログ検証基盤から生まれた実働プロダクト'
          ],
          bulletsEn: [
            'Parses 64 MiB .replay files locally on Mac with zero cloud data leakage',
            'Projects routes, hazard zones, and retreat vectors over 3D terrain contours',
            'Direct production output of our local-first verification architecture'
          ],
          captionJa: '机上の提案書ではなく、日々の戦術レビューを秒単位で支える稼働中の空間解析ツール。',
          captionEn: 'Runs locally on Mac, converting raw 64 MiB replay binaries into 3D route and engagement breakdowns in seconds.'
        },
        '0-2': {
          tag: 'PLANE 01 // SILICON TO SOFTWARE VERTICAL',
          titleJa: 'フルスタック・ハードウェア開発：組込FWから独自基板・FPGAまで',
          titleEn: 'Full-Stack Hardware Engineering: Firmware Down to Custom PCBs',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['C/C++ · RUST FW', 'EDGE CV + FPGA', 'CUSTOM PCB BRING-UP'],
          bulletsJa: [
            'ホスト〜デバイス層: USB/Bluetooth HID・オーディオバス解析と署名済み診断・制御ツール実装',
            '組込・エッジ層: ベアメタル／RTOSリアルタイムFW、低遅延CV推論エンドポイント、FPGA/HDL論理設計',
            '物理基板層: 多層回路図・PCBレイアウト設計、ロジックアナライザ実機検証、小ロット試作・立ち上げ'
          ],
          bulletsEn: [
            'Host-to-Device Layer: USB/Bluetooth HID & audio bus diagnostics, signed host tooling, and protocol telemetry',
            'Embedded & Edge Layer: Bare-metal/RTOS C/C++/Rust inline firmware, quantized CV endpoints, and FPGA/HDL logic',
            'Physical Board Layer: Multi-layer schematic capture, custom PCB layout, oscilloscope/logic bring-up, and small-batch prototyping'
          ],
          captionJa: 'OSバス診断・組込ファームウェアから物理基板の回路設計・実機立ち上げまで一貫対応する垂直技術基盤。',
          captionEn: 'Vertical engineering capability from host bus diagnostics and compiled firmware straight down to custom PCBs and FPGA logic.'
        },
        '1-0': {
          tag: 'PLANE 02 // PARALLEL SANDBOXES & REPO MEMORY',
          titleJa: '並列サンドボックス実行 & 26パス構文グラフ同期エンジン',
          titleEn: 'Parallel Sandbox Execution & 26-Pass Repo Graph Engine',
          img: 'assets/showcase-tesseract-3d.webp',
          kpis: ['ISOLATED BRANCHES', 'PARALLEL WORKERS', '26-PASS AST SYNC'],
          bulletsJa: [
            '複数の自律ワーカーが競合する実装案を隔離サンドボックス内で同時実装・自動テスト',
            '26パスのSCCH構文・依存グラフ同期により、セッションを跨いでもリポジトリ制約を保持',
            '回帰テストに落ちた分岐を自動破棄し、基準を満たす変更のみを人間のレビューへ提示'
          ],
          bulletsEn: [
            'Runs competing architectural branches in isolated parallel sandboxes simultaneously',
            '26-pass SCCH AST and dependency synchronization preserves repository constraints across sessions',
            'Discards failing branches in automated testing before human review or deployment'
          ],
          captionJa: '単一エージェントの文脈劣化を防ぎ、検証を通過した実装だけを積み上げる並列開発基盤。',
          captionEn: 'Tests candidate implementations in parallel so only verified diffs reach production review.'
        },
        '1-1': {
          tag: 'PLANE 02 // COUNTERFACTUAL ROUTE & GATE EVALUATION',
          titleJa: '複数ルート比較 & 30/60/90日採算ゲート検証',
          titleEn: 'Multi-Route Evaluation & 30/60/90-Day Validation Gates',
          img: 'assets/showcase-tactical-3d.webp',
          kpis: ['MULTI-PATH EVAL', 'PRE-COMMITTED GATES', 'UNIT-MARGIN FIRST'],
          bulletsJa: [
            '着手前に複数の実行ルートを比較し、今期集中する1本と保留する案を定量基準で選別',
            '各施策の30/60/90日採算ラインを事前に固定し、サンクコストによる惰性継続を排除',
            '選択肢の多さを分散ではなく優先順位の明確化へ変えるオペレーション規律'
          ],
          bulletsEn: [
            'Evaluates candidate operating routes upfront and commits resources to one primary lane at a time',
            'Pre-commits 30/60/90-day unit-margin gates so sunk cost never overrides actual numbers',
            'Converts broad technical optionality into disciplined, sequential shipping'
          ],
          captionJa: '複数の実行案を同じ採算基準で比較し、検証済みの順序でリソースを投じる意思決定プロセス。',
          captionEn: 'Sequences engineering and capital allocation behind explicit 30/60/90-day validation thresholds.'
        },
        '2-0': {
          tag: 'PLANE 03 // DISCONNECTED-LINK STATE RECONSTRUCTION',
          titleJa: '断続回線耐性・マルチユニット3D軌道再構築',
          titleEn: 'Fault-Tolerant Multi-Unit 3D Trajectory Reconstruction',
          img: 'assets/showcase-fightlab-3d.webp',
          kpis: ['CRDT STATE SYNC', 'ORBIT / DUEL CAM', 'ZERO DUPLICATION'],
          bulletsJa: [
            '通信が断続する環境でも拠点・ユニット状態の二重計上やデータ競合を防止',
            '移動・イベントログを3D空間に決定論的に再構築し、事後レビューの曖昧さを排除',
            '遠隔大会の審判検証から現場オペレーション監査まで適用可能な高信頼イベント台帳'
          ],
          bulletsEn: [
            'Prevents duplicate dispatch and state drift across intermittently connected endpoints',
            'Reconstructs multi-unit trajectories in 3D space with orbital camera telemetry',
            'Applicable across distributed live events, field logistics, and post-incident auditing'
          ],
          captionJa: '不安定なネットワーク環境下でもイベント順序と空間状態を正確に再現する同期データ基盤。',
          captionEn: 'Deterministic event ledger and 3D spatial replay built for distributed, high-latency environments.'
        },
        '2-2': {
          tag: 'PLANE 03 // KVM HYPERVISOR & BOUNDARY HARNESS',
          titleJa: 'Linux KVM 隔離環境 & 数理境界ソルバー監査',
          titleEn: 'Linux KVM Isolation Host & Solver Boundary Guard',
          img: 'assets/showcase-physics-3d.webp',
          kpis: ['SUB-SECOND ROLLBACK', 'OWNED BARE-METAL', 'BOUNDARY AUDIT'],
          bulletsJa: [
            '未検証のコード・計算ジョブを使い捨てKVMゲスト内に封じ込め、実行後に即座にロールバック',
            '多階層物理・数値シミュレーションの境界条件逸脱や発散ドリフトを自動検知',
            '自社所有ベアメタルサーバー上で稼働している隔離検証インフラ'
          ],
          bulletsEn: [
            'Contains untrusted execution inside disposable KVM guests with sub-second snapshot rollback',
            'Flags boundary-condition divergence across orbital and numerical simulation runs',
            'Operating today on owned bare-metal hypervisor hardware'
          ],
          captionJa: 'セキュリティ隔離と数値シミュレーション検証の双方を支えるベアメタル実行環境。',
          captionEn: 'Owned bare-metal KVM isolation backing both sandboxed code execution and numerical QA.'
        },
        '3-0': {
          tag: 'PLANE 04 // SPLIT-COHORT COMPUTER VISION QA',
          titleJa: '分割コホート視覚監査 & 顕微鏡・映像偽陽性ガード',
          titleEn: 'Split-Cohort Vision Audit & Imaging False-Positive Guard',
          img: 'assets/showcase-mitosis-3d.webp',
          kpis: ['72 TARGETS / 622 FRAMES', 'BATCH DRIFT AUDIT', 'IMAGING QA'],
          bulletsJa: [
            '照明条件やバッチ差によって画像AIが起こす偽陽性ドリフトを分割コホート比較で検出',
            '72標的×622フレームで検証した視覚監査ハーネスをエッジ映像・ラボ画像QAへ展開',
            '誤分類データが下流の集計や意思決定パイプラインへ混入する手前で遮断'
          ],
          bulletsEn: [
            'Detects lighting, overlay, and batch artifacts before vision models misclassify target frames',
            'Built directly on our verified 72-target, 622-frame split-cohort computer-vision audit',
            'Prevents false-positive cascades across edge telemetry and laboratory imaging pipelines'
          ],
          captionJa: '学習時と本番環境の分布ズレによる誤検出を定量的に遮断するコンピュータビジョンQAフィルター。',
          captionEn: 'Stops computer-vision false positives and batch drift from corrupting downstream telemetry.'
        },
        '3-1': {
          tag: 'PLANE 04 // HUMAN READINESS & PERFORMANCE TELEMETRY',
          titleJa: '生体リカバリ計測 & 競技パフォーマンス追跡システム',
          titleEn: 'Biometric Readiness & Competitive Performance Telemetry',
          img: 'assets/showcase-readiness-3d.webp',
          kpis: ['68× 1ST PLACE', '419 TOP-10', '$198,500+ EARNED'],
          bulletsJa: [
            '68回の優勝、419回のTop10、累計賞金$198,500+の育成・競技現場で運用された計測体系',
            '睡眠、HRV（心拍変動）、238ms基準の神経反応レイテンシ、練習負荷を時系列で相関解析',
            '本人の主観的な疲労メモとセンサー計測値をスキーマ分離し、オーバートレーニングを防止'
          ],
          bulletsEn: [
            'Conditioning and review workflow proven across 68 first-place finishes and $198,500+ earned',
            'Correlates sleep, HRV recovery curves, 238ms neuromotor latency, and match workload',
            'Keeps subjective fatigue notes structurally separated from objective sensor readouts'
          ],
          captionJa: '日々のコンディションと意思決定精度を客観データで追跡するヒューマンパフォーマンス基盤。',
          captionEn: 'Repeatable readiness and performance tracking grounded in national championship operations.'
        },
        '4-1': {
          tag: 'PLANE 05 // STRUCTURED COHORT & MENTORSHIP OPS',
          titleJa: '毎日の現場指導と構造化コホートによる帰属・育成モデル',
          titleEn: 'Structured Daily Mentorship & Real-World Cohort Operations',
          img: 'assets/showcase-maslow-3d.webp',
          kpis: ['1 IN 6 LONELY (WHO)', '6+ YRS LIVE FLOOR', 'ZERO AD EXTRACTION'],
          bulletsJa: [
            '課題の構造: 滞在時間最大化型のSNSや合成チャットは、現実の共同作業ではなく受動的な孤立で収益化する',
            '現場の実践解: 明確な役割分担、定例のチーム練習、コーチによる対面・オンライン指導を6年以上毎日継続（累計$350K+運用実績）',
            'AIはスケジュール管理と事前分析を自動化して裏方に徹し、指導者が生徒や家族と向き合う時間を最大化する'
          ],
          bulletsEn: [
            'Structural gap: Ad-driven feeds optimize for passive screen time rather than shared real-world responsibility',
            'Operational approach: Six-plus years of structured team roles, weekly competition, and live coaching backed by $350K+ in client ops',
            'AI automates prep and progress tracking behind the scenes so human mentors stay fully present with students and families'
          ],
          captionJa: '受動的な画面滞在ではなく、共通の目標と毎日の指導現場を通じて信頼と実力を育てる運営モデル。',
          captionEn: 'Pairs background AI preparation with live human coaching and accountable team cohorts.'
        },
        '4-0': {
          tag: 'PLANE 05 // USER-OWNED COGNITIVE & PROGRESS GRAPH',
          titleJa: '本人所有の4段階振り返りループ & 意思決定グラフ',
          titleEn: 'User-Owned 4-Stage Review & Decision-Tracking Graph',
          img: 'assets/showcase-cognition-3d.webp',
          kpis: ['PLAN · POSITION', 'EXECUTE · IMPROVE', 'ZERO OPAQUE SCORING'],
          bulletsJa: [
            '不透明なAI自動採点を排し、利用者本人が自分の目標・判断・振り返りログを編集・所有',
            'Plan → Position → Execute → Improve の4段階で練習と実戦の再現性を構造化',
            '本人が明示的に許可した範囲のみをコーチやメンターと共有する同意ベースの設計'
          ],
          bulletsEn: [
            'No hidden algorithmic scoring: users author, edit, and own their decision and review records',
            'Structures skill development into repeatable Plan, Position, Execute, and Improve cycles',
            'Granular consent controls let users share selected milestones with coaches or mentors'
          ],
          captionJa: 'ブラックボックス評価ではなく、本人の納得と継続的な習慣改善を支える透明な成長記録ツール。',
          captionEn: 'Transparent progress tracking that keeps ownership and agency with the learner.'
        },
        '5-0': {
          tag: 'PLANE 06 // STRUCTURAL PRECISION & HARDWARE STACK',
          titleJa: 'C₂₁H₃₀O₂ 立体選択性と16進プロトコル監査から専用基板まで',
          titleEn: 'Structural Precision: Protocol Auditing to Custom PCB Bring-Up',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['C₂₁H₃₀O₂ RING CLOSURE', 'HEX PROTOCOL AUDIT', 'CUSTOM PCB STACK'],
          bulletsJa: [
            'ピラン環1つの開閉でCBDとΔ9-THCの受容体作用が分かれる厳密さを低レイヤ通信監査へ適用',
            'ペアリング鍵派生、インストーラ署名、多層16進プロトコル境界をオフライン実機ベンチで検証',
            'ソフトウェアで実需を確認した計測・制御ノードのみを小ロット専用基板へ移行'
          ],
          bulletsEn: [
            'Parallels how one C₂₁H₃₀O₂ ring closure changes receptor binding with bit-exact 16-bit protocol audits',
            'Tests pairing key derivation, firmware signing, and multi-layer hex framing on air-gapped benches',
            'Graduates software-proven telemetry bottlenecks into traceable small-batch custom PCBs'
          ],
          captionJa: '1結合・1ビットの境界整合を徹底する設計規律が、ファームウェアと専用ハードの信頼性を支える。',
          captionEn: 'Bit-level protocol verification paired with disciplined, demand-validated custom hardware.'
        },
        '6-0': {
          tag: 'PLANE 07 // N3XUS 3D SPATIAL ARENA',
          titleJa: 'N3XUS 3D 空間リプレイ & 建築ワイヤーフレーム再構築',
          titleEn: 'N3XUS 3D Spatial Arena & Wireframe Telemetry Replay',
          img: 'assets/showcase-fightlab-3d.webp',
          kpis: ['3D WIREFRAME ARENA', '0.5× / 1× / 2× SCRUB', 'LIVE DAMAGE HUD'],
          bulletsJa: [
            '多層建築と2名の移動・射線軌道（Alphaシアン / Betaクリムゾン）をブラウザ3D空間で再現',
            'Orbit / Follow / Duel カメラ切替と可変速スクラブ再生で位置取りと判断タイミングを可視化',
            '曖昧な感想戦を排し、次戦で修正すべき具体的な1アクションを即座に特定'
          ],
          bulletsEn: [
            'Reconstructs multi-story structures and dual player trajectories in an interactive 3D wireframe arena',
            'Orbit, Follow, and Duel cameras with 0.5x/1x/2x scrubbing expose exact positioning habits',
            'Replaces subjective VOD guesswork with one concrete, measurable tactical adjustment'
          ],
          captionJa: '試合バイナリを客観的な3D空間データへ変換し、指導と復習の速度を引き上げる解析ビューア。',
          captionEn: 'Turns raw match binaries into interactive 3D spatial feedback for players and coaches.'
        },
        '6-1': {
          tag: 'PLANE 07 // MULTI-LANE CAPITAL & 30/60/90-DAY GATES',
          titleJa: '共通検証コアと30 / 60 / 90日採算ゲート運用',
          titleEn: 'Shared Verification Stack & 30/60/90-Day Capital Gates',
          img: 'assets/showcase-tactical-3d.webp',
          kpis: ['30 / 60 / 90D GATES', 'DOWNSIDE CAPPED', 'SHARED INFRA CORE'],
          bulletsJa: [
            '隔離実行・品質監査・決済の共通基盤を再利用し、新規施策ごとの初期構築コストを圧縮',
            '30/60/90日ゲートごとに拡張・有償パイロット継続・ハード派生・撤退を客観数値で判定',
            '固定費や在庫を先行させず、単体採算が確認された事業車線にのみ資本を配分'
          ],
          bulletsEn: [
            'Reuses shared sandboxing, QA, and billing rails to cut spin-up time across new product lanes',
            'Enforces 30/60/90-day unit-margin reviews governing scale, paid pilots, hardware spin-outs, or clean exits',
            'Keeps fixed overhead and inventory frozen until recurring demand clears explicit thresholds'
          ],
          captionJa: '撤退と継続の基準を事前に数値化することで、限られた初期資本を確実に積み上げる運用設計。',
          captionEn: 'Explicit off-ramp thresholds protect downside while concentrating capital in proven lanes.'
        }
      };

export const EXTRA_PLANE_EXAMPLES = {
        '0-1': {
          tag: 'PLANE 01 // MODEL PRE-TRAINING, SELF-ITERATION & BLIND QA',
          titleJa: '推論トレース整備 & 10課題ブラインドQA評価基盤',
          titleEn: 'Reasoning Trace Curation & 10-Task Blind QA Engine',
          img: 'assets/showcase-tesseract-3d.webp',
          kpis: ['TRACE CURATION', '10-TASK BLIND QA', '$0 EXTRA INFRA'],
          bulletsJa: [
            'ドメイン特化コーパスの選別・検証済み実行トレース生成から反復評価までを一貫設計',
            '人間の手戻り分数・失敗率・承認成果1件あたりの実コストを盲検テストで定量計測',
            '本番運用で発生したエッジケースを自動的に恒久回帰ベンチマークへ追加'
          ],
          bulletsEn: [
            'Curates domain-specific reasoning trajectories filtered through deterministic verifiers',
            'Measures failure rates, human rework minutes, and true cost per accepted deliverable',
            'Converts every production edge case automatically into a permanent blind regression check'
          ],
          captionJa: 'モデルの出力品質を主観ではなく手戻り時間と実コストで管理する定量評価パイプライン。',
          captionEn: 'Evaluates models on human rework minutes and verified pass rates rather than demo prompts.'
        },
        '1-2': {
          tag: 'PLANE 02 // AI COMPETITIVE GAMING COACH & FIGHT LAB',
          titleJa: 'AI競技ゲーミングコーチ & 反事実ファイトラボ解析',
          titleEn: 'AI Competitive Gaming Coach & Counterfactual Fight-Lab Engine',
          img: 'assets/showcase-fightlab-3d.webp',
          kpis: ['68× 1ST PLACE', '$198,500+ EARNED', 'COUNTERFACTUAL QA'],
          bulletsJa: [
            '3D空間リプレイから交戦前の射線角度・高低差・資材消費率・反応遅延を自動抽出',
            'どのタイミングと判断を変えれば勝率が改善したかを反事実分岐スコアとして提示',
            '全米大会優勝68回・Top10入賞419回の育成メソドロジーをソフトウェアへ体系化'
          ],
          bulletsEn: [
            'Extracts sightlines, layer control, resource burn, and reaction timing from 3D replays',
            'Scores counterfactual micro-decisions to isolate the single highest-impact habit fix',
            'Encodes coaching methodology developed across 68 first-place finishes and $198.5K+ earned'
          ],
          captionJa: '現場コーチの分析視点と3Dリプレイ計測を結合し、選手ごとの反復課題を明確化する指導基盤。',
          captionEn: 'Championship coaching methodology distilled into a frame-accurate 3D tactical review engine.'
        },
        '2-1': {
          tag: 'PLANE 03 // NATIONWIDE U18 LEAGUE AUTOMATION & 1M+ SCALE',
          titleJa: '全米U18 eスポーツリーグ自動化 & 100万人コミュニティ基盤',
          titleEn: 'Nationwide U18 League Automation & 1M+ Community Infrastructure',
          img: 'assets/showcase-physics-3d.webp',
          kpis: ['NATIONWIDE U18', '1M+ DISCORD MEMBERS', '1 BILLION+ CLICKS'],
          bulletsJa: [
            '全米規模のロスター資格照合、対戦表編成、試合テレメトリ回収、順位更新を一元自動化',
            'Discord等で累計100万人超のメンバーを管理してきたボット統制＆モデレーション網',
            'タレント・競技組織・企業協業で累計10億クリック超を創出した配信・運用基盤と直結'
          ],
          bulletsEn: [
            'Automates national U18 roster verification, bracket dispatch, match telemetry, and standings',
            'Supported by Discord governance tooling proven across more than 1,000,000 managed members',
            'Paired directly with talent and brand distribution channels totaling over 1,000,000,000 clicks'
          ],
          captionJa: '全国規模の大会進行と大規模コミュニティ管理を少人数スタッフで安定運用する自動化システム。',
          captionEn: 'High-concurrency league administration and community governance proven at nationwide scale.'
        },
        '3-2': {
          tag: 'PLANE 04 // ATTRIBUTION-SEPARATED BIOMARKER & IMAGING QA',
          titleJa: '視覚アッセイ偽陽性監査 & 客観／主観スキーマ分離台帳',
          titleEn: 'Vision Assay QA & Attribution-Separated Telemetry Ledger',
          img: 'assets/showcase-mitosis-3d.webp',
          kpis: ['SPLIT-COHORT CV QA', 'SUBJECTIVE ≠ SENSOR', 'LONGITUDINAL DB'],
          bulletsJa: [
            '分割コホートCVスキャンでバッチ・照明由来の異常検出ドリフトを事前に特定・遮断',
            '人間の主観メモとウェアラブル・映像・計測機器の客観数値をスキーマレベルで分離保管',
            '日々のコンディショニング管理からラボ画像QAまで一貫して追跡できる高信頼データ台帳'
          ],
          bulletsEn: [
            'Split-cohort computer-vision checks catch batch and lighting drift across imaging streams',
            'Structurally separates subjective human logs from objective sensor and frame measurements',
            'Provides clean longitudinal attribution across performance readiness and visual assay QA'
          ],
          captionJa: '視覚モデルの偽陽性抑止と厳格なデータ分離により、AI支援分析の再現性を担保する。',
          captionEn: 'Combines split-cohort vision QA with strict schema separation between sensors and human notes.'
        },
        '4-2': {
          tag: 'PLANE 05 // 6+ YRS DAILY OPS & P2P MENTORSHIP TEAM',
          titleJa: '6年超の毎日運営（XPLOC）& P2P専門コーチングスタッフ陣',
          titleEn: '6+ Yrs Daily Live Ops (XPLOC) & P2P Mentorship Staff Team',
          img: 'assets/showcase-maslow-3d.webp',
          kpis: ['SINCE 2020', 'LAST FOUNDING U18 ORG', 'P2P STAFF TEAM'],
          bulletsJa: [
            '2020年から継続稼働し、全米U18最後のオリジナル創設組織XP League OCを現地・オンラインで毎日運営',
            'ビジネス・競技ゲーミング・ソフトウェア工学のP2P（対人密着）指導スタッフ陣を統括',
            'AIが日程・記録・事前分析を裏方で処理し、人間メンターが対話と指導に集中する実務分業'
          ],
          bulletsEn: [
            'Operating continuously since 2020 at XP League OC, the Last Original Founding U18 Organization',
            'Staffed P2P mentorship across Business, Competitive Gaming, and Software Engineering',
            'Background AI workflows handle prep and telemetry so human coaches focus fully on students'
          ],
          captionJa: '毎日の現場運営で培った指導体制を、裏方のAIデータ基盤で支えるハイブリッド育成組織。',
          captionEn: 'Six-plus years of daily human coaching and team operations augmented by background AI tooling.'
        },
        '5-1': {
          tag: 'PLANE 06 // HARDWARE ENDPOINTS, FIRMWARE & SECURITY RESEARCH',
          titleJa: 'プラットフォーム境界セキュリティ研究 & 専用ハードウェア開発',
          titleEn: 'Platform Security Boundary Research & Custom Hardware Stack',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['HID → OS KERNEL', 'C/C++ · RUST FW', 'FPGA / CUSTOM PCB'],
          bulletsJa: [
            'オフライン実機ベンチでのコンソールHID・OSカーネル信頼境界の防御志向セキュリティ検証',
            'USB/BTバス解析・署名済みインラインFWからエッジCVエンドポイント、FPGA、独自PCB設計まで垂直実装',
            'プロトコル境界の不整合を実機レベルで特定し、堅牢な組込・防御設計へ還元'
          ],
          bulletsEn: [
            'Offline lab security boundary research across console/HID protocols and Windows kernel telemetry',
            'Full-stack hardware engineering across bare-metal inline firmware, edge CV endpoints, FPGA logic & custom PCBs',
            'Hardware-software boundary analysis translated directly into signed firmware and anti-tamper design'
          ],
          captionJa: '低レイヤ通信・カーネル境界から物理基板の立ち上げまでを一貫して扱えるハードウェア実装力。',
          captionEn: 'End-to-end engineering reach from protocol and kernel boundaries down to custom PCBs.'
        },
        '5-2': {
          tag: 'PLANE 06 // RECEPTOR DOCKING GEOMETRY & PROTOCOL AUDITING',
          titleJa: '受容体結合の立体選択性と多層16進プロトコル境界監査',
          titleEn: 'Stereospecific Structural Fidelity & Multi-Layer Hex Auditing',
          img: 'assets/showcase-isomers-3d.webp',
          kpis: ['ORTHOSTERIC KEY', 'ALLOSTERIC MODULATOR', 'HEX BIT AUDIT'],
          bulletsJa: [
            '閉環Δ9-THCと開環CBD（同一化学式 C₂₁H₃₀O₂）の立体配置差が受容体結合を180度変える構造原理を可視化',
            '「単一結合・単一ビットの差異がシステム全体の挙動を分ける」原則を暗号鍵派生と署名監査へ適用',
            '米国平均1,022万ドルのデータ侵害コスト(IBM 2025)を見据え、ファームウェアと外部通信境界を堅牢化'
          ],
          bulletsEn: [
            'Illustrates how closed-ring Δ9-THC and open-ring CBD share formula C₂₁H₃₀O₂ yet bind opposite receptor pockets',
            'Applies the same single-boundary precision to hexadecimal protocol framing, key derivation, and boot signatures',
            'Hardens device pairing, firmware updates, and agent egress gates against high-cost breach vectors'
          ],
          captionJa: '分子幾何学の立体選択性と低レイヤ暗号プロトコルのビット境界整合を対比する技術ショーケース。',
          captionEn: 'Demonstrates why microscopic boundary precision governs both molecular binding and systems security.'
        },
        '6-2': {
          tag: 'PLANE 07 // B2B · D2C · NON-PROFIT & PARTNER TRACK RECORD',
          titleJa: '2020年からの継続実績：3セクター運用力とグローバル協業基盤',
          titleEn: 'In Production Since 2020: Multi-Sector Ops, Cloud Broadcast & Partner Pedigree',
          img: 'assets/showcase-tactical-3d.webp',
          kpis: ['RED BULL · NORTON', 'RESPAWN · NPAY', 'USA GAMES · COPE'],
          bulletsJa: [
            'Red Bull Gaming, Norton Gaming, RESPAWN, USA Games 2022, Npay (Korea), COPE等との協業・イベント実績',
            'B2B法人監査・大会自動化、D2Cツール・指導、Non-Profit青少年・保護者支援の全3領域で実働',
            '6年超の現場運営と遠隔放送インフラを土台に、初期パートナーと共に次フェーズへ拡張'
          ],
          bulletsEn: [
            'Executed campaigns and activations alongside Red Bull Gaming, Norton Gaming, RESPAWN, USA Games 2022, Npay (Korea) & COPE',
            'Active operational capacity across B2B enterprise workflows, D2C products/coaching, and Non-Profit youth initiatives',
            'Six-plus years of daily execution and remote broadcast operations ready to scale with aligned backers'
          ],
          captionJa: '2020年から毎日積み上げた協業実績・コミュニティ規模・技術基盤が次の成長フェーズを支える。',
          captionEn: 'Six-plus years of verified partnerships, community scale, and daily execution backing every new release.'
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

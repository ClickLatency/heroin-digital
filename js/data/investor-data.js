// heroin.digital v58.0 - Investor Dossier, Deal Horizons, Snapshots, Payment Config & Dispatch (ES Module)

export const ABOUT_DOSSIER = {
        values: {
          leadJa: '目先の利益や体裁ではなく、長期の信頼と検証可能な成果を築くための8つの行動原則。',
          leadEn: 'Eight operating principles governing every architecture, partnership, and capital decision.',
          calloutJa: '原則は装飾ではない。商業的に不利な局面でも Integrity と Truth を優先することが、長期的な信頼の土台になる。',
          calloutEn: 'Principles are operational architecture, not decoration: choosing Integrity and Truth even when inconvenient earns durable long-term trust.',
          items: [
            { num: '01', enT: 'INTEGRITY', jaT: 'INTEGRITY // 誠実', enD: 'Doing what is right, even when inconvenient or commercially disadvantageous.', jaD: '不都合や商業的不利益があっても、正しい筋を通す。' },
            { num: '02', enT: 'LOYALTY', jaT: 'LOYALTY // 忠義', enD: 'Standing by people you have committed to and taking their development seriously.', jaD: '一度約束した仲間や人材に寄り添い、その成長に責任を持つ。' },
            { num: '03', enT: 'COMPETENCE', jaT: 'COMPETENCE // 実力主義', enD: 'Valuing expertise, accountability, and genuine results over appearances.', jaD: '見栄えや肩書きではなく、専門性・説明責任・実測できる結果を重んじる。' },
            { num: '04', enT: 'AUTONOMY', jaT: 'AUTONOMY // 自律', enD: 'Respecting people’s ability to make informed decisions for themselves.', jaD: '十分な情報に基づき、人が自ら判断・選択する自律性を尊重する。' },
            { num: '05', enT: 'GROWTH', jaT: 'GROWTH // 継続改善', enD: 'Continuously improving yourself, others, and the systems around you.', jaD: '自分自身、周囲の人間、そして運用システムを毎日改善し続ける。' },
            { num: '06', enT: 'FAIRNESS', jaT: 'FAIRNESS // 公正', enD: 'Ensuring people receive genuine value and opportunities proportional to contribution.', jaD: '貢献と状況に即した公正な価値と機会が行き渡る構造をつくる。' },
            { num: '07', enT: 'STEWARDSHIP', jaT: 'STEWARDSHIP // 受託責任', enD: 'Taking responsibility for the people, resources, and organizations entrusted to you.', jaD: '託された人材・資本・組織に対して最後まで責任を引き受ける。' },
            { num: '08', enT: 'TRUTH', jaT: 'TRUTH // 真実の追求', enD: 'Seeking an accurate understanding of reality rather than a comfortable explanation.', jaD: '心地よい説明ではなく、現実の正確な把握を優先する。' }
          ]
        },
        personality: {
          leadJa: '戦略的・分析的・育成重視・自律的。技術設計と現場オペレーションを一つの系として扱うビルダー特性。',
          leadEn: 'Strategic, analytical, protective of teams, independent, and disciplined about continuous operational improvement.',
          calloutJa: '「主張されたこと」「実装されたこと」「テストされたこと」「第三者検証されたこと」を明確に区別する証拠主義。',
          calloutEn: 'Evidence-first discipline: strictly separates what is merely proposed from what is implemented, tested, and verified in production.',
          items: [
            { num: 'TRAIT 01', enT: 'SYSTEMS THINKER', jaT: 'SYSTEMS THINKER // 構造思考', enD: 'Connects technology, business operations, human behavior, and organizational design as one unified system.', jaD: '技術・事業運営・人間行動・組織設計を分断せず、一つの連動システムとして設計する。' },
            { num: 'TRAIT 02', enT: 'STRATEGIC PLANNER', jaT: 'STRATEGIC PLANNER // 戦略設計', enD: 'Establishes contingencies, dependencies, verification gates, and clear off-ramps before committing resources.', jaD: '着手前に依存関係・検証手順・代替ルート・撤退基準を組み込む。' },
            { num: 'TRAIT 03', enT: 'PROTECTIVE MENTOR', jaT: 'PROTECTIVE MENTOR // 育成と責任', enD: 'Prioritizes long-term human development and team durability over short-term extraction.', jaD: '短期的な回収よりも、関わる人材の長期的成長とチームの持続性を優先する。' },
            { num: 'TRAIT 04', enT: 'INTELLECTUALLY INDEPENDENT', jaT: 'INDEPENDENT // 知的独立', enD: 'Tests convention, consensus, and AI outputs directly against primary evidence whenever reasoning looks thin.', jaD: '通説やAIの提案であっても、根拠が薄ければ一次データと実測で検証する。' },
            { num: 'TRAIT 05', enT: 'HIGH AGENCY', jaT: 'HIGH AGENCY // 自力実装', enD: 'When existing tools fall short in daily operations, designs and ships a working internal replacement.', jaD: '既存のツールが現場要件を満たさなければ、自ら実用的な代替システムを設計・実装する。' },
            { num: 'TRAIT 06', enT: 'PRINCIPLED BUILDER', jaT: 'PRINCIPLED BUILDER // 原則ある事業構築', enD: 'Builds commercially durable systems without compromising transparency or operating standards.', jaD: '透明性と運用基準を妥協することなく、商業的に持続する事業基盤を築く。' }
          ]
        },
        blindspots: {
          leadJa: '公正な自己評価には強みの裏返しであるリスクも含まれる。盲点を明文化し、運用ゲートで制御する。',
          leadEn: 'Every operational strength carries a predictable trade-off, documented explicitly and governed through 30/60/90-day execution gates.',
          calloutJa: '自己監査の要点：複数の有効な実装ルートが同時に見えるときほど分散リスクが高まる。だからこそ30/60/90日ゲートで今期集中する1本以外を保留する。',
          calloutEn: 'Core Safeguard: Seeing ten viable paths where others see one can dilute focus unless 30/60/90-day gates force nine of them to wait.',
          items: [
            { num: 'RISK 01', blind: true, enT: 'THOROUGHNESS', jaT: 'THOROUGHNESS // 徹底性', enD: 'Trade-off: Tendency to overengineer architecture before shipping initial commercial value (mitigated via 30/60/90-day release gates).', jaD: '裏返し: 初期出荷前に設計を作り込みすぎる傾向（30/60/90日出荷ゲートで抑制）。' },
            { num: 'RISK 02', blind: true, enT: 'PERSONAL RESPONSIBILITY', jaT: 'RESPONSIBILITY // 責任感', enD: 'Trade-off: Absorbing operational workload that should be delegated cleanly to role owners.', jaD: '裏返し: 本来役割分担すべき実務負荷まで自ら引き受けやすい。' },
            { num: 'RISK 03', blind: true, enT: 'HIGH STANDARDS', jaT: 'HIGH STANDARDS // 高基準', enD: 'Trade-off: Reluctance to hand off production ownership until automated QA harnesses are in place.', jaD: '裏返し: 自動検証ハーネスが整うまで権限移譲に慎重になる。' },
            { num: 'RISK 04', blind: true, enT: 'CONTINGENCY PLANNING', jaT: 'FORESIGHT // 先回り設計', enD: 'Trade-off: Spending extra engineering cycles guarding against low-probability edge cases.', jaD: '裏返し: 低確率のエッジケース対策に工数を割きすぎることがある。' },
            { num: 'RISK 05', blind: true, enT: 'BROAD SCOPE', jaT: 'SCOPE // 多領域展開', enD: 'Trade-off: Advancing too many worthwhile initiatives in parallel (governed by sequential cash-flow gates).', jaD: '裏返し: 複数の有望施策を並行推進したくなる傾向（直列採算ゲートで統制）。' },
            { num: 'RISK 06', blind: true, enT: 'LOYALTY', jaT: 'LOYALTY // 長期コミット', enD: 'Trade-off: Investing excess time in counterparts who do not match operational commitment.', jaD: '裏返し: コミットメントが噛み合わない相手にも時間と支援を投じすぎるリスク。' }
          ]
        },
        pedigree: {
          leadJa: '2020年から毎日稼働する垂直統合事業、遠隔大会運営・クラウド放送スタジオ、100万人超のコミュニティ管理、累計10億クリック超の実績と協業パートナー群。',
          leadEn: 'In production since 2020: 6+ years of daily operations, live tournament administration, cloud remote broadcast engineering, 1M+ members managed, and 1B+ clicks generated across managed talent and partner campaigns.',
          calloutJa: '2020年から現場運営・遠隔放送基盤・自社ソフトウェア開発を継続。この実働基盤の上でパートナー・初期投資家と共に事業を拡張する。',
          calloutEn: 'Operating continuously since 2020 with live distribution, remote broadcast infrastructure, and in-house engineering ready to scale alongside aligned partners.',
          showLogos: true,
          items: [
            { num: 'SINCE 2020', enT: '6+ YEARS DAILY OPERATIONAL BUSINESS', jaT: '6年超の毎日事業運営 (2020-2026)', enD: 'Continuous daily execution across Competitive Gaming (Esports), Professional Talent Management (Social Media + Marketing), and Structured Youth/Pro Mentorship.', jaD: '競技eスポーツ・プロタレントマネジメント（SNS＋マーケ）・育成指導の毎日運営を6年以上継続。' },
            { num: 'EST. 2021', enT: 'LAST ORIGINAL FOUNDING U18 ORG', jaT: '全米U18最後のオリジナル創設組織', enD: 'Tier 2 Esports Organization Founder (est. 2021), now operating under XP League Orange County: The Last Original Founding Organization in National U18 Esports.', jaD: '2021年にTier 2競技組織を創設し、現在は全米U18最後のオリジナル創設組織XP League Orange Countyを運営。' },
            { num: '1M+ / 1B+', enT: '1M+ MEMBERS & 1 BILLION+ CLICKS', jaT: '100万人超管理 & 累計10億クリック達成', enD: 'Managed over 1,000,000 online members across Discord and community platforms while accruing over 1,000,000,000 clicks alongside talent, organizations, and brands.', jaD: 'Discord等で累計100万人超を管理し、タレント・企業・競技組織との協業で累計10億回以上のクリックを創出。' },
            { num: '3 SECTORS', enT: 'B2B, D2C & NON-PROFIT CAPACITY', jaT: 'B2B・D2C・非営利の3領域実行力', enD: 'Verified operational delivery across B2B workflow/league automation, direct-to-consumer (D2C) coaching/tools, and Non-Profit youth and parent programs.', jaD: '法人B2B・個人向けD2C・非営利(青少年/保護者支援)の全3セクターで運用実績を保有。' },
            { num: 'P2P TEAM', enT: 'P2P COACHING & MENTORSHIP STAFF', jaT: 'P2P専門コーチング＆メンター陣', enD: 'Live person-to-person coaching staff spanning Business, Competitive Gaming, and Software Engineering, supported by internal AI preparation and telemetry workflows.', jaD: 'ビジネス・競技ゲーミング・ソフトウェア工学を担う対人指導スタッフ陣とAI支援基盤の連携。' },
            { num: 'REMOTE OPS', enT: 'REMOTE TOURNAMENT ADMIN & CLOUD BROADCAST STUDIO', jaT: '遠隔大会運営統括＆クラウド放送スタジオ', enD: 'Specializes in borderless remote tournament administration (multi-region brackets, cross-timezone check-ins, remote server dispatch, anti-cheat governance) paired with a cloud-native remote broadcast studio (multi-cam observer switching, live telemetry HUD overlays, and multi-platform stream production with zero physical venue footprint).', jaD: '物理会場に依存しない完全遠隔型の大会運営統括（多地域ブラケット管理・時差対応チェックイン・遠隔ロビー進行・不正検証）と、低遅延クラウド放送スタジオ（遠隔マルチカメラ切替・ライブ統計HUD・グローバル同時配信）を自社一貫運用。' },
            { num: 'ALTITUDE+', enT: 'ALTITUDE SPEED+ · VOICE AGENTS · AI RED-TEAMING', jaT: 'Altitude Speed+・音声AI・AIレッドチーミング', enD: 'Engineered Altitude Speed+, our model-agnostic adaptation of OpenAI\'s Skydive workflow running across any LLM or agent on flat-rate subscriptions instead of metered APIs, alongside custom-trained voice agents, offline LLM boundary stress-testing, authorized penetration testing, and cryptographic defense research.', jaD: 'OpenAIのSkydiveワークフローを任意のLLM/エージェントへ拡張し定額サブスク枠で動かす自社製「Altitude Speed+」、独自訓練した音声エージェント、オフラインLLM境界検証、侵入試験および暗号防御研究を一貫実装。' },
            { num: 'FULL-STACK', enT: 'VERTICAL AI, 3D TELEMETRY & HARDWARE STACK', jaT: '垂直統合AI・3D解析・低レイヤハード実装', enD: 'In-house engineering spanning multi-agent software verification (Cockpit/SCCH), remote tournament automation, local 64 MiB 3D replay parsers, CV-to-hardware endpoints, and kernel/HID boundary research without external agency dependency.', jaD: 'マルチエージェント検証基盤(Cockpit/SCCH)、遠隔大会自動化、64 MiBローカル3Dリプレイ解析、エッジCV端末、HID/カーネル境界研究まで自社一貫実装。' }
          ]
        },
        repos: {
          leadJa: '公開オープン開発と非公開セキュリティ／オフラインLLM研究を明確に分離した2アカウントGitHub運用、およびPlane 07 Pre-Viz Studioの起動ハブ。',
          leadEn: 'Dual-GitHub separation between public open-book engineering and password-gated security R&D, plus direct launch access to the Plane 07 Pre-Viz Studio.',
          calloutJa: '公開アカウント（ClickLatency）で透明性を担保し、侵入試験・防御研究アカウントはAES-256-GCM暗号化ゲートで保護。XPLOCポータルはClickLatency配下の非公開リポジトリとして隔離運用。',
          calloutEn: 'Public releases remain inspectable on ClickLatency (with the XPLOC Website/Portal maintained as a private repository on that account), while offensive/defensive security R&D stays isolated behind an AES-256-GCM passphrase gate.',
          showLogos: false,
          showReposHub: true,
          items: [
            { num: 'SAFE · PUBLIC', enT: 'GITHUB // CLICKLATENCY (OPEN-BOOK + PRIVATE XPLOC)', jaT: 'GITHUB // CLICKLATENCY（公開開発＋非公開XPLOC）', enD: 'Public repositories, heroin.digital, Plane 08 · SKY Pre-Viz Studio, and open tooling. The XPLOC Website/Portal is hosted on this primary account as a private repository.', jaD: '公開リポジトリ、heroin.digital、Plane 08 · SKY Pre-Viz Studio、公開ツール群を格納。XPLOCウェブサイト／ポータルも同アカウント配下の非公開リポジトリとして運用。' },
            { num: 'RESTRICTED', enT: 'GITHUB // RED-TEAM & SECURITY VAULT (PASSWORD-GATED)', jaT: 'GITHUB // 侵入試験・暗号研究アカウント（パスワード保護）', enD: 'Dedicated second GitHub account for authorized penetration testing, offline LLM boundary testing, cryptographic research, and AI counter-defense. Handle and URL are AES-256-GCM encrypted in source and unlock via passphrase below.', jaD: '侵入試験、オフラインLLM境界検証、暗号・AI防御研究専用の別GitHubアカウント。ソース内ではAES-256-GCM暗号化されており、パスフレーズ入力時のみ復号表示。' },
            { num: 'PRE-VIZ STUDIO', enT: 'PLANE 08 · SKY // 3D TILES + .GLB/.SPLAT + OMNI / PROJECT GENIE', jaT: 'PLANE 08 · SKY // 3Dタイル＋.GLB/.SPLAT＋Omni/Project Genie出力', enD: 'Launches immediately with Procedural World + Keyless 3D Satellite Earth across 6 cities, upgrades to Google Photorealistic 3D Tiles with an API key, loads drag-and-drop .glb/.gltf/.splat/.ply assets, and exports Start/End PNGs + JSON manifests.', jaD: 'プロシージャル地形＋APIキー不要の3D衛星地球を6都市で即時起動。Google Photorealistic 3D Tiles対応、.glb/.gltf/.splat/.ply読込、PNGおよびJSONマニフェスト出力を内蔵。' }
          ]
        }
      };

export const DEAL_HORIZONS = {
        '3m': {
          en: {
            tag: 'GATE 01 // 3-MONTH CAPITAL DISCIPLINE',
            title: 'Signed Builds, Blind Evals, and Verified Unit Margin',
            body: 'Ship signed software builds, run 10-task blind QA evaluations with zero extra infrastructure spend, and verify unit economics before committing budget to hardware batches or added headcount.',
            exit: 'GATE RULE: Hardware production and hiring remain frozen until revenue and rework-reduction metrics clear target thresholds.'
          },
          ja: {
            tag: 'GATE 01 // 3ヶ月 資本規律ゲート',
            title: '署名済みビルド出荷・ブラインド評価・単体採算の実証',
            body: '署名済みソフトウェア出荷と10課題ブラインド監査を追加インフラ費ゼロで稼働させ、固定費や在庫を持つ前にソフトウェア単体の粗利と手戻り削減効果を検証します。',
            exit: 'ゲート基準: 実需と手戻り削減の定量基準を通過した施策のみ次段階の予算を解放'
          }
        },
        '6m': {
          en: {
            tag: 'GATE 02 // 6-MONTH CAPITAL DISCIPLINE',
            title: 'Paid Enterprise Pilots, Recurring Ops, and Small-Batch PCBs',
            body: 'Expand Cockpit, SCCH, and KVM harnesses into paid B2B pilots, grow recurring operations beyond our $350K+ baseline, and graduate bench-proven firmware into small-batch custom PCBs.',
            exit: 'GATE RULE: Pilots self-fund expansion; any lane missing unit-margin targets is wound down cleanly.'
          },
          ja: {
            tag: 'GATE 02 // 6ヶ月 資本規律ゲート',
            title: '有償法人パイロット展開・継続運用拡大・小ロット専用基板移行',
            body: 'Cockpit・SCCH・KVM検証ハーネスを法人有償パイロットへ展開し、累計$350K+の運用基盤を拡張。実機ベンチで実証済みのボトルネックのみを小ロット専用PCB・FWへ移行します。',
            exit: 'ゲート基準: パイロット収益による自走と、採算未達ラインの即時停止・転換'
          }
        },
        '1y': {
          en: {
            tag: 'GATE 03 // 1-YEAR CAPITAL DISCIPLINE',
            title: 'Three Operating Lanes Sharing One Verification Core',
            body: 'Operate AI verification tooling, custom edge hardware (FPGA/PCB), and live tournament/coaching platforms on one shared sandboxing, regression-testing, and compliance stack.',
            exit: 'GATE RULE: Every vertical reuses the same verification core so marginal launch cost drops with each release.'
          },
          ja: {
            tag: 'GATE 03 // 1年 資本規律ゲート',
            title: '単一検証コアを共有する3事業ラインの並列運用',
            body: 'AI検証ツール群、エッジハードウェア（FPGA/PCB）、大会・育成プラットフォームを共通の隔離・回帰テスト・法務基盤上で稼働させ、新規立ち上げコストを継続的に圧縮します。',
            exit: 'ゲート基準: 共通コアの再利用により、次期プロダクトの立ち上げ単価と検証期間を段階的に削減'
          }
        }
      };

export const COSMOS_AI_FORMULAS = [
        {
          stageEn: 'ASTROPHYSICS BOUNDARY SOLVER // 01 · PLANET EARTH & LEO',
          stageJa: '天体物理ソルバー // 01 · 地球低軌道・J2重力摂動',
          eq: 'v_orb = √(GM_⊕/r) = 7.66 km/s  |  dΩ/dt = -(3/2)·J₂·(R_⊕/p)²·n·cos(i)',
          factEn: 'Harmonic boundary solver computes LEO velocity at 7.66 km/s (92.6-min period) and models Earth’s 21.4 km equatorial oblateness (J2 = 1.0826e-3) to precess sun-synchronous relays +0.9856°/day.',
          factJa: '重力場ソルバーが低軌道速度 7.66 km/s（周期92.6分）を算出し、地球の21.4km赤道扁平率（J2摂動）から太陽同期軌道の歳差回転（+0.9856度/日）を精密に追跡する。'
        },
        {
          stageEn: 'ASTROPHYSICS BOUNDARY SOLVER // 02 · SOLAR SYSTEM DYNAMICS',
          stageJa: '天体物理ソルバー // 02 · 太陽系角運動量とリアプノフ境界',
          eq: 'T² = (4π² / G(M_☉ + m))·a³   |   λ_Lyapunov = lim (1/t)·ln|δx(t)/δx(0)|',
          factEn: 'Symplectic N-body integration tracks conservation boundaries: the Sun holds 99.86% of Solar System mass, while Jupiter and Saturn carry ~86% of orbital angular momentum within a ~5-Myr Lyapunov horizon.',
          factJa: 'シンプレクティック多体積分で保存則境界を監査：太陽が全質量の99.86%を占める一方、軌道角運動量の約86%は木星と土星が保持し、内惑星の軌道安定性を支配している。'
        },
        {
          stageEn: 'ASTROPHYSICS BOUNDARY SOLVER // 03 · MILKY WAY HALO FIT',
          stageJa: '天体物理ソルバー // 03 · 銀河回転曲線とNFWハロー適合',
          eq: 'v(r) = √(G·[M_disk(r) + 4π∫ρ_NFW(r)r²dr] / r) ≈ 230 km/s (FLAT)',
          factEn: 'At 26,000 ly from Sagittarius A*, the Solar System orbits at ~230 km/s (225-Myr period). Non-Keplerian flat outer rotation curves require an NFW halo where ~84% of Milky Way mass (~1.15×10¹² M_☉) is dark matter.',
          factJa: '銀河中心から2.6万光年離れた太陽系は秒速約230kmで公転する。外縁部でも減速しない平坦な回転曲線へのNFWプロファイル適合により、銀河質量の約84%を暗黒物質ハローが占めることが導かれる。'
        },
        {
          stageEn: 'ASTROPHYSICS BOUNDARY SOLVER // 04 · FRIEDMANN EXPANSION',
          stageJa: '天体物理ソルバー // 04 · 観測可能な宇宙とフリードマン膨張',
          eq: 'H(z)² = H₀²[Ω_m(1+z)³ + Ω_r(1+z)⁴ + Ω_Λ]  |  D_obs = 2c∫₀^∞ dz/H(z) = 93B ly',
          factEn: 'Integrating Friedmann’s expansion equation across 13.8B years yields a 93-billion-light-year comoving diameter, partitioned across 4.9% baryonic matter, 26.8% dark matter, and 68.3% dark energy.',
          factJa: '138億年にわたるフリードマン膨張方程式の積分により、共動直径930億光年の観測可能領域とエネルギー組成（通常物質4.9%・暗黒物質26.8%・暗黒エネルギー68.3%）を算出する。'
        }
      ];

export const INVESTOR_PROJECT_SNAPSHOTS = [
        {
          id: 'ai-factory',
          cat: 'ai',
          code: 'SNAP 01 // AI SOFTWARE FACTORY',
          titleEn: 'AI Software Factory & Cross-Agent Orchestration + Harness Design',
          titleJa: 'AIソフトウェア工場 ＆ クロスエージェント統御・ハーネス設計',
          status: 'LIVE INTERNAL PRODUCTION · COCKPIT + SCCH 26-PASS',
          kpis: ['MULTI-AGENT DAG', '26-PASS AST SYNC', 'HUMAN SIGN-OFF GATE'],
          aboutEn: 'Single-agent coding loops lose repository context and introduce silent regressions. We separate planning, implementation, and adversarial testing across isolated parallel sandboxes with mandatory human diff sign-off before merge.',
          aboutJa: '単一エージェントの文脈劣化と手戻りを防ぐため、設計・実装・テスト検証の各ワーカーを隔離サンドボックスで並列稼働させ、人間の差分承認を経て統合する開発基盤。',
          howEn: 'Cockpit decomposes tasks and supervises isolated workers. SCCH runs a 26-pass syntax-tree, dependency, and defect-history check so every worker operates against current repository invariants.',
          howJa: 'タスク分解・監視を担うCockpitと、構文木・依存関係・過去不具合を26段階で照合するSCCHを連携。全ワーカーが最新のリポジトリ制約を共有した状態で並列実装を行う。',
          setupEn: 'SETUP & DAILY FLOW: [Spec Intake] -> [SCCH 26-Pass Repo Graph Snapshot] -> [3-6 Isolated Ephemeral Agent Branches] -> [Automated Build + Headless Browser/Unit Regression Gate] -> [Human Egress Diff Sign-Off] -> [Auto-Convert Any Defect into Permanent Test].',
          setupJa: '構成・日次フロー: [要件入力] → [SCCH 26パス構造同期] → [3〜6本の隔離並列ワーカー実行] → [自動ビルド＆実ブラウザ回帰ゲート] → [人間による差分最終承認] → [検出不具合の恒久テスト自動変換]。'
        },
        {
          id: 'ai-gaming-coach',
          cat: 'esports',
          code: 'SNAP 02 // AI COMPETITIVE COACH',
          titleEn: 'AI Competitive Gaming Coach (Tactical, Mechanical & Counterfactual)',
          titleJa: 'AI競技ゲーミングコーチ（空間戦術・メカニクス・反事実分岐指導）',
          status: 'IN PRODUCTION · BACKED BY 68× 1ST PLACE WINS',
          kpis: ['68× 1ST / 419 TOP-10', '$198.5K+ EARNINGS', 'COUNTERFACTUAL SIM'],
          aboutEn: 'Traditional esports VOD review relies on subjective memory. This engine parses frame-accurate 3D match data to pinpoint the exact timing, layer, or resource decision that swung an engagement.',
          aboutJa: '感覚頼みの動画振り返りを排し、フレーム単位の3D空間座標・資材・交戦ログから勝敗を分けた具体的な判断分岐を特定・処方するAI戦術コーチシステム。',
          howEn: 'Extracts spatial features (elevation delta, material burn, damage trades, zone timing, reaction latency) and evaluates counterfactual branches against coaching heuristics built across 68 first-place finishes.',
          howJa: '3Dリプレイから高低差・資材消費率・被弾ダメージ差・移動タイミング・反応遅延を抽出し、優勝68回の指導ヒューリスティックと反事実分岐モデルで評価する。',
          setupEn: 'SETUP & DAILY FLOW: [Local .replay Binary Drop] -> [3D Feature Extractor] -> [Engagement Window Segmentation] -> [Counterfactual Branch Scorer] -> [1-Page Drill Prescription for Player & Human Coach].',
          setupJa: '構成・日次フロー: [ローカル.replay投入] → [3D交戦特徴量抽出] → [交戦区間自動切り出し] → [反事実分岐スコア算出] → [選手・コーチ用の1枚ドリル処方箋出力]。'
        },
        {
          id: 'u18-league-automation',
          cat: 'esports',
          code: 'SNAP 03 // NATIONWIDE U18 AUTOMATION',
          titleEn: 'Automated Nationwide U18 Esports League Management & Operations',
          titleJa: '全米U18 eスポーツリーグ運営・管理フルオートメーション',
          status: 'PROVEN IN NATIONAL U18 LEAGUE OPERATIONS',
          kpis: ['NATIONWIDE ROSTERS', 'ANTI-SMURF AUDIT', 'ZERO MANUAL BOTTLENECK'],
          aboutEn: 'Multi-city U18 leagues bog down in roster verification, parent consent tracking, smurf disputes, and manual score entry. We automated the operational pipeline so human officials only adjudicate true edge disputes.',
          aboutJa: '全米規模のU18大会で発生する年齢・保護者同意確認、ロスター資格監査、日程編成、不正アカウント検知、結果集計を一気通貫で自動化するリーグ運営システム。',
          howEn: 'Integrates automated eligibility and parent-consent intake, account-history smurf checks, Discord API lobby dispatch, replay-verified score ingestion, and live standings updates.',
          howJa: '登録・保護者同意フォーム検証、アカウント履歴クロス照合によるスマーフ検知、Discord APIロビー自動案内、リプレイ照合スコア集計、リアルタイム順位更新を統合実装。',
          setupEn: 'SETUP & DAILY FLOW: [Team & Parent Consent Intake] -> [Automated Eligibility & Smurf-Anomaly Check] -> [Bracket & Lobby Code Dispatch via Discord API] -> [Replay/Telemetry Score Verification] -> [Live Standings DB + Human Referee Queue Only on Edge Disputes].',
          setupJa: '構成・日次フロー: [選手・保護者同意登録] → [資格・不正履歴自動監査] → [Discord APIロビー自動配信] → [リプレイ結果照合] → [順位DB即時更新＋例外紛争のみ人間審判へエスカレーション]。'
        },
        {
          id: 'replay-parser-3d',
          cat: 'esports',
          code: 'SNAP 04 // 3D REPLAY PARSER & VIEWER',
          titleEn: 'Unofficial 3rd-Party 3D Replay Parsers & Viewers (Fortnite & Large Titles)',
          titleJa: '大型タイトル（Fortnite等）向けサードパーティ3Dリプレイ解析・ビューア',
          status: 'ACTIVE 64 MIB LOCAL BINARY PARSER + 3D WIREFRAME ARENA',
          kpis: ['64 MIB ON-DEVICE', 'ORBIT / FOLLOW / DUEL', '0 CLOUD DATA LEAK'],
          aboutEn: 'Native game clients lock match replays inside heavy executables that cannot be queried programmatically or reviewed quickly on lightweight laptops. Our local binary parser decodes 64 MiB replays directly in the browser.',
          aboutJa: '重いゲームクライアントを起動せず、最大64 MiBの試合バイナリを数秒で構造化データへ復号し、ブラウザ上で自在に3D視点切替・可変速検証できる独自パーサー＆ビューア。',
          howEn: 'Unpacks compressed binary replay chunks, net-field exports, actor transform streams, structure placements, and combat events into normalized typed arrays rendered at 60fps in a WebGL/Three.js wireframe arena.',
          howJa: '圧縮バイナリチャンクとネットワーク状態ストリームから座標・建築ピース・射線・ダメージイベントを時系列TypedArrayへ展開し、Three.js 3D空間へ高速描画する。',
          setupEn: 'SETUP & DAILY FLOW: [Raw .replay File (up to 64 MiB)] -> [Local Binary Chunk Decoder & NetField Unpacker] -> [Normalized Spatial Event Timeline Buffers] -> [Interactive 3D Arena (0.5x/1x/2x Scrub + Orbit/Follow/Duel Cams)] -> [Feeds AI Coach & Fight Lab].',
          setupJa: '構成・日次フロー: [最大64MiB .replay読込] → [ローカルバイナリ復号・NetField展開] → [正規化3D時系列バッファ] → [3Dワイヤーフレーム空間再生(Orbit/Duelカメラ)] → [AIコーチ解析へ直結]。'
        },
        {
          id: 'cv-pipeline-hardware',
          cat: 'hardware',
          code: 'SNAP 05 // CV TRAINING TO HARDWARE',
          titleEn: 'Computer Vision Training & CV Pipelines to Software/Hardware Endpoints',
          titleJa: 'コンピュータビジョン学習・偽陽性監査からソフト／ハード端末への推論パイプライン',
          status: 'VERIFIED 72-TARGET / 622-FRAME SPLIT-COHORT PIPELINE',
          kpis: ['72 TARGETS / 622 FRAMES', 'FALSE-POSITIVE GUARD', 'SW + HW ENDPOINTS'],
          aboutEn: 'Generic vision detectors frequently overfit lighting shifts, HUD chrome, or batch artifacts. We train detectors against strict split cohorts, audit false-positive drift, and deploy quantized models to software and edge hardware.',
          aboutJa: '照明差やUI重畳による視覚モデルの偽陽性ドリフトを防ぐため、データ整備・学習・72標的／622フレームの分割コホート監査からエッジ端末推論までを一貫構築したCV基盤。',
          howEn: 'Evaluates candidate vision checkpoints across held-out cohort splits to catch distribution traps early, then compiles INT8/FP16 inference streams feeding desktop telemetry overlays and microcontroller/FPGA endpoints.',
          howJa: '厳格なバッチ分離テストで偽陽性を事前検出し、INT8/FP16量子化した軽量推論ストリームをデスクトップHUDおよびマイコン／FPGAエンドポイント双方へ低遅延配信する。',
          setupEn: 'SETUP & DAILY FLOW: [Frame Capture & Clean Labeling] -> [Split-Cohort Training + CV Guard False-Positive Audit] -> [INT8/FP16 Edge Quantization] -> [Sub-10ms Frame Inference Pipeline] -> [Software Telemetry HUD or Signed Hardware Endpoint].',
          setupJa: '構成・日次フロー: [フレーム収集・ラベル整備] → [分割コホート学習＋CV Guard偽陽性監査] → [エッジ量子化] → [10ms未満リアルタイム推論] → [ソフトHUD表示およびハード端末連携]。'
        },
        {
          id: 'llm-pretrain-qa',
          cat: 'ai',
          code: 'SNAP 06 // PRE-TRAINING & QA PROTOCOLS',
          titleEn: 'Model / LLM / Agent Pre-Training, Self-Iteration & Blind QA Protocols',
          titleJa: 'モデル／LLM／エージェント推論データ整備・自己反復改善・ブラインドQA評価',
          status: '10-TASK BLIND AUDIT HARNESS · ZERO EXTRA INFRA SPIN-UP',
          kpis: ['CORPUS CURATION', 'SELF-ITERATION LOOP', 'REWORK-MINUTE METRIC'],
          aboutEn: 'Thin prompt wrappers degrade unpredictably on edge cases. We curate verified reasoning traces, run deterministic verification loops, and grade models on blind 10-task suites tied directly to human rework minutes.',
          aboutJa: '単なるプロンプト調整にとどまらず、検証済み推論トレースの整備、決定論ベリファイアによる反復改善、および人間の手戻り分数を測る10課題ブラインドQA監査を統合した評価体系。',
          howEn: 'Filters raw domain logs through deterministic checks (compilers, schema validators, numerical solvers) and benchmarks candidate models blindly on hard failure rates and cost per accepted deliverable.',
          howJa: '生ログからコンパイラ・スキーマ検証・数理ソルバーを通過した実行トレースのみを抽出し、候補モデルを失敗率と承認1件あたり手戻りコストで盲検評価する。',
          setupEn: 'SETUP & DAILY FLOW: [Domain Corpus & Failure Logs] -> [Deterministic Verifier Filtering] -> [Pre-Train / Post-Train Trajectory Packing] -> [10-Task Blind Golden Benchmark] -> [Cost-Per-Accepted-Task & Human-Rework Scorecard].',
          setupJa: '構成・日次フロー: [領域データ・失敗ログ] → [決定論ベリファイア選別] → [学習用軌跡パッキング] → [10課題ブラインド基準監査] → [承認1件あたり実コスト＆手戻り時間スコア算出]。'
        },
        {
          id: 'mcp-regulation',
          cat: 'ai',
          code: 'SNAP 07 // BASELINE MCP & HUMAN REGULATION',
          titleEn: 'Baseline MCP & Human Regulation Systems for Autonomous Models',
          titleJa: '自律モデルのためのベースラインMCP（Model Context Protocol）＆人間統制システム',
          status: 'ACTIVE GOVERNANCE LAYER · LEAST-PRIVILEGE + EGRESS PREVIEW',
          kpis: ['BASELINE MCP RAILS', 'SYSCALL SCOPING', 'HUMAN EGRESS LOCK'],
          aboutEn: 'When agents access filesystems, browsers, and external APIs, unscoped autonomy creates operational and security exposure. We build MCP permission boundaries and human approval gates around every mutating action.',
          aboutJa: 'AIエージェントがファイル・外部API・決済系に触れる実務環境において、権限逸脱を防ぐための最小権限MCPサーバーと人間最終承認ガバナンス層。',
          howEn: 'Enforces scoped capability tokens, filesystem path isolation, dry-run diff previews prior to any outbound mutation (email, git push, billing, database write), and append-only audit receipts.',
          howJa: '全MCPツール呼び出しに最小権限トークン、パス隔離、外部副作用（送信・書込・決済）前のDry-Run差分プレビュー、改ざん防止監査ログを適用する。',
          setupEn: 'SETUP & DAILY FLOW: [Model Tool Request] -> [Baseline MCP Policy & Schema Gate] -> [Read-Only Tasks Run in Sandbox | Mutating Tasks Pause at Human Diff Card] -> [Audit Receipt + Rollback Hook].',
          setupJa: '構成・日次フロー: [モデルからのMCP要求] → [ポリシー＆スキーマ検証] → [読取系は隔離実行 ／ 外部変更系は人間承認カードで一時停止] → [監査証跡記録＋ロールバック保証]。'
        },
        {
          id: 'security-research-kernel',
          cat: 'hardware',
          code: 'SNAP 08 // PLATFORM SECURITY RESEARCH',
          titleEn: 'Authorized Offline Security Boundary Research (Console/HID → Windows Kernel)',
          titleJa: 'オフライン低レイヤ・セキュリティ境界研究（コンソールHID → Windowsカーネル）',
          status: 'AIR-GAPPED DEFENSIVE BOUNDARY & ANTI-TAMPER LAB',
          kpis: ['CONSOLE/HID AUDITED', 'KERNEL TELEMETRY', 'DEFENSIVE HARDENING'],
          aboutEn: 'Effective anti-cheat and endpoint hardening require understanding hardware and OS trust boundaries firsthand. Our offline lab audits controller protocols, firmware handshakes, and kernel boundary assumptions on owned test benches.',
          aboutJa: '実効性のある不正対策や端末保護には低レイヤの境界理解が不可欠です。所有する完全オフライン実機ベンチにて、HID通信・署名ハンドシェイク・OSカーネル保護境界を検証し防御設計へ還元します。',
          howEn: 'Performs air-gapped bus capture and hexadecimal framing analysis across USB/Bluetooth HID traffic, signed bootloader verification, DMA/memory boundaries, and Windows kernel/hypervisor telemetry integrity.',
          howJa: '隔離オフラインベンチ内でUSB/BTバス通信キャプチャ、ファームウェア署名検証、メモリ／DMA境界、Windowsカーネル・仮想化テレメトリの整合性を検証する。',
          setupEn: 'SETUP & DAILY FLOW: [Air-Gapped Hardware Bench + Disposable Linux KVM Host] -> [Protocol / Bus Logic Capture & Hex Fuzzing] -> [Trust-Boundary Fault Identification] -> [Defensive Hardening & Signed Firmware Architecture].',
          setupJa: '構成・日次フロー: [完全オフライン実機ベンチ＋使い捨てKVMホスト] → [バス通信キャプチャ＆16進境界ファジング] → [信頼境界の不整合特定] → [耐改ざん防御・署名検証設計へ還元]。'
        },
        {
          id: 'hardware-pcb-endpoints',
          cat: 'hardware',
          code: 'SNAP 09 // EMBEDDED FW, CV ENDPOINTS & CUSTOM PCBS',
          titleEn: 'Hardware Engineering: Embedded Firmware, CV Endpoints, FPGA & Custom PCBs',
          titleJa: 'ハードウェア開発：組込FW・エッジCVエンドポイント・FPGA・独自基板(PCB)',
          status: 'FULL-STACK CAPABILITY · HOST BUS TO CUSTOM BOARDS',
          kpis: ['C/C++ · RUST FW', 'EDGE CV · FPGA/HDL', 'MULTI-LAYER PCB'],
          aboutEn: 'End-to-end embedded engineering bridging host bus diagnostics, bare-metal microcontroller firmware, quantized computer-vision edge endpoints, programmable FPGA logic, and custom multi-layer PCB bring-up.',
          aboutJa: 'ホストOSのバス診断・ドライバから、ベアメタル／RTOSマイコンFW、低遅延エッジCV推論、FPGA論理設計、多層独自PCBの回路設計・実機検証までを一貫して担うハードウェア開発基盤。',
          howEn: 'Covers USB/Bluetooth HID and audio bus analysis, signed macOS/Linux host utilities, compiled C/C++/Rust inline firmware, quantized edge CV pipelines, Verilog/HDL cores, and schematic-to-gerber layout verified on bench oscilloscopes and logic analyzers.',
          howJa: 'USB/BLE HID・音声バス解析、署名済みホストツール、C/C++/Rustリアルタイム組込FW、量子化エッジCV推論、Verilog/HDL実装、回路図・ガーバー作成からオシロ／ロジックアナライザ実機立ち上げまで対応。',
          setupEn: 'SCOPE & TECH STACK: [Host USB/BLE HID & Bus Diagnostics] -> [C/C++/Rust Bare-Metal & RTOS Inline Firmware] -> [Edge CV Endpoints & FPGA/HDL Logic] -> [Multi-Layer Schematic & Custom PCB Layout] -> [Oscilloscope, Logic Analyzer & Bench Bring-Up].',
          setupJa: '技術スコープ・開発フロー: [USB/BLE HID・バス診断] → [C/C++/Rustベアメタル／RTOS組込FW] → [エッジCV端末＆FPGA/HDL論理設計] → [多層回路図＆独自PCBレイアウト] → [オシロ・ロジックアナライザ実機検証]。'
        },
        {
          id: 'live-analytics-cognitive',
          cat: 'esports',
          code: 'SNAP 10 // LIVE ANALYTICS & COGNITION',
          titleEn: 'Live Data & Analytics Processing: Match Telemetry & Cognitive Readiness',
          titleJa: 'ライブデータ解析：試合高速テレメトリ ＆ 認知コンディショニング指標',
          status: 'OPERATED IN DAILY TRAINING · 238MS BENCHMARK',
          kpis: ['LIVE MATCH STREAM', 'HRV + SLEEP + 238MS', 'READINESS LEDGER'],
          aboutEn: 'Under tournament pressure, decision quality degrades from autonomic fatigue before mechanical execution visibly slips. We correlate live match telemetry with readiness biometrics so coaches catch overload early.',
          aboutJa: '高負荷の競技環境では、操作技術より先に疲労による判断精度の低下が現れます。リアルタイム試合データと生体コンディショニング指標を統合解析し、負荷配分と休息を最適化します。',
          howEn: 'Joins sub-second neuromotor reaction baselines (238ms benchmark), sleep and HRV recovery trends, and late-match decision error rates inside an attribution-separated relational database.',
          howJa: '神経反応計測（基準238ms）、睡眠・心拍変動（HRV）推移、試合後半の判断エラー率を客観・主観分離データベース上で相関解析し、再現可能なコンディショニング指標を算出する。',
          setupEn: 'SETUP & DAILY FLOW: [Pre-Session 238ms Motor & HRV Check] -> [Live Match Telemetry Ingestion] -> [Fatigue & Decision-Drift Detection] -> [Targeted Workload & Recovery Adjustment].',
          setupJa: '構成・日次フロー: [セッション前の反応速度・HRV計測] → [ライブ試合テレメトリ収集] → [疲労・判断ドリフト検知] → [個別練習負荷＆リカバリ調整]。'
        },
        {
          id: 'xploc-founding-org',
          cat: 'ops',
          code: 'SNAP 11 // 6+ YRS OPS & XPLOC PEDIGREE',
          titleEn: '6+ Yrs Daily Operational Business & Last Original Founding National U18 Org',
          titleJa: '6年超の毎日事業運営 ＆ 全米U18 eスポーツ「最後のオリジナル創設組織」XPLOC',
          status: 'SINCE 2020 · PLAYVS NATL CHAMPIONS · FNCS PROS · BYTE ANCHOR',
          kpis: ['SINCE 2020 · PLAYVS CHAMPS', 'MULTIPLE FNCS PROS', 'XP LEAGUE -> UNLEASHED'],
          aboutEn: 'In continuous operation since 2020, XP League Orange County (led by Calvin Tampubolon and Jeffrey Okabe) is the longest-standing U18 National Championship-earning organization to date and the only esports organization to produce multiple FNCS competitors and professionals. Titles include Collegiate Fortnite Champions (PlayVS National Winner) and High School Fortnite Champions (PlayVS National HS Winners). Separately, franchise and brand growth strategy work for XP League contributed prior to its sale to Unleashed Brands.',
          aboutJa: '2020年より継続稼働。Calvin Tampubolon・Jeffrey Okabeが率いるXP League Orange Countyは全米最長のU18全国優勝組織であり、複数名のFNCS出場者・プロ選手を輩出した唯一のeスポーツ組織。PlayVS全米大学Fortnite優勝および全米高校Fortnite優勝を達成。またXP League本体のフランチャイズ・ブランド成長戦略にもUnleashed Brandsへの売却前に貢献。',
          howEn: 'Runs a hybrid Orange County venue and online national coaching staff governed by standardized SOPs, parent communication SLAs, talent marketing workflows, and weekly official competition.',
          howJa: 'Orange County実拠点とオンライン指導陣のハイブリッド体制を、標準SOP、保護者レポーティング、タレントマーケ導線、毎週の公式戦運営によって継続稼働させている。',
          setupEn: 'SETUP & DAILY FLOW: [Daily On-Site & Online Floor Leadership] -> [Structured Youth & Competitive Curriculum] -> [Attribution-Separated Progress DB] -> [$350K+ Cumulative Client/Management Ops Revenue & Live Proving Ground].',
          setupJa: '構成・日次フロー: [毎日の現地＋オンライン運営統括] → [体系化された育成・競技カリキュラム] → [成長記録DBによる可視化] → [累計$350K+運用実績＋自社開発ツールの実戦検証基盤]。'
        },
        {
          id: 'million-community-billion-clicks',
          cat: 'ops',
          code: 'SNAP 12 // 1M+ MEMBERS, 1B+ CLICKS & MULTI-SECTOR',
          titleEn: '1M+ Members Managed, 1B+ Clicks, P2P Staff & Multi-Sector Partner Track Record',
          titleJa: '100万人管理・累計10億クリック・P2P指導陣・3セクター＆グローバル協業実績',
          status: 'RED BULL · NORTON · RESPAWN · CASUAL CANNABIS · WEED FOR WARRIORS · COPE',
          kpis: ['1,000,000+ MEMBERS', '1,000,000,000+ CLICKS', 'B2B · D2C · NON-PROFIT'],
          aboutEn: 'Managed over 1,000,000 online members across Discord and digital platforms, generated over 1,000,000,000 clicks alongside talent and partner brands, and operated live P2P coaching across B2B, D2C, and Non-Profit lanes since 2020.',
          aboutJa: 'Discord等で累計100万人超を管理し10億クリック以上を創出した配信・コミュニティ運用力と、ビジネス・競技・ソフト工学のP2P指導チーム、B2B・D2C・非営利を横断する事業遂行実績。',
          howEn: 'Delivered campaigns, tournament broadcasts, retail brand placement, fintech/gaming activations, and community advocacy alongside Red Bull Gaming, Norton Gaming, RESPAWN, USA Games Orlando 2022, Npay (Korea), COPE, Casual Cannabis Company (placed into Catalyst Dispensaries), Weed for Warriors (special events & campaigns), and XP League (brand & franchise growth prior to Unleashed Brands acquisition).',
          howJa: 'Red Bull Gaming、Norton Gaming、RESPAWN、USA Games Orlando 2022、韓国Npay、COPE、Casual Cannabis Company（Catalyst Dispensaries導入実績）、Weed for Warriors（特別イベント・キャンペーン）、XP League（Unleashed Brands売却前のブランド・FC成長戦略）等と協業・遂行。',
          setupEn: 'SETUP & DAILY FLOW: [1B+ Click Media & Talent Distribution] -> [1M+ Member Discord/Community Governance] -> [P2P Mentorship Staff (Business / Esports / SWE)] -> [Executed Across B2B Contracts, D2C Tools & Non-Profit Programs].',
          setupJa: '構成・日次フロー: [10億クリック規模のメディア・タレント導線] → [100万人規模のコミュニティ統治基盤] → [ビジネス・競技・SWEのP2P指導スタッフ陣] → [B2B法人・D2C直販・非営利プログラムの3車線運用]。'
        },
        {
          id: 'byte-ecosystem-flywheel',
          cat: 'ops',
          code: 'SNAP 13 // BYTE UMBRELLA ECOSYSTEM (8-BIT B/8 BRAND)',
          titleEn: 'BYTE Parent Ecosystem: Expanding Beyond Franchise Limits into an Integrated Flywheel',
          titleJa: '親ブランド「BYTE」エコシステム: フランチャイズ制約を超える統合循環モデル',
          status: 'BYTE ESPORTS · BYTE GAMING · BYTE ACADEMY · BYTE EDUCATION',
          kpis: ['8-BIT B/8 BRAND', '7 CONNECTED PILLARS', 'COACH RETENTION FLYWHEEL'],
          aboutEn: 'XP League OC remains our core operating anchor. BYTE is the parent umbrella brand structured to expand beyond single-franchise territory constraints, uniting engineering, competition, coaching, events, and STEM education under the 8-bit B/8 mark.',
          aboutJa: 'XP League OCを中核の収益・運営アンカーとして維持しつつ、単一フランチャイズの枠を超えて展開する親ブランドとしてBYTEを構築。8ビットのB/8ロゴの下で技術・競技・指導・教育を統合する。',
          howEn: 'Connects 7 operational pillars: (1) XP League OC, (2) N3XUS by BYTE AI analytics/coaching platform, (3) 3rd-party coaching services (Metafy and partner platforms), (4) BYTE Competitive Circuit (FACEIT/ESEA-style scrims, league & LAN pathway for Youth/HS/Collegiate), (5) BYTE Pro Division (planned later phase), (6) BYTE Camps & Events (NewEgg Gamer Zone activations, FNCS bootcamps, Summer Showdown / Pro Experience camps), and (7) BYTE Certifications / Education (STEM, IT security/networking, hardware).',
          howJa: '7つの柱が連動する事業構造: (1) XP League OC、(2) N3XUS by BYTE、(3) 外部コーチング展開（Metafy等）、(4) BYTE Competitive Circuit（Youth/HS/大学向けスクリム・リーグ・LAN導線）、(5) BYTE Pro Division（将来フェーズ）、(6) BYTE Camps & Events（NewEgg Gamer Zone、FNCSブートキャンプ、サマーキャンプ等）、(7) BYTE Certifications / Education（STEM・ITセキュリティ・ネットワーク・ハードウェア教育）。',
          setupEn: 'STRATEGIC FLYWHEEL: [Expanded Offerings Beyond Single Franchise] -> [Consistent Hours & Career Progression for Coaches/Staff] -> [Higher Staff Retention & Student Outcomes] -> [Compounding Ecosystem Revenue].',
          setupJa: '成長ループ: [単一FC枠を超えた多角サービス提供] → [コーチ・スタッフの稼働時間とキャリア機会を拡大] → [人材定着率と指導実績の向上] → [持続的なエコシステム収益成長]。'
        },
        {
          id: 'n3xus-by-byte-gameplan',
          cat: 'ai',
          code: 'SNAP 14 // N3XUS BY BYTE · AI ESPORTS PLATFORM',
          titleEn: 'N3XUS by BYTE: AI-Driven Fortnite Analytics & Coaching Platform (Strategic Overview)',
          titleJa: 'N3XUS by BYTE: AI駆動Fortnite分析・コーチング基盤（戦略概要）',
          status: 'CODENAME: N3XUS · PROPRIETARY INTERNALS KEPT PRIVATE',
          kpis: ['PUBLIC-SAFE OVERVIEW', 'NO FRANCHISE LOCK-IN', 'ECOSYSTEM INTEGRATION'],
          aboutEn: 'N3XUS (BYTE\'s AI analytics and coaching platform) comes directly out of six-plus years running organized competitive programs. It addresses workflow, telemetry, and progression gaps that existing league tools leave unresolved while keeping proprietary scoring internals private.',
          aboutJa: 'N3XUS（BYTE傘下AIプラットフォーム）は、6年超の組織eスポーツ運営から見えた現場の課題を解くために設計された分析・指導基盤。既存のリーグ管理ツールがカバーできない選手・コーチ・組織の成長導線を統合する（独自アルゴリズム詳細は非公開）。',
          howEn: 'Connects directly with BYTE Academy, BYTE Camps & Events, 3rd-party coaching channels, and the BYTE Competitive Circuit so coaches gain structured prep tooling, accredited STEM/IT pathways, and measurable student retention.',
          howJa: 'BYTE Academy、キャンプ＆イベント、外部コーチング導線、BYTE Competitive Circuitと直結し、コーチ陣の事前分析効率化・専門認定（STEM/IT/ハードウェア）・生徒の継続成長を支える。',
          setupEn: 'SAFE PUBLIC POSITIONING: [6+ Years Operational Insight] -> [N3XUS by BYTE Telemetry Layer] -> [Independent Circuit & Accredited Coaching] -> [Integrated BYTE Flywheel].',
          setupJa: '公開範囲の原則: [6年超の現場課題知見] → [N3XUS by BYTE計測基盤] → [自立サーキット＆認定コーチ網] → [独自コアを保護したままエコシステムを拡大]。'
        },
        {
          id: 'tournament-broadcast-studio',
          cat: 'esports',
          code: 'SNAP 15 // REMOTE TOURNAMENT ADMIN & CLOUD BROADCAST STUDIO',
          titleEn: 'Borderless Remote Tournament Administration & Cloud Broadcast Studio',
          titleJa: '完全遠隔・多地域大会運営統括 ＆ クラウド放送スタジオ',
          status: 'CORE SPECIALTY: REMOTE-FIRST GLOBAL OPS · ZERO VENUE OVERHEAD',
          kpis: ['MULTI-REGION REMOTE OPS', 'CLOUD MULTI-CAM SWITCHING', 'SOFTWARE-MARGIN PRODUCTION'],
          aboutEn: 'Remote tournament administration is a core operational specialty, built to run distributed, multi-region competitive circuits without physical venue overhead. Automated seeding, cross-timezone check-ins, remote lobby dispatch, and anti-cheat governance operate directly alongside our cloud broadcast studio.',
          aboutJa: '物理会場コストを持たない完全遠隔型の大会運営統括とクラウド放送制作が中核専門領域です。多地域・時差対応のブラケット管理、自動チェックイン、遠隔ロビー進行、不正・裁定ガバナンスをクラウド配信スタジオと直結させ、高い粗利率で競技興行を運用します。',
          howEn: 'Distributed cloud production pipeline: remote admins and automated Discord/telemetry bots coordinate players and observers across regions, feeding low-latency observer streams and live match stats into cloud switchers, custom WebGL/HTML HUD overlays, and simultaneous Twitch, YouTube, and TikTok broadcasts.',
          howJa: '分散クラウド制作パイプラインにより、遠隔運営チームと自動化ボットが多地域の選手・オブザーバーを統括。低遅延オブザーバー映像とリアルタイム試合統計をクラウドスイッチャーとWebGL HUDへ統合し、スポンサー枠付きのマルチプラットフォーム同時配信を実行します。',
          setupEn: 'REMOTE SCALE ARCHITECTURE: [Multi-Region Players & Observers] -> [Remote Tournament Admin & Anti-Cheat Core] -> [Cloud Broadcast Switcher + Live Telemetry HUD] -> [Multi-Platform Distribution & Sponsor Inventory].',
          setupJa: '遠隔スケール構造: [多地域プレイヤー＆遠隔オブザーバー] → [遠隔大会運営＆不正対策コア] → [クラウド放送スイッチャー＆ライブ統計HUD] → [グローバル同時配信＆スポンサー枠運用]。'
        },
        {
          id: 'altitude-speed-plus',
          cat: 'ai',
          code: 'SNAP 16 // ALTITUDE SPEED+ (MODEL-AGNOSTIC SKYDIVE ENGINE)',
          titleEn: 'Altitude Speed+: Model-Agnostic Skydive Workflow on Flat-Rate Subscriptions',
          titleJa: 'Altitude Speed+: 任意のLLMで動作する定額サブスク駆動型オーケストレーション',
          status: 'BUILT IN-HOUSE · ANY LLM / ANY AGENT · PREDICTABLE COMPUTE COST',
          kpis: ['MODEL-AGNOSTIC ROUTER', 'FLAT-RATE SUBSCRIPTIONS', 'PARALLEL AGENT HANDOFF'],
          aboutEn: 'Inspired by OpenAI\'s Skydive workflow, we built Altitude Speed+ as an in-house, model-agnostic orchestration layer that coordinates any frontier or local LLM across standard flat-rate seats rather than uncapped per-token API billing.',
          aboutJa: 'OpenAIのSkydiveワークフローに着想を得て、特定ベンダーに縛られず任意のLLMや自律エージェントを既存の定額サブスクリプション枠で並列統御する自社製「Altitude Speed+」を構築しました。',
          howEn: 'Decouples multi-agent task routing, structured context handoffs, and verification passes from single-vendor API lock-in so engineering workflows maintain high throughput on predictable monthly seat budgets.',
          howJa: 'マルチエージェントのタスク配分・文脈引き継ぎ・検証パスを単一APIベンダーへの依存から切り離し、予測可能な定額コストでフロンティアモデルとローカルモデルを併用可能にします。',
          setupEn: 'EXECUTION ADVANTAGE: [Any Frontier or Local LLM] -> [Altitude Speed+ Subscription Router] -> [Parallel Multi-Agent Verification] -> [Predictable Flat-Rate Compute Spend].',
          setupJa: '実行優位性: [任意のフロンティア／ローカルLLM] → [Altitude Speed+ サブスク実行ルーター] → [並列エージェント検証] → [従量APIコスト膨張を回避]。'
        },
        {
          id: 'voice-agents-red-team',
          cat: 'security',
          code: 'SNAP 17 // VOICE AGENTS · LOCAL LLM STRESS-TESTING · AI COUNTER-DEFENSE',
          titleEn: 'Custom Voice Agents, Offline LLM Boundary Testing & Cryptographic AI Defense',
          titleJa: '独自訓練音声エージェント・オフラインLLM境界検証・暗号／AI防御設計',
          status: 'ACTIVE R&D · OFFENSIVE & DEFENSIVE AI SECURITY · CUSTOM VOICE',
          kpis: ['IN-HOUSE VOICE AGENTS', 'OFFLINE LLM STRESS-TESTING', 'PEN-TESTING & CRYPTO QA'],
          aboutEn: 'Reliable AI deployment requires knowing exactly where models and protocols fail under adversarial pressure. We train custom low-latency voice agents in-house, systematically stress-test offline local LLMs to map failure modes, and conduct authorized penetration testing and cryptographic defense modeling.',
          aboutJa: '信頼性の高いAI運用には、敵対的負荷の下でシステムがどこで破綻するかの実測が不可欠です。独自訓練した音声エージェント開発に加え、オフラインローカルLLMの境界ストレステスト、認可環境での侵入試験・暗号防御設計を実施しています。',
          howEn: 'Pairs adversarial boundary probing (prompt/context injection, cryptographic framing checks, endpoint hardening) directly with operational voice and automation deployments so systems are stress-tested before reaching clients.',
          howJa: 'モデル境界テスト・暗号フレーミング監査・エンドポイント堅牢化の実証知見を、そのまま実運用向けの音声エージェントおよびAIガバナンス設計へ反映しています。',
          setupEn: 'SECURITY & VOICE STACK: [Custom-Trained Voice Agents] + [Offline LLM Boundary Audits] + [Authorized Pen Testing & Crypto Hardening] -> [Production-Hardened AI Deployments].',
          setupJa: 'セキュリティ＆音声基盤: [独自訓練音声エージェント] ＋ [オフラインLLM境界監査] ＋ [侵入試験・暗号堅牢化] → [実運用向け高信頼AIデプロイ]。'
        }
      ];

export const SNAPSHOT_ALIASES = {
        'kvm-physics-solver': 'ai-factory',
        'clinical-bio-medicine': 'cv-pipeline-hardware',
        'p2p-mentorship-staff': 'xploc-founding-org',
        'multi-sector-b2b-b2c-np': 'million-community-billion-clicks',
        'remote-tournament-broadcast-studio': 'tournament-broadcast-studio'
      };

export const PAYMENT_CONFIG = {
        emeraldStripeUrl: 'https://buy.stripe.com/YOUR_10_DOLLAR_EMERALD_LINK',
        emeraldKofiUrl: 'https://ko-fi.com/YOUR_HANDLE',
        cashAppUrl: 'https://cash.app/$YOUR_CASHTAG',
        venmoUrl: 'https://venmo.com/u/YOUR_VENMO',
        goFundMeUrl: 'https://www.gofundme.com/f/YOUR_CAMPAIGN',
        kofiTipUrl: 'https://ko-fi.com/YOUR_HANDLE',
        paypalUrl: 'https://paypal.me/YOUR_HANDLE',
        memberStripeSubUrl: 'https://buy.stripe.com/YOUR_499_MEMBER_SUB_LINK'
      };

export const ALLOWED_PAY_HOSTS = new Set([
        'buy.stripe.com', 'checkout.stripe.com', 'ko-fi.com', 'gumroad.com',
        'cash.app', 'venmo.com', 'www.gofundme.com', 'gofundme.com', 'paypal.me', 'www.paypal.com'
      ]);

export const DISPATCH_POSTS = [
        {
          id: 'post-harnesses',
          metaEn: 'DISPATCH 01 · AI SYSTEMS & VERIFICATION',
          metaJa: '論考 01 · AI検証アーキテクチャ',
          date: '2026-12-24 · 4 MIN READ',
          titleEn: 'Why Thin AI Wrappers Expire on the Next Model Update (And Why We Build Verification Harnesses)',
          titleJa: 'なぜ薄いAIラッパーは次のモデル更新で陳腐化するのか（私たちが検証ハーネスを築く理由）',
          paragraphsEn: [
            'A plain observation in 2026: wrapping a thin interface around a frontier model prompt is not a durable company. It is a temporary feature waiting to be absorbed by the next base-model release.',
            'Poor software quality already costs US organizations $2.41 trillion per year (CISQ). Generative AI increases code throughput, which compounds regression drift unless you own the verification layer underneath. That is why our engineering centers on Cockpit, SCCH 26-pass repository reconciliation, KVM sub-second snapshot isolation, and CV Guard split-cohort audits.',
            'Base models will keep rotating every quarter. Deterministic sandboxes, clean domain evaluation datasets, and operational harnesses that prevent production corruption become more valuable each time models get faster.'
          ],
          paragraphsJa: [
            '2026年の明白な現実として、フロンティアモデルのプロンプトに薄いUIを被せただけのツールは持続的な事業ではなく、次の基盤モデル更新に吸収される一時的な機能に過ぎません。',
            '米国だけでもソフトウェア品質不良による損失は年間2.41兆ドル（CISQ調査）に達しています。生成AIはコード生成量を増やしますが、下層に決定論的な検証基盤がなければ回帰バグも同時に増えます。だからこそ私たちはCockpit、SCCH 26パス整合、KVM高速ロールバック隔離、CV Guardの構築に集中しています。',
            '基盤モデルが四半期ごとに更新されても、本番環境を壊さない隔離基盤と実務評価データセットの価値は、モデルが高速化するほど高まり続けます。'
          ],
          seedComments: [
            { handle: 'Kazz // Founder', crest: 'CITIZEN #001 · ARCHITECT', founder: true, body: 'Curious where other engineering leads see multi-agent workflows fail first in production: context drift across files or tool permission boundaries?' },
            { handle: 'M. Sato · Ops Lead', crest: 'CITIZEN #004 · COHORT I', founder: false, body: 'Context drift across multi-file edits. Having snapshot rollback before outbound side-effects saved our release twice this month.' }
          ]
        },
        {
          id: 'post-maslow-belonging',
          metaEn: 'DISPATCH 02 · HUMAN COHESION & DAILY OPS',
          metaJa: '論考 02 · 育成現場とコミュニティ運営',
          date: '2026-12-24 · 5 MIN READ',
          titleEn: 'Maslow’s Third Row: What 6+ Years of Daily Youth & Esports Operations Taught Me About Belonging',
          titleJa: 'マズローの第3階層：6年超の毎日現場運営から学んだ「居場所と結束」の設計',
          paragraphsEn: [
            'According to the WHO Commission on Social Connection, 1 in 6 people worldwide experience chronic loneliness, carrying measurable long-term health and productivity costs. Attention-driven feeds widen that gap by substituting passive scrolling for shared real-world effort.',
            'For more than six years, I have worked on the floor every day alongside our local and online coaches at XP League Orange County. When young competitors and families enter a structured program where coaches hold clear standards, track objective progress, and work through wins and losses together, genuine belonging forms naturally.',
            'Software should never attempt to replace human mentorship. Its job is to remove scheduling friction, separate objective performance telemetry from guesswork, and free coaches to give undivided attention to the person sitting in front of them.'
          ],
          paragraphsJa: [
            'WHO（世界保健機関）の報告によれば、世界の6人に1人が慢性的な孤立を抱えています。滞在時間を競う受動的なフィードは、現実の共同作業をスクロールに置き換えることでその分断を広げてきました。',
            '私はここ6年以上、XP League Orange Countyの現地・オンライン指導陣と共に毎日現場に立ち続けてきました。明確な基準、客観的な成長記録、そして勝敗を共にするチーム環境が揃ったとき、信頼と帰属意識は自然に育ちます。',
            'ソフトウェアは人間の指導者を代替するべきではありません。日程調整やデータ集計の摩擦を裏方で解消し、指導者が目の前の生徒や家族に100%向き合える時間を確保することこそが本来の役割です。'
          ],
          seedComments: [
            { handle: 'Coach Devon · XPLOC', crest: 'CITIZEN #002 · STAFF COUNCIL', founder: true, body: 'Families notice right away when a program runs daily with clear standards and real coaching accountability.' }
          ]
        },
        {
          id: 'post-hardware-discipline',
          metaEn: 'DISPATCH 03 · SILICON & EDGE DISCIPLINE',
          metaJa: '論考 03 · ハードウェアと在庫規律',
          date: '2026-12-24 · 3 MIN READ',
          titleEn: 'Zero Blind Inventory: Why Custom Hardware Should Follow Live Software Proof',
          titleJa: '在庫リスクゼロの原則：なぜ専用ハードウェアはソフトウェア実証の後に作るべきか',
          paragraphsEn: [
            'Hardware startups routinely burn capital ordering thousands of custom boards before proving a recurring operational bottleneck exists.',
            'Running live venue stations every week gives us a practical advantage: we validate workflows in pure software first, measure exact latency and bus requirements under real tournament load, and graduate only proven bottlenecks into signed inline firmware, FPGA logic, and small-batch custom PCBs.'
          ],
          paragraphsJa: [
            '多くのハードウェア開発が資金を失う原因は、毎日の運用ボトルネックを実証する前に数千枚の専用基板を先行発注してしまうことにあります。',
            '毎週稼働する実拠点を持つ私たちは、まずソフトウェアのみで運用を検証し、実負荷の下で遅延やバス要件を計測した上で、確実に需要が証明された箇所だけを署名付きファームウェアや小ロット専用PCBへ移行させます。'
          ],
          seedComments: [
            { handle: 'Kazz // Founder', crest: 'CITIZEN #001 · ARCHITECT', founder: true, body: 'Software proves recurring demand first; custom hardware locks reliability and unit margin once the workflow is verified.' }
          ]
        },
        {
          id: 'post-honest-capital',
          metaEn: 'DISPATCH 04 · CAPITAL & TRANSPARENCY',
          metaJa: '論考 04 · 透明な初期資本設計',
          date: '2026-12-24 · 4 MIN READ',
          titleEn: 'Clearing the Deck First: Why Transparent Early-Stage Math Beats Pitch Theater',
          titleJa: 'まず足元を整える：誇張されたピッチよりも透明な初期資本設計が強い理由',
          paragraphsEn: [
            'Early-stage fundraising often rewards theater: founders quote inflated pre-revenue valuations on slide decks while carrying undisclosed personal credit drag behind the scenes.',
            'When inviting friends, family, and early partners into an operating business, plain transparency ages best. Ring-fencing 100% of our initial $2,500 Founding allocation to clear existing credit drag with documented receipts, funding live AI compute transparently at $250-$500/month, and indexing Round 2 strictly to verified revenue growth over Month 1 keeps incentives aligned from day one.'
          ],
          paragraphsJa: [
            '初期の資金調達では、個人の財務負荷を伏せたまま、売上のないスライドに過大な評価額を並べる「演出」が横行しがちです。',
            '身近な支援者や初期パートナーを招き入れるなら、完全な透明性こそが長期の信頼を守ります。初期$2,500を100%既存の負債整理に限定して領収証跡を開示し、AI計算資源を月額実費ベース（$250〜$500/月）で積み上げ、第2ラウンドの条件を初月比の売上成長率に連動させる。これが私たちの資本規律です。'
          ],
          seedComments: [
            { handle: 'Alex K. · Early Supporter', crest: 'CITIZEN #007 · COHORT I', founder: false, body: 'Clear dollar ring-fencing and revenue-indexed Round 2 math beat buzzword decks every time.' }
          ]
        }
      ];

export const DEFAULT_SEED_VOUCHES = [
        { role: 'Systems Architect', name: 'N3XUS Telemetry Audit', body: 'End-to-end execution spanning isolated multi-agent verification harnesses, local 64 MiB binary replay parsing, and signed embedded firmware.', hash: '0x8F4A·C91E' },
        { role: 'Protector', name: 'XPLOC Program Snapshot', body: 'Six-plus years of daily operational accountability pairing structured youth mentorship with clean, verifiable engineering.', hash: '0x3D12·A70B' }
      ];

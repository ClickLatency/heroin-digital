// heroin.digital v34.0 - Investor Dossier, Deal Horizons, Snapshots, Payment Config & Dispatch (ES Module)

export const ABOUT_DOSSIER = {
        values: {
          leadJa: '目先の利益や体裁ではなく、長期の信頼と本物の成果を築くための8つの行動規範。',
          leadEn: 'Eight non-negotiable operating principles governing every architecture, partnership, and capital decision.',
          calloutJa: '原則は飾りではない。商業的に不利な局面でも Integrity と Truth を優先することが、長期的な複利信用の源泉になる。',
          calloutEn: 'Principles are architecture, not decoration: choosing Integrity and Truth even when inconvenient builds asymmetric long-term trust.',
          items: [
            { num: '01', enT: 'INTEGRITY', jaT: 'INTEGRITY // 誠実', enD: 'Doing what is right, even when inconvenient or commercially disadvantageous.', jaD: '不都合や商業的不利益があっても、正しい筋を通す。' },
            { num: '02', enT: 'LOYALTY', jaT: 'LOYALTY // 忠義', enD: 'Standing by people you have committed to and taking their development seriously.', jaD: '一度約束した仲間や人材に寄り添い、その成長に本気で責任を持つ。' },
            { num: '03', enT: 'COMPETENCE', jaT: 'COMPETENCE // 実力主義', enD: 'Valuing expertise, accountability, and genuine results over appearances.', jaD: '見栄えや肩書きではなく、専門性・説明責任・本物の結果を重んじる。' },
            { num: '04', enT: 'AUTONOMY', jaT: 'AUTONOMY // 自律', enD: 'Respecting people’s ability to make informed decisions for themselves.', jaD: '十分な情報に基づき、人が自ら判断・選択する主権を尊重する。' },
            { num: '05', enT: 'GROWTH', jaT: 'GROWTH // 継続進化', enD: 'Continuously improving yourself, others, and the systems around you.', jaD: '自分自身、周囲の人間、そして取り巻くシステムを絶えず改善し続ける。' },
            { num: '06', enT: 'FAIRNESS', jaT: 'FAIRNESS // 公正', enD: 'Ensuring people receive genuine value and opportunities proportional to circumstances.', jaD: '状況に即した本物の価値と機会が公正に行き渡る構造をつくる。' },
            { num: '07', enT: 'STEWARDSHIP', jaT: 'STEWARDSHIP // 受託責任', enD: 'Taking responsibility for the people, resources, and organizations entrusted to you.', jaD: '託された人材・資本・組織に対して最後まで責任を引き受ける。' },
            { num: '08', enT: 'TRUTH', jaT: 'TRUTH // 真実の追求', enD: 'Seeking an accurate understanding of reality rather than a comfortable explanation.', jaD: '心地よい言い訳ではなく、現実の正確な解像度を追求する。' }
          ]
        },
        personality: {
          leadJa: '戦略的・分析的・保護的・自律的・野心的。技術と人間行動を一つの系として捉えるビルダー特性。',
          leadEn: 'Strategic, analytical, protective, independent, resourceful, and relentlessly improvement-oriented.',
          calloutJa: '「主張されたこと」「実装されたこと」「テストされたこと」「第三者検証されたこと」を厳格に区別する証拠主義。',
          calloutEn: 'Evidence-driven discipline: strictly separates what is merely claimed from what is implemented, tested, and independently verified.',
          items: [
            { num: 'TRAIT 01', enT: 'SYSTEMS THINKER', jaT: 'SYSTEMS THINKER // 構造思考', enD: 'Connects technology, business operations, human behavior, and organizational design as one unified system.', jaD: '技術・事業運営・人間行動・組織設計を分断せず、一つの連動システムとして設計する。' },
            { num: 'TRAIT 02', enT: 'STRATEGIC PLANNER', jaT: 'STRATEGIC PLANNER // 戦略設計', enD: 'Consistently establishes contingencies, dependencies, verification gates, and alternative execution paths.', jaD: '常に依存関係・検証手順・代替ルート・撤退条件を事前に組み込む。' },
            { num: 'TRAIT 03', enT: 'PROTECTIVE MENTOR', jaT: 'PROTECTIVE MENTOR // 育成と守護', enD: 'Prioritizes long-term human development and well-being over short-term revenue extraction.', jaD: '目先の収益回収よりも、関わる人間の長期的成長と利益を優先する。' },
            { num: 'TRAIT 04', enT: 'INTELLECTUALLY INDEPENDENT', jaT: 'INDEPENDENT // 知的独立', enD: 'Challenges convention, authority, and AI recommendations whenever underlying reasoning is weak.', jaD: '権威や通説、AIの提案であっても根拠が薄ければ鵜呑みにせず検証する。' },
            { num: 'TRAIT 05', enT: 'HIGH AGENCY', jaT: 'HIGH AGENCY // 自力突破', enD: 'When existing tools fall short, defaults immediately to architecting and shipping a superior solution.', jaD: '既存の解決策が不十分なら、自らより優れた仕組みを設計・実装して突破する。' },
            { num: 'TRAIT 06', enT: 'AMBITIOUS IDEALIST', jaT: 'AMBITIOUS IDEALIST // 原則ある野心', enD: 'Builds commercially dominant systems without compromising the core principles behind them.', jaD: '背後にある信念や原則を一切妥協することなく、商業的に強い事業体を築く。' }
          ]
        },
        blindspots: {
          leadJa: '公正な自己評価には強みの裏返しであるリスクも含まれる。盲点を自覚し、構造（ゲート）で制御する。',
          leadEn: 'Every high-output strength carries an operational shadow, explicitly audited and governed through hard execution gates.',
          calloutJa: '最大の洞察：「他の人間には1つしか見えない場所で、10本の正当な勝ち筋が同時に見えてしまう」。だからこそ 30/60/90日ゲートで「今は待たせる9本」を冷徹に切り分ける。',
          calloutEn: 'Core Observation: Seeing ten legitimate paths forward where others see one can become the greatest obstacle to execution, solved by using 30/60/90-day gates to decide which nine wait.',
          items: [
            { num: 'RISK 01', blind: true, enT: 'THOROUGHNESS', jaT: 'THOROUGHNESS // 徹底性', enD: 'Shadow: Overengineering solutions before shipping initial commercial value.', jaD: '裏返し: 初期価値を市場に出す前に過剰設計へ踏み込みやすい（90日出荷ゲートで抑制）。' },
            { num: 'RISK 02', blind: true, enT: 'PERSONAL RESPONSIBILITY', jaT: 'RESPONSIBILITY // 責任感', enD: 'Shadow: Assuming operational burdens that rightfully belong to others.', jaD: '裏返し: 本来他者が担うべき負荷まで自ら背負い込みやすい。' },
            { num: 'RISK 03', blind: true, enT: 'HIGH STANDARDS', jaT: 'HIGH STANDARDS // 高基準', enD: 'Shadow: Difficulty delegating without maintaining substantial quality oversight.', jaD: '裏返し: 品質基準が高いため、自動検証ハーネスなしでの権限委譲に慎重になる。' },
            { num: 'RISK 04', blind: true, enT: 'STRATEGIC FORESIGHT', jaT: 'FORESIGHT // 先見性', enD: 'Shadow: Spending excess cycles preparing for low-probability edge cases.', jaD: '裏返し: 仮説段階のエッジケース対策に時間を投じすぎることがある。' },
            { num: 'RISK 05', blind: true, enT: 'AMBITION', jaT: 'AMBITION // 多正面の野心', enD: 'Shadow: Pursuing too many worthwhile initiatives simultaneously.', jaD: '裏返し: 価値ある複数の構想を同時に走らせたくなる（直列キャッシュフロー規律で統制）。' },
            { num: 'RISK 06', blind: true, enT: 'LOYALTY', jaT: 'LOYALTY // 深いコミット', enD: 'Shadow: Investing disproportionately in people who may not reciprocate commitment.', jaD: '裏返し: 同じ熱量で応えない相手にも過剰に時間と資源を投資してしまうリスク。' }
          ]
        },
        pedigree: {
          leadJa: '2020年から毎日稼働する垂直統合事業、大会運営・クラウド遠隔放送スタジオ、100万人超のコミュニティ統治、10億クリック超の実績と協業ブランド群。',
          leadEn: 'In production since 2020: 6+ years of vertically integrated daily operations, live tournament administration, remote broadcast studio engineering, 1M+ members managed, and 1B+ clicks generated across managed talent & partner campaigns.',
          calloutJa: '2020年から実働基盤・放送スタジオ・自社開発を貫き続けている。ここからは志を共にするパートナー・投資家と共にスケールさせる。',
          calloutEn: 'Operating continuously since 2020 with real distribution, live broadcast infrastructure, and in-house engineering, ready to scale with aligned partners and investors.',
          showLogos: true,
          items: [
            { num: 'SINCE 2020', enT: '6+ YEARS DAILY OPERATIONAL BUSINESS', jaT: '6年超の毎日事業運営 (2020-2026)', enD: 'Continuous daily execution across Competitive Gaming (Esports), Professional Talent Management (Social Media + Marketing), and Content/Pro Mentorship.', jaD: '競技eスポーツ・プロタレントマネジメント（SNS＋マーケ）・育成指導の毎日運営を6年以上継続。' },
            { num: 'EST. 2021', enT: 'LAST ORIGINAL FOUNDING U18 ORG', jaT: '全米U18最後のオリジナル創設組織', enD: 'Tier 2 Esports Organization Founder (est. 2021), now operating under XP League Orange County: The Last Original Founding Organization in National U18 Esports.', jaD: '2021年にTier 2組織を創設し、現在は全米U18最後のオリジナル創設組織XP League Orange Countyを運営。' },
            { num: '1M+ / 1B+', enT: '1M+ MEMBERS & 1 BILLION+ CLICKS', jaT: '100万人超管理 & 10億クリック達成', enD: 'Managed over 1,000,000 online members via Discord/platforms and worked with talent, orgs, and businesses accruing over 1,000,000,000 clicks.', jaD: 'Discord等で100万人超を統治し、タレント・企業・組織協業で累計10億回以上のクリックを創出。' },
            { num: '3 SECTORS', enT: 'B2B, B2C & NON-PROFIT CAPACITY', jaT: 'B2B・B2C・非営利の3領域実行力', enD: 'Full operational capacity across enterprise B2B automation/audits, direct-to-consumer (B2C) tools/hardware, and Non-Profit youth/parent initiatives.', jaD: '法人B2B・消費者直販B2C・非営利(青少年/保護者支援)の全3セクターで実働実績を持つ稀有な母体。' },
            { num: 'P2P TEAM', enT: 'P2P COACHING & MENTORSHIP STAFF', jaT: 'P2P専門コーチング＆メンター陣', enD: 'Live person-to-person coaching staff spanning Business, Competitive Gaming, and Software Engineering, augmented by custom AI harnesses.', jaD: 'ビジネス・競技ゲーミング・ソフトウェア工学を担う対人密着スタッフ陣とAI基盤の融合。' },
            { num: 'REMOTE OPS', enT: 'REMOTE TOURNAMENT ADMIN & CLOUD BROADCAST STUDIO', jaT: '遠隔大会運営統括＆クラウド放送スタジオ', enD: 'Specialty in borderless, remote-first tournament administration, orchestrating distributed multi-region brackets, cross-timezone check-ins, remote lobby/server dispatch, and anti-cheat enforcement, paired with a cloud-native remote broadcast studio (multi-cam observer switching, live telemetry HUD overlays, and global multi-platform stream production with zero physical venue footprint).', jaD: '地域や会場に縛られない完全遠隔型の大会運営統括（多地域ブラケット管理・時差対応チェックイン・遠隔ロビー進行・不正検証）を専門とし、低遅延クラウド放送スタジオ（遠隔マルチカメラ切替・ライブHUD・グローバル同時配信）を自社一貫運用。' },
            { num: 'ALTITUDE+', enT: 'ALTITUDE SPEED+ · VOICE AGENTS · AI RED-TEAMING', jaT: 'Altitude Speed+・音声AI・AIレッドチーミング', enD: 'Built Altitude Speed+, our model-agnostic take on OpenAI\'s viral Skydive workflow that works across any LLM/AI/Agent on flat-rate subscriptions instead of metered APIs, alongside custom-trained voice agents, offline LLM stress-testing, white/red-hat pen testing, cryptographic attack research, and AI counter-defense.', jaD: 'OpenAI発のSkydive着想を任意のLLM/エージェントへ拡張しAPI従量課金ではなくサブスク枠で動かす自社製「Altitude Speed+」、独自訓練した音声エージェント、オフラインLLM限界検証、ホワイト/レッドハット侵入試験・暗号攻撃とAI防御戦略まで一貫実装。' },
            { num: 'FULL-STACK', enT: 'VERTICAL AI, 3D TELEMETRY & INFRASTRUCTURE', jaT: '垂直統合AI・3D解析・低レイヤ実装', enD: 'Vertically integrated engineering across multi-agent software factories (Cockpit/SCCH), remote tournament automation, frame-accurate 3D replay parsers, CV-to-hardware endpoints, and kernel security research - shipping production systems without third-party agency drag.', jaD: 'マルチエージェント開発工場(Cockpit/SCCH)、遠隔大会自動化、3Dリプレイ解析、CVハード端末、境界セキュリティ研究まで外部依存なく一貫実装。' }
          ]
        },
        repos: {
          leadJa: '公開オープン開発と非公開ペネトレーションテスト／オフラインLLM研究を明確に分離した2アカウントGitHub体制、およびPlane 07 Pre-Viz Studioの即時起動ハブ。',
          leadEn: 'Dual-GitHub separation between public open-book engineering and password-gated red-team/security R&D, plus direct access to the Plane 07 Pre-Viz Studio.',
          calloutJa: '公開アカウント（ClickLatency）で透明性を担保し、攻撃・防御研究アカウントはAES-256-GCM暗号化ゲートで保護。XPLOCポータルはClickLatency配下の非公開リポジトリとして隔離運用。',
          calloutEn: 'Public releases stay open-book on ClickLatency (with the XPLOC Website/Portal kept private on that same safe account), while offensive/defensive pen-testing R&D lives behind an AES-256-GCM password-gated vault.',
          showLogos: false,
          showReposHub: true,
          items: [
            { num: 'SAFE · PUBLIC', enT: 'GITHUB // CLICKLATENCY (OPEN-BOOK + PRIVATE XPLOC)', jaT: 'GITHUB // CLICKLATENCY（公開開発＋非公開XPLOC）', enD: 'Public open-book repositories, heroin.digital, Plane 07 Pre-Viz Studio, and shareable tooling. The XPLOC Website/Portal is hosted on this safe account as a private repository (not publicly visible).', jaD: '公開オープン開発、heroin.digital、Plane 07 Pre-Viz Studio、公開ツール群を格納。XPLOCウェブサイト／ポータルもこの安全アカウント配下の非公開リポジトリとして保護運用。' },
            { num: 'RESTRICTED', enT: 'GITHUB // RED-TEAM & PEN-TESTING VAULT (PASSWORD-GATED)', jaT: 'GITHUB // 侵入試験・暗号研究アカウント（パスワード保護）', enD: 'Dedicated second GitHub account for white-hat/red-hat pen testing, offline LLM stress-testing, cryptographic attacks, and AI counter-defense. The handle and URL are AES-256-GCM encrypted in source and require a passphrase to unlock below.', jaD: 'ホワイト／レッドハット侵入試験、オフラインLLM限界検証、暗号攻撃・AI防御研究専用の別GitHubアカウント。ソース内はAES-256-GCMで暗号化されており、下のゲートにパスワードを入力した時のみ復号表示。' },
            { num: 'PRE-VIZ STUDIO', enT: 'PLANE 07 // 3D TILES + .GLB/.SPLAT + OMNI / PROJECT GENIE', jaT: 'PLANE 07 // 3Dタイル＋.GLB/.SPLAT＋Omni/Project Genie出力', enD: 'Runs immediately with Procedural World + Keyless 3D Satellite Earth across 6 destinations, upgrades to Google Photorealistic 3D Tiles with a key, accepts drag-and-drop .glb/.gltf/.splat/.ply scans, and exports Start/End PNGs + Omni/Project Genie prompts & JSON manifests.', jaD: 'プロシージャル地形＋APIキー不要の3D衛星地球を6都市で即時起動。Google Photorealistic 3D Tiles対応、.glb/.gltf/.splat/.plyドロップ読込、Omni／Project Genie向けPNG・プロンプト・JSON出力を内蔵。' }
          ]
        }
      };

export const DEAL_HORIZONS = {
        '3m': {
          en: {
            tag: 'GATE 01 // 3-MONTH CAPITAL DISCIPLINE',
            title: 'Signed Builds, Blind Evals, and Real Unit Margin',
            body: 'Ship signed software, run 10-task blind evals with zero extra infra spend, and prove unit economics before spending a dollar on hardware or headcount.',
            exit: 'GATE RULE: Hardware and hiring stay frozen until revenue and rework-reduction numbers clear the bar.'
          },
          ja: {
            tag: 'GATE 01 // 3ヶ月 資本規律ゲート',
            title: '商用実証・ブラインド監査・ソフトウェア単体粗利の確立',
            body: '署名済みソフトウェア出荷と10課題ブラインド監査をゼロ追加インフラ費で稼働させ、固定費や在庫リスクを負う前に単体採算を冷徹に検証します。',
            exit: 'ゲート基準: 実需と手戻り削減の定量証明を通過した車線のみ次段階の資本を解放'
          }
        },
        '6m': {
          en: {
            tag: 'GATE 02 // 6-MONTH CAPITAL DISCIPLINE',
            title: 'Paid Pilots, Recurring Ops, and Small-Batch PCBs',
            body: 'Move Cockpit, SCCH, and KVM into paid enterprise pilots, push recurring client ops past $350K+, and take bench-tested firmware into small-batch PCBs.',
            exit: 'GATE RULE: Pilots fund themselves. Any lane that misses gets cut without ego.'
          },
          ja: {
            tag: 'GATE 02 // 6ヶ月 資本規律ゲート',
            title: 'ソフトウェア工場の量産稼働・法人パイロット・専用基板移行',
            body: 'Cockpit・SCCH・KVM自律ハーネスを法人有償パイロットへ展開し、既存35万ドル超の運用実績を複利拡張。実需確認後に小ロット専用PCB・FWへ昇格します。',
            exit: 'ゲート基準: パイロット収益による自走と、未達コホートの即時オフランプ遮断'
          }
        },
        '1y': {
          en: {
            tag: 'GATE 03 // 1-YEAR CAPITAL DISCIPLINE',
            title: 'Three Verticals Sharing One Verification Stack',
            body: 'Run AI software tooling, custom hardware (FPGA/PCB), and proprietary products under one parent stack with shared sandboxing, regression gates, and legal rails.',
            exit: 'GATE RULE: Every vertical reuses the same verification core so the next launch costs less.'
          },
          ja: {
            tag: 'GATE 03 // 1年 資本規律ゲート',
            title: '複数産業への同時拡張と独自開発技術の本格ローンチ',
            body: 'AIソフトウェア工場、ハードウェア（FPGA/PCB/Silicon）、独自開発技術の3本柱を共通の隔離・検証・法務骨格の上で並列稼働させ、参入障壁を複利拡大します。',
            exit: 'ゲート基準: 1事業ごとの成果が次の垂直立ち上げコストを恒久的に圧縮する複合母体構造'
          }
        }
      };

export const COSMOS_AI_FORMULAS = [
        {
          stageEn: 'AI ASTROPHYSICS SOLVER // 01 · PLANET EARTH & LEO',
          stageJa: 'AI天体物理ソルバー // 01 · 地球低軌道・J2重力摂動',
          eq: 'v_orb = √(GM_⊕/r) = 7.66 km/s  |  dΩ/dt = -(3/2)·J₂·(R_⊕/p)²·n·cos(i)',
          factEn: 'AI harmonic solver locks LEO relay speed at 7.66 km/s (92.6-min orbit) and models Earth’s 21.4 km oblate equatorial radius (J2 = 1.0826e-3) to precess sun-synchronous satellites +0.9856°/day for continuous solar alignment.',
          factJa: 'AI重力場ソルバーが低軌道速度 7.66 km/s（周期92.6分）を算出し、地球の21.4km赤道扁平半径（J2重力摂動）を計算して軌道を毎日+0.9856度歳差回転させ、年間を通じた太陽同期通信を維持する。'
        },
        {
          stageEn: 'AI ASTROPHYSICS SOLVER // 02 · SOLAR SYSTEM DYNAMICS',
          stageJa: 'AI天体物理ソルバー // 02 · 太陽系角運動量とカオス境界',
          eq: 'T² = (4π² / G(M_☉ + m))·a³   |   λ_Lyapunov = lim (1/t)·ln|δx(t)/δx(0)|',
          factEn: 'Symplectic N-body AI integration reveals a striking paradox: the Sun holds 99.86% of Solar System mass, yet Jupiter and Saturn carry ~86% of total orbital angular momentum, stabilizing Earth inside a ~5-Myr Lyapunov chaos horizon.',
          factJa: 'AIシンプレクティック多体計算が暴く太陽系の逆説：全質量の99.86%は太陽に集中するが、軌道角運動量の約86%は木星と土星が握り、その共鳴シールドが地球軌道のカオス発散を抑え込んでいる。'
        },
        {
          stageEn: 'AI ASTROPHYSICS SOLVER // 03 · MILKY WAY DARK-MATTER HALO',
          stageJa: 'AI天体物理ソルバー // 03 · 天の川銀河と暗黒物質ハロー',
          eq: 'v(r) = √(G·[M_disk(r) + 4π∫ρ_NFW(r)r²dr] / r) ≈ 230 km/s (FLAT)',
          factEn: 'Our Solar System orbits Sagittarius A* (26,000 ly away) at ~230 km/s (1 Galactic Year = 225 Myr). Because outer spiral stars refuse to slow down by Kepler’s law, AI NFW curve-fitting proves ~84% of Milky Way mass (~1.15×10¹² M_☉) is invisible dark matter.',
          factJa: '太陽系は秒速約230kmで銀河中心を2.25億年かけて公転する。外縁の星々がケプラー減速せず平坦速度を保つ観測値から、AI曲線適合は天の川銀河質量の約84%（太陽1.15兆個分）が見えない暗黒物質であることを証明する。'
        },
        {
          stageEn: 'AI ASTROPHYSICS SOLVER // 04 · OBSERVABLE UNIVERSE (93B LY)',
          stageJa: 'AI天体物理ソルバー // 04 · 観測可能な宇宙とフリードマン膨張',
          eq: 'H(z)² = H₀²[Ω_m(1+z)³ + Ω_r(1+z)⁴ + Ω_Λ]  |  D_obs = 2c∫₀^∞ dz/H(z) = 93B ly',
          factEn: 'Integrating Friedmann’s expansion tensor across 13.8B years shows spacetime stretched the Observable Universe to 93 Billion light-years across (~2 Trillion galaxies), while all ordinary atoms (Ω_b = 4.9%) make up less than 1/20th of cosmic energy alongside 26.8% dark matter & 68.3% dark energy.',
          factJa: 'AIがフリードマン膨張積分を解くと、138億年の時空伸張により観測可能な宇宙は直径930億光年（銀河約2兆個）に達し、私たちが知る通常の原子（4.9%）は宇宙全体の20分の1未満（暗黒物質26.8%・暗黒エネルギー68.3%）に過ぎない。'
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
          aboutEn: 'Single-agent coding loops lose context and ship broken diffs. We split planning, coding, and adversarial testing across isolated parallel sandboxes with human sign-off before merge.',
          aboutJa: '単一AIプロンプトの文脈劣化と手戻りを根絶するため、設計・実装・敵対的テスト検証の各エージェントを隔離並列稼働させる自律ソフトウェア製造ライン。',
          howEn: 'Cockpit routes tasks and supervises workers. SCCH runs a 26-pass syntax-tree, dependency, and bug-history check so every worker knows the repo rules before editing a single line.',
          howJa: 'タスク分解・監視を担うCockpitと、構文木・依存グラフ・過去不具合を26段階で照合するSCCHを中核に実装。全ワーカーが不変条件を共有した状態で並列実装を行う。',
          setupEn: 'SETUP & DAILY FLOW: [Spec Intake] -> [SCCH 26-Pass Repo Graph Snapshot] -> [3-6 Isolated Ephemeral Agent Branches] -> [Automated Build + Headless Browser/Unit Regression Gate] -> [Human Egress Diff Sign-Off] -> [Auto-Convert Any Defect into Permanent Test].',
          setupJa: '構成・日次フロー: [要件入力] → [SCCH 26パス構造同期] → [3〜6本の隔離並列ワーカー実行] → [自動ビルド＆実ブラウザ回帰ゲート] → [人間による差分最終承認] → [不具合の恒久テスト自動変換]。'
        },
        {
          id: 'ai-gaming-coach',
          cat: 'esports',
          code: 'SNAP 02 // AI COMPETITIVE COACH',
          titleEn: 'AI Competitive Gaming Coach (Tactical, Mechanical & Counterfactual)',
          titleJa: 'AI競技ゲーミングコーチ（空間戦術・メカニクス・反事実分岐指導）',
          status: 'SHIPPED & ITERATING · BACKED BY 68× 1ST PLACE WINS',
          kpis: ['68× 1ST / 419 TOP-10', '$198.5K+ EARNINGS', 'COUNTERFACTUAL SIM'],
          aboutEn: 'Most esports VOD review is guesswork. This engine reads frame-accurate 3D match data and flags the exact timing or positioning mistake that decided the fight.',
          aboutJa: '感覚的な動画反省会を脱却し、フレーム単位の空間位置・資源・交戦判断から「勝敗を分けた決定的な1手」を特定して処方するAI競技コーチシステム。',
          howEn: 'Reads 3D match data (height advantage, material burn, damage trades, storm surge, reaction time) and scores every decision against heuristics built from 68 first-place finishes.',
          howJa: '3Dリプレイから抽出した高低差・資材消費率・被弾ダメージ差・安置移動タイミング・反応遅延を特徴量化し、優勝68回の指導ヒューリスティック木とAI推論で評価する。',
          setupEn: 'SETUP & DAILY FLOW: [Local .replay Binary Drop] -> [3D Feature Extractor] -> [Engagement Window Segmentation] -> [Counterfactual Branch Scorer ("0.4s earlier high-ground retake = +38% win EV")] -> [1-Page Drill Prescription for Player & Human Coach].',
          setupJa: '構成・日次フロー: [ローカル.replay投入] → [3D交戦特徴量抽出] → [交戦区間自動切り出し] → [反事実分岐スコア算出] → [選手と人間コーチ用の1枚反復ドリル処方箋出力]。'
        },
        {
          id: 'u18-league-automation',
          cat: 'esports',
          code: 'SNAP 03 // NATIONWIDE U18 AUTOMATION',
          titleEn: 'Automated Nationwide U18 Esports League Management & Operations',
          titleJa: '全米U18 eスポーツリーグ運営・管理フルオートメーション',
          status: 'BATTLE-TESTED IN NATIONAL U18 LEAGUE OPERATIONS',
          kpis: ['NATIONWIDE ROSTERS', 'ANTI-SMURF AUDIT', 'ZERO MANUAL BOTTLENECK'],
          aboutEn: 'Running U18 leagues across dozens of cities buries staff in roster checks, parent consent forms, smurf disputes, and scorekeeping. We automated the pipeline so human refs only handle edge cases.',
          aboutJa: '全米規模のU18大会で膨大に発生する年齢・保護者同意確認、ロスター資格監査、日程編成、不正アカウント検知、集計作業を一気通貫で自動化するリーグ運営基盤。',
          howEn: 'Automates roster intake, account-ID smurf checks, Discord lobby dispatch, replay-verified scoring, and parent/coach alerts.',
          howJa: '登録フォーム自動検証、アカウント履歴クロス照合によるスマーフ検知、ロビー自動案内ボット、リプレイ照合スコア集計、保護者・コーチ通知Webhookを統合実装。',
          setupEn: 'SETUP & DAILY FLOW: [Team & Parent Consent Intake] -> [Automated Eligibility & Smurf-Anomaly Check] -> [Bracket & Lobby Code Dispatch via Discord API] -> [Replay/Screenshot Telemetry Verification] -> [Live Standings DB + Escalation Queue for Human Referee Only on Edge Disputes].',
          setupJa: '構成・日次フロー: [選手・保護者同意登録] → [資格・不正履歴自動監査] → [Discord APIロビー自動配信] → [リプレイ結果自動照合] → [順位DB即時更新＋例外紛争のみ人間審判へエスカレーション]。'
        },
        {
          id: 'replay-parser-3d',
          cat: 'esports',
          code: 'SNAP 04 // 3D REPLAY PARSER & VIEWER',
          titleEn: 'Unofficial 3rd-Party 3D Replay Parsers & Viewers (Fortnite & Large Titles)',
          titleJa: '大型タイトル（Fortnite等）向け非公式サードパーティ3Dリプレイ解析・ビューア',
          status: 'WORKING 64 MIB LOCAL BINARY PARSER + 3D WIREFRAME ARENA',
          kpis: ['64 MIB ON-DEVICE', 'ORBIT / FOLLOW / DUEL', '0 CLOUD DATA LEAK'],
          aboutEn: 'Official game clients trap replays in bloated engines you cannot scrub on a laptop or query in code. We built local binary parsers and 3D viewers that open 64 MiB replays directly in the browser.',
          aboutJa: '重いゲーム本体を起動せずに試合バイナリを数秒で構造化データへ展開し、ノートPCやブラウザ上で自在に3D視点切替・可変速検証できる独自リプレイパーサー＆3Dビューア。',
          howEn: 'Decodes compressed binary replay chunks, net-field exports, actor transform streams, build-piece placements, and weapon/damage events into normalized time-series buffers rendered via WebGL/Three.js wireframe arenas.',
          howJa: '圧縮バイナリチャンクとネットワーク状態ストリームから座標・建築ピース・射線・ダメージイベントを時系列バッファへ復号し、WebGL 3D空間に高速描画する。',
          setupEn: 'SETUP & DAILY FLOW: [Raw .replay File (up to 64 MiB)] -> [Local Binary Chunk Decoder & NetField Unpacker] -> [Normalized Spatial Event Timeline JSON/TypedArrays] -> [Interactive 3D Arena (0.5x/1x/2x Scrub + Orbit/Follow/Duel Cams)] -> [Feeds AI Coach & Fight Lab].',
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
          aboutEn: 'Off-the-shelf vision models silently overfit lighting, HUD chrome, or lab plate batches. We train models against split cohorts, test them adversarially, and deploy straight to low-latency edge hardware.',
          aboutJa: '照明差やUI重畳で視覚AIが起こす「見せかけの高精度（偽陽性）」を排除するため、データ作成・学習・分割コホート監査からエッジ端末実装までを一貫構築したCV基盤。',
          howEn: 'Trains quantized vision detectors against strict held-out cohort splits (catching +13-style false-positive traps early), then compiles inference streams to feed both desktop/web software overlays and physical hardware microcontroller/FPGA endpoints.',
          howJa: '厳格なバッチ分離テストで偽陽性ドリフトを事前摘発し、量子化した軽量推論ストリームをデスクトップソフトおよび物理マイコン／FPGAエンドポイント双方へ低遅延配信する。',
          setupEn: 'SETUP & DAILY FLOW: [Frame Capture & Clean Labeling] -> [Split-Cohort Training + CV Guard False-Positive Audit] -> [INT8/FP16 Edge Quantization] -> [Sub-10ms Frame Inference Pipeline] -> [Software Telemetry HUD OR Signed Hardware Endpoint Actuation].',
          setupJa: '構成・日次フロー: [フレーム収集・精密ラベル] → [分割コホート学習＋CV Guard偽陽性監査] → [エッジ量子化] → [10ms未満リアルタイム推論] → [ソフトHUD表示および物理ハード端末制御]。'
        },
        {
          id: 'llm-pretrain-qa',
          cat: 'ai',
          code: 'SNAP 06 // PRE-TRAINING & QA PROTOCOLS',
          titleEn: 'Model / LLM / Agent Pre-Training, Self-Iteration & Blind QA Protocols',
          titleJa: 'モデル／LLM／エージェント事前学習・自己反復進化・ブラインドQA監査プロトコル',
          status: '10-TASK BLIND AUDIT HARNESS · ZERO EXTRA INFRA SPIN-UP',
          kpis: ['CORPUS CURATION', 'SELF-ITERATION LOOP', 'REWORK-MINUTE METRIC'],
          aboutEn: 'Prompt wrappers break under real load. We curate reasoning traces, run self-play verification loops, and grade models on blind QA suites tied to actual rework cost.',
          aboutJa: '単なるAPI呼び出しを超え、事前・事後学習用の高品質推論軌跡キュレーション、自己反復改善ループ、および実務採算を測るブラインドQA監査を統合したモデル育成体系。',
          howEn: 'Filters noisy raw corpora into verified step-by-step execution traces, pairs candidate generations against deterministic verifiers (compilers, math solvers, schema checks), and scores models blindly on failure rate and human rework minutes.',
          howJa: '生データから検証済みの推論・実行トレースのみを抽出し、コンパイラや数理ソルバーによる決定論チェックを通過した出力で自己反復。手戻り分数と失敗率で盲検評価する。',
          setupEn: 'SETUP & DAILY FLOW: [Domain Corpus & Failure Logs] -> [Deterministic Verifier Filtering] -> [Pre-Train / Post-Train Trajectory Packing] -> [10-Task Blind Golden Benchmark] -> [Cost-Per-Accepted-Task & Human-Rework Scorecard].',
          setupJa: '構成・日次フロー: [領域データ・失敗ログ] → [決定論ベリファイア選別] → [学習用軌跡パッキング] → [10課題ブラインド基準監査] → [承認1件あたり実コスト＆手戻り時間スコア算出]。'
        },
        {
          id: 'mcp-regulation',
          cat: 'ai',
          code: 'SNAP 07 // BASELINE MCP & HUMAN REGULATION',
          titleEn: 'Baseline MCP & Human Regulation Systems for Future Frontier Models',
          titleJa: '次世代モデルのためのベースラインMCP（Model Context Protocol）＆人間統制システム',
          status: 'ACTIVE GOVERNANCE LAYER · LEAST-PRIVILEGE + EGRESS PREVIEW',
          kpis: ['BASELINE MCP RAILS', 'SYSCALL SCOPING', 'HUMAN EGRESS LOCK'],
          aboutEn: 'Once an agent can touch browsers, filesystems, and payments, unchecked autonomy is a liability. We build MCP servers and approval harnesses that keep hard limits on every external action.',
          aboutJa: 'AIがファイル・通信・決済ツールを直接動かす時代において、無制限の自律暴走を防ぐためのベースラインMCP権限境界と「人間最終統制」ガバナンス基盤。',
          howEn: 'Wraps every MCP tool capability in explicit capability tokens, read/write path jails, dry-run diff previews for any external mutation (email, git push, payment, DB write), and immutable audit logs.',
          howJa: '全MCPツール呼び出しに最小権限スコープ、パス隔離、外部副作用（送信・書込・決済）発生前のDry-Run差分プレビュー、改ざん不能監査ログを強制する。',
          setupEn: 'SETUP & DAILY FLOW: [Future Model Tool Request] -> [Baseline MCP Policy & Schema Gate] -> [Read-Only Tasks Auto-Execute in Sandbox | Mutating Tasks Pause at Human Diff Card] -> [Cryptographic Approval Receipt + Instant Rollback Hook].',
          setupJa: '構成・日次フロー: [モデルからのMCPツール要求] → [ポリシー＆スキーマ検証ゲート] → [読取系は隔離環境で即時実行 ／ 変更・外部送信系は人間承認カードで一時停止] → [監査証跡記録＋即時ロールバック保証]。'
        },
        {
          id: 'security-research-kernel',
          cat: 'hardware',
          code: 'SNAP 08 // PLATFORM SECURITY RESEARCH',
          titleEn: 'Authorized Offline Security Boundary Research (Console/HID → Windows Kernel)',
          titleJa: 'オフライン低レイヤ・セキュリティ境界研究（コンソールHID → Windowsカーネル）',
          status: 'AIR-GAPPED DEFENSIVE BOUNDARY & ANTI-TAMPER LAB',
          kpis: ['CONSOLE/HID AUDITED', 'WINDOWS KERNEL NEXT', 'DEFENSIVE HARDENING'],
          aboutEn: 'You cannot harden anti-cheat or enterprise isolation from web code alone. Our offline lab audits real hardware, controller protocol, and OS kernel trust boundaries on owned benches to engineer stronger defensive isolation.',
          aboutJa: '表層コードだけでは本物の防御は作れない。所有する完全オフライン実機ベンチにて、コントローラ通信・暗号ハンドシェイク・OSカーネル保護境界を検証し、防御設計へ還元する低レイヤ研究。',
          howEn: 'Conducts isolated lab analysis of USB/Bluetooth HID protocol framing, signed firmware handshakes, memory/DMA boundary assumptions, and Windows kernel/hypervisor telemetry integrity inside owned offline test benches.',
          howJa: '隔離オフライン実機ベンチ内でUSB/BTプロトコル境界、ファームウェア署名検証、メモリ／DMA信頼境界、Windowsカーネル・仮想化保護機構の整合性を解析し、防御設計へ還元する。',
          setupEn: 'SETUP & DAILY FLOW: [Air-Gapped Hardware Bench + Disposable Linux KVM Host] -> [Protocol / Bus Logic Capture & Hex Fuzzing] -> [Trust-Boundary Fault Identification] -> [Defensive Patch, Anti-Tamper Check & Signed Firmware Architecture].',
          setupJa: '構成・日次フロー: [完全オフライン実機ベンチ＋使い捨てKVM隔離ホスト] → [バス通信キャプチャ＆16進境界ファジング] → [信頼境界の隙を特定] → [耐改ざん防御・署名検証プロダクト設計へ転換]。'
        },
        {
          id: 'hardware-pcb-endpoints',
          cat: 'hardware',
          code: 'SNAP 09 // EMBEDDED FW, CV ENDPOINTS & CUSTOM PCBS',
          titleEn: 'Hardware Engineering: Embedded Firmware, CV Endpoints, FPGA & Custom PCBs',
          titleJa: 'ハードウェア開発力：組込FW・エッジCVエンドポイント・FPGA・独自基板(PCB)',
          status: 'FULL-STACK CAPABILITY · HOST BUS TO CUSTOM SILICON',
          kpis: ['C/C++ · RUST FW', 'EDGE CV · FPGA/HDL', 'MULTI-LAYER PCB'],
          aboutEn: 'Full-stack hardware and embedded systems capability bridging host OS drivers, bare-metal microcontroller firmware, real-time computer vision edge endpoints, programmable FPGA logic, and custom multi-layer PCB design.',
          aboutJa: 'ホストOSのバス解析・ドライバから、ベアメタル／RTOSマイコンファームウェア、リアルタイムエッジCV推論、FPGA論理設計、多層独自PCBの回路設計・実機立ち上げまでを一貫して担うフルスタック・ハードウェア開発力。',
          howEn: 'Spans USB/Bluetooth HID & audio bus diagnostics, signed macOS/Linux host tooling, compiled C/C++/Rust inline controller firmware, quantized edge CV inference pipelines, Verilog/HDL FPGA cores, and schematic-to-gerber PCB layout with logic-analyzer bench bring-up.',
          howJa: 'USB/Bluetooth HID・音声バスの低レイヤ解析、署名済みホストツール、C/C++/Rustによるリアルタイム組込FW、量子化エッジCV推論パイプライン、Verilog/HDLによるFPGAコア実装、回路図・ガーバー出力からオシロ／ロジックアナライザによる実機検証までを網羅する。',
          setupEn: 'SCOPE & TECH STACK: [Host USB/BLE HID & Bus Diagnostics] -> [C/C++/Rust Bare-Metal & RTOS Inline Firmware] -> [Edge CV Endpoints & FPGA/HDL Logic] -> [Multi-Layer Schematic & Custom PCB Layout] -> [Oscilloscope, Logic Analyzer & Hardware Bench Bring-Up].',
          setupJa: '技術スコープ・開発フロー: [USB/BLE HID・バス解析＆ホストツール] → [C/C++/Rustベアメタル／RTOS組込FW] → [エッジCVエンドポイント＆FPGA/HDL論理設計] → [多層回路図＆独自PCBレイアウト] → [オシロ・ロジックアナライザ実機立ち上げ]。'
        },
        {
          id: 'live-analytics-cognitive',
          cat: 'esports',
          code: 'SNAP 10 // LIVE ANALYTICS & COGNITION',
          titleEn: 'Live Data & Analytics Processing: Fortnite & AI Cognitive Augmentation',
          titleJa: 'ライブデータ解析：Fortnite高速テレメトリ ＆ AI認知パフォーマンス増強',
          status: 'PROVEN IN HIGH-PRESSURE COMPETITION · 238ms BENCHMARK',
          kpis: ['LIVE MATCH STREAM', 'HRV + SLEEP + 238ms', 'COGNITIVE READINESS'],
          aboutEn: 'Decision quality drops from fatigue long before mechanical skill does. We pair live match telemetry with biometric readiness so coaches see overload before a player tilts.',
          aboutJa: '極限の競技や経営判断では、技術不足より先に脳疲労と自律神経の乱れがミスを生む。リアルタイム試合解析と生体指標をAIで結合し、人間の認知と回復を増強するシステム。',
          howEn: 'Correlates sub-second neuromotor reaction tests (238ms founder baseline), sleep/HRV recovery curves, and in-match decision error spikes inside an attribution-separated relational ledger.',
          howJa: 'ミリ秒単位の神経反応計測（基準238ms）、睡眠・心拍変動（HRV）、試合後半の判断エラー率上昇を客観・主観分離データベース上で相関解析し、最適負荷と休息を導き出す。',
          setupEn: 'SETUP & DAILY FLOW: [Pre-Session 238ms Motor & HRV Check] -> [Live Match Telemetry Stream Ingestion] -> [AI Fatigue & Tilt Drift Detector] -> [Targeted Recovery / Focus Protocol -> Measurable Win-Rate & Longevity Lift].',
          setupJa: '構成・日次フロー: [練習前の反応速度・HRV計測] → [ライブ試合テレメトリ収集] → [AIによる疲労・判断ドリフト検知] → [個別リカバリ＆集中プロトコル処方]。'
        },
        {
          id: 'xploc-founding-org',
          cat: 'ops',
          code: 'SNAP 11 // 5+ YRS OPS & XPLOC PEDIGREE',
          titleEn: '5+ Yrs Daily Operational Business & Last Original Founding National U18 Org',
          titleJa: '5年超の毎日事業運営 ＆ 全米U18 eスポーツ「最後のオリジナル創設組織」XPLOC',
          status: 'EST. 2020 / PLAYVS NATL CHAMPIONS · FNCS PROS · BYTE ANCHOR',
          kpis: ['EST. 2020 · PLAYVS CHAMPS', 'MULTIPLE FNCS PROS', 'XP LEAGUE -> UNLEASHED'],
          aboutEn: 'In operation since 2020, XP League Orange County (led by Calvin Tampubolon and Jeffrey Okabe) is the longest-standing U18 National Championship-earning organization to date and the only esports organization to produce multiple FNCS competitors and professionals. Titles include Collegiate Fortnite Champions (PlayVS National Winner) and High School Fortnite Champions (PlayVS National HS Winners). Separately, franchise and brand evaluation, growth, and strategy work for XP League contributed to its sale to Unleashed Brands.',
          aboutJa: '2020年より継続稼働。Calvin Tampubolon・Jeffrey Okabeが率いるXP League Orange Countyは、全米最長のU18全国優勝組織であり、複数名のFNCS出場者・プロ選手を輩出した唯一のeスポーツ組織。PlayVS全米大学Fortnite優勝および全米高校Fortnite優勝を達成。またXP League本体のフランチャイズ・ブランド評価と成長戦略はUnleashed Brandsへの売却に繋がった。',
          howEn: 'Operates a hybrid local Orange County venue + online national coaching staff with standardized SOPs, parent communication SLAs, talent marketing funnels, and live weekly competition.',
          howJa: 'Orange County実拠点とオンライン指導陣のハイブリッド体制を標準SOP、保護者レポーティング、SNSタレントマーケ導線、毎週の公式戦運営で安定稼働させている。',
          setupEn: 'SETUP & DAILY FLOW: [Daily On-Site & Online Floor Leadership] -> [Structured Youth & Pro Curriculum] -> [Attribution-Separated Progress DB] -> [$350K+ Cumulative Client/Management Ops Revenue & Live Proving Ground for Every AI Tool].',
          setupJa: '構成・日次フロー: [毎日の現地＋オンライン現場統括] → [体系化された育成・プロ指導] → [成長記録DBによる可視化] → [累計$350K+運用実績＋全自社AIツールの即時実証ラボ]。'
        },
        {
          id: 'million-community-billion-clicks',
          cat: 'ops',
          code: 'SNAP 12 // 1M+ MEMBERS, 1B+ CLICKS & MULTI-SECTOR',
          titleEn: '1M+ Members Managed, 1B+ Clicks, P2P Staff & B2B/B2C/Non-Profit Pedigree',
          titleJa: '100万人管理・10億クリック・P2P指導陣・B2B/B2C/非営利＆グローバル協業実績',
          status: 'RED BULL · NORTON · RESPAWN · CASUAL CANNABIS · WEED FOR WARRIORS · COPE',
          kpis: ['1,000,000+ MEMBERS', '1,000,000,000+ CLICKS', 'B2B · B2C · NON-PROFIT'],
          aboutEn: 'Over 1,000,000 online members managed across Discord and community platforms, 1B+ clicks generated with talent and brands, and hands-on P2P coaching across B2B, B2C, and Non-Profit lanes since 2020.',
          aboutJa: 'Discord等で100万人超を管理し累計10億クリック超を生んだ圧倒的リーチと、ビジネス・競技・ソフト工学のP2P対人指導チーム、さらにB2B・B2C・非営利を横断する事業遂行力を統合。',
          howEn: 'Executed campaigns, events, retail placement, fintech/gaming activations, and advocacy alongside Red Bull Gaming, Norton Gaming, RESPAWN, USA Games Orlando 2022, Npay (Korea), COPE, Casual Cannabis Company (best works to date, placed into Catalyst Dispensaries), Weed for Warriors (special events & campaigns), and XP League (brand & franchise growth sold to Unleashed Brands).',
          howJa: 'Red Bull Gaming、Norton Gaming、RESPAWN、USA Games Orlando 2022、韓国Npay、COPE、Casual Cannabis Company（最高傑作の一つ、Catalyst Dispensaries導入支援）、Weed for Warriors（特別イベント・キャンペーン）、XP League（ブランド・FC成長戦略、Unleashed Brandsへ売却）を実戦遂行。',
          setupEn: 'SETUP & DAILY FLOW: [1B+ Click Media & Talent Funnel] -> [1M+ Member Discord/Community Governance] -> [P2P Mentorship Staff (Business / Esports / SWE)] -> [Monetized Cleanly Across B2B Contracts, B2C Tools/Hardware & Non-Profit Programs].',
          setupJa: '構成・日次フロー: [10億クリック級メディア・タレント導線] → [100万人級コミュニティ自動統治] → [ビジネス・競技・SWEのP2P指導スタッフ陣] → [B2B法人・B2C直販・非営利プログラムの3車線展開]。'
        },
        {
          id: 'byte-ecosystem-flywheel',
          cat: 'ops',
          code: 'SNAP 13 // BYTE UMBRELLA ECOSYSTEM (8-BIT B/8 BRAND)',
          titleEn: 'BYTE Parent Ecosystem: Beyond Franchise Bounds into a Self-Sustaining Flywheel',
          titleJa: '親ブランド「BYTE」エコシステム: フランチャイズの枠を超える自立循環モデル',
          status: 'BYTE ESPORTS · BYTE GAMING · BYTE ACADEMY · BYTE EDUCATION',
          kpis: ['8-BIT B/8 BRAND', '7 CONNECTED PILLARS', 'COACH GROWTH FLYWHEEL'],
          aboutEn: 'XP League OC stays the core operating business and revenue anchor. BYTE is the parent umbrella brand built to grow past franchise limits - uniting tech, competition, coaching, content, and education under the 8-bit B/8 mark.',
          aboutJa: 'XP League OCを中核の収益アンカーとして維持しつつ、XP LeagueやValhallanのフランチャイズ制約に縛られない親ブランドとしてBYTEを展開。8ビットのB/8ロゴはOGゲーミングとコンピュータ文化への敬意を表し、技術・競技・指導・教育を統合する。',
          howEn: 'Connects 7 pillars under one flywheel: (1) XP League OC, (2) N3XUS by BYTE AI analytics/coaching platform, (3) 3rd-party coaching services (Metafy and other platforms), (4) BYTE Competitive Circuit (FACEIT/ESEA-style scrims, league & LAN pathway for Youth/HS/Collegiate), (5) BYTE Pro Division (later phase, modeled like Mizu Esports), (6) BYTE Camps & Events (NewEgg Gamer Zone powered by XPL/"67", FNCS bootcamp, Cooper\'s Esports Fortnite Summer Showdown / Pro Experience camps), and (7) BYTE Certifications / Education (STEM, IT security/networking, hardware).',
          howJa: '7つの柱が連動するフライホイール構造: (1) XP League OC、(2) N3XUS by BYTE、(3) 外部コーチング（Metafy等）、(4) BYTE Competitive Circuit（Youth/HS/大学向けスクリム・リーグ・LAN導線）、(5) BYTE Pro Division（将来フェーズ）、(6) BYTE Camps & Events（NewEgg Gamer Zone、FNCSブートキャンプ、Cooper\'s Esportsサマーキャンプ等）、(7) BYTE Certifications / Education（STEM・ITセキュリティ・ネットワーク・ハードウェア認定）。',
          setupEn: 'STRATEGIC FLYWHEEL: [More Offerings Beyond XPL Pipeline] -> [More Hours & Career Growth for Coaches/Staff] -> [Higher Talent Retention & Real Results] -> [Self-Sustaining Ecosystem Growth].',
          setupJa: '成長ループ: [XPLパイプライン外の多彩な価値提供] → [コーチ・スタッフの稼働時間と成長機会を拡大] → [人材定着と競技実績が向上] → [自立循環型エコシステムへ加速]。'
        },
        {
          id: 'n3xus-by-byte-gameplan',
          cat: 'ai',
          code: 'SNAP 14 // N3XUS BY BYTE · AI ESPORTS GAMEPLAN',
          titleEn: 'N3XUS by BYTE: AI-Driven Fortnite Analytics & Coaching Platform (Strategic Overview)',
          titleJa: 'N3XUS by BYTE: AI駆動Fortnite分析・コーチング構想（戦略概要）',
          status: 'CODENAME: N3XUS · PROPRIETARY INTERNALS KEPT PRIVATE',
          kpis: ['PUBLIC-SAFE OVERVIEW', 'NO FRANCHISE LOCK-IN', 'ECOSYSTEM FLY-WHEEL'],
          aboutEn: 'N3XUS (BYTE\'s AI platform) comes straight out of five years running organized esports. It fixes the gaps current platforms ignore for players, coaches, and orgs. Core algorithms and internal architecture stay private.',
          aboutJa: 'N3XUS（BYTE傘下AIプラットフォームのコードネーム）は、長年の組織eスポーツ運営経験から見えた業界の空白を埋める構想。既存のフランチャイズや管理不全なリーグ構造に依存せず、メンバー・コーチ・組織へより良い成長経路を提供する（独自アルゴリズムや競争優位の詳細は非公開）。',
          howEn: 'Links directly into BYTE Academy, BYTE Camps & Events, 3rd-party coaching (Metafy and similar platforms), and the BYTE Competitive Circuit so coaches gain additional hours, accredited growth pathways (STEM/IT/hardware), and tools that elevate the entire ecosystem together.',
          howJa: 'BYTE Academy、キャンプ＆イベント、外部コーチング（Metafy等）、BYTE Competitive Circuitと連携し、コーチ陣の稼働時間拡大・専門認定（STEM/IT/ハードウェア）を通じた組織全体の底上げを実現する。',
          setupEn: 'SAFE PUBLIC POSITIONING: [Industry-Veteran Insight] -> [N3XUS by BYTE Platform Layer] -> [Independent Circuit & Accredited Coaching] -> [Self-Sustaining Ecosystem (Zero Proprietary Leaks)].',
          setupJa: '公開範囲の原則: [現場経験に基づく課題設計] → [N3XUS by BYTE基盤] → [自立リーグ＆認定コーチ網] → [独自性を守ったまま自立循環エコシステムを拡大]。'
        },
        {
          id: 'tournament-broadcast-studio',
          cat: 'esports',
          code: 'SNAP 15 // REMOTE TOURNAMENT ADMIN & CLOUD BROADCAST STUDIO',
          titleEn: 'Borderless Remote Tournament Administration & Cloud Broadcast Studio',
          titleJa: '完全遠隔・多地域大会運営 ＆ クラウド放送スタジオ',
          status: 'SPECIALTY: REMOTE-FIRST GLOBAL OPS · ZERO VENUE OVERHEAD · SPONSOR-READY',
          kpis: ['MULTI-REGION REMOTE OPS', 'CLOUD MULTI-CAM SWITCHING', 'SOFTWARE-MARGIN PRODUCTION'],
          aboutEn: 'Remote tournament administration is our core operational specialty, built from the ground up to run distributed, cross-region competitive circuits without physical venue bottlenecks. Automated seeding, cross-timezone check-ins, remote server/lobby dispatch, and dispute/anti-cheat governance run directly alongside our cloud-native remote broadcast studio.',
          aboutJa: '物理会場に依存しない「完全遠隔型の大会運営統括」が当社の専門領域です。多地域・時差対応のブラケット管理、自動チェックイン、遠隔サーバー/ロビー進行、不正・裁定ガバナンスをクラウド放送スタジオと直結させ、国境を越えた競技サーキットをソフトウェア水準の利益率で運用します。',
          howEn: 'Fully distributed cloud pipeline: remote tournament admins and automated bots coordinate players and observers across regions, feeding low-latency observer streams and real-time match telemetry into remote cloud switchers, custom WebGL/HTML HUD graphics, and simultaneous global broadcasts (Twitch, YouTube, TikTok) with integrated sponsor inventory.',
          howJa: '完全分散クラウド構成により、遠隔運営チームと自動化ボットが多地域の選手・オブザーバーを統括。低遅延の試合映像とリアルタイム統計をクラウドスイッチャーとWebGL HUDへ直結し、スポンサー枠を組み込んだグローバル同時配信を一貫実行します。',
          setupEn: 'REMOTE SCALE ARCHITECTURE: [Global / Multi-Region Players & Observers] -> [Remote Tournament Admin & Anti-Cheat Core] -> [Cloud Remote Broadcast Studio + Live Telemetry HUD] -> [Multi-Platform Global Distribution & Recurring Rights]',
          setupJa: '遠隔スケール構造: [多地域プレイヤー＆遠隔オブザーバー] → [遠隔大会運営＆不正対策コア] → [クラウド遠隔放送スタジオ＆ライブHUD] → [グローバル同時配信＆継続スポンサー収益]'
        },
        {
          id: 'altitude-speed-plus',
          cat: 'ai',
          code: 'SNAP 16 // ALTITUDE SPEED+ (MODEL-AGNOSTIC SKYDIVE ENGINE)',
          titleEn: 'Altitude Speed+: Model-Agnostic Skydive Workflow Powered by Subscriptions',
          titleJa: 'Altitude Speed+: 任意のLLMで動作するサブスク駆動型Skydiveエンジン',
          status: 'BUILT IN-HOUSE · ANY LLM / ANY AGENT · ZERO METERED API BURN',
          kpis: ['WORKS WITH ANY LLM / AGENT', 'SUBSCRIPTION-POWERED (NO API BILLS)', 'CROSS-MODEL ORCHESTRATION'],
          aboutEn: 'Inspired by OpenAI\'s viral Skydive workflow, we engineered Altitude Speed+, our own model-agnostic version that runs across any LLM, AI platform, or autonomous agent while utilizing standard flat-rate subscriptions instead of burning expensive per-token API bills.',
          aboutJa: '話題となったOpenAIのSkydiveに着想を得て、任意のLLM・AI・自律エージェントを横断し、高額な従量課金APIではなく既存の定額サブスクリプション枠で稼働する自社版「Altitude Speed+」を開発しました。',
          howEn: 'Abstracts multi-agent task routing, context handoffs, and parallel execution away from vendor lock-in. Teams keep full high-speed agentic velocity across frontier and local models while cutting recurring inference burn to predictable flat-rate seats.',
          howJa: 'マルチエージェントのタスク配分・コンテキスト引継ぎ・並列実行を特定ベンダーから切り離し、最新フロンティアモデルからローカルモデルまで定額コストで高速稼働させます。',
          setupEn: 'EXECUTION ADVANTAGE: [Any Frontier or Local LLM] -> [Altitude Speed+ Subscription Router] -> [Parallel Multi-Agent Execution] -> [Zero Per-Token API Overhead]',
          setupJa: '実行優位性: [任意のLLM/エージェント] → [Altitude Speed+ サブスク実行ルーター] → [並列エージェント稼働] → [API従量コストを劇的に圧縮]'
        },
        {
          id: 'voice-agents-red-team',
          cat: 'security',
          code: 'SNAP 17 // VOICE AGENTS · LOCAL LLM STRESS-TESTING · AI COUNTER-DEFENSE',
          titleEn: 'Custom Voice Agents, Offline LLM Red-Teaming & Cryptographic AI Defense',
          titleJa: '独自訓練音声エージェント・オフラインLLM限界検証・暗号/AI防御戦略',
          status: 'ACTIVE R&D · OFFENSIVE & DEFENSIVE AI SECURITY · CUSTOM VOICE',
          kpis: ['IN-HOUSE TRAINED VOICE AGENTS', 'OFFLINE LLM STRESS-TESTING', 'WHITE/RED-HAT & CRYPTO DEFENSE'],
          aboutEn: 'Real defensive engineering requires knowing how systems break. We have trained custom voice agents in-house, systematically stress-tested and broken multiple offline local LLMs to map alignment and failure boundaries, and run white-hat/red-hat penetration testing, cryptographic attack modeling, and AI counter-defense strategies.',
          aboutJa: '強固な防御は壊れ方を知ることから始まります。独自訓練したリアルタイム音声エージェントの構築に加え、複数のオフラインLLMの限界検証・破壊テスト、ホワイト/レッドハット侵入試験、暗号攻撃解析およびAIカウンターディフェンス戦略を実践しています。',
          howEn: 'Combines hands-on red-team probing (prompt/model boundary testing, cryptographic attack surfaces, firmware/endpoint hardening) with live operational voice agents - giving partners production AI systems that are battle-tested before touching real users.',
          howJa: 'モデル境界検証・暗号攻撃面の洗い出し・ハードウェア/エンドポイント堅牢化といった実戦的レッドチーム知見を、そのまま運用レベルの音声エージェントとAI防御設計へ還元しています。',
          setupEn: 'SECURITY & VOICE STACK: [Custom-Trained Voice Agents] + [Offline LLM Boundary Audits] + [White/Red-Hat Pen Testing & Crypto Counter-Defense] -> [Hardened Production AI]',
          setupJa: 'セキュリティ＆音声基盤: [独自音声エージェント] ＋ [オフラインLLM境界監査] ＋ [侵入試験・暗号防御] → [実戦堅牢化AI]'
        }
      ];

export const SNAPSHOT_ALIASES = {
        'kvm-physics-solver': 'ai-factory',
        'clinical-bio-medicine': 'cv-pipeline-hardware',
        'p2p-mentorship-staff': 'xploc-founding-org',
        'multi-sector-b2b-b2c-np': 'million-community-billion-clicks'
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
          titleEn: 'Why Most AI Startups Die on the Next Model Update (And Why We Build Verification Harnesses)',
          titleJa: 'なぜ大半のAIスタートアップは次のモデル更新で消えるのか（私たちが検証ハーネスを築く理由）',
          paragraphsEn: [
            'Here is an unpopular truth in 2026: wrapping a thin UI around a frontier model prompt is not a company. It is a temporary feature waiting to be absorbed by the next base-model release.',
            'Poor software quality already costs US organizations $2.41 trillion per year (CISQ). Generative AI multiplies code volume, which silently multiplies regression drift unless you own the verification harness underneath. That is why our work centers on Cockpit, SCCH multi-pass graph reconciliation, KVM sub-second snapshot isolation, and CV Guard split-cohort audits.',
            'Models will keep changing every ninety days. Deterministic isolation, clean evaluation datasets, and operational harnesses that guarantee zero production corruption only grow more valuable every time models get faster.'
          ],
          paragraphsJa: [
            '2026年の不都合な真実を一つ挙げます。フロンティアモデルのプロンプトに薄いUIを被せただけのものは企業ではなく、数ヶ月後の基盤モデル更新に吸収される一時的な機能に過ぎません。',
            '米国だけでも低品質なソフトウェアによる損失は年間2.41兆ドル（CISQ調査）に達しています。生成AIはコード量を爆発させますが、下層に決定論的な検証骨格がなければ不具合も同時に増殖します。だからこそ私たちはCockpit、SCCH多段階整合、KVM高速隔離、CV Guardの構築に集中しています。',
            'モデル自体は90日ごとに塗り替わりますが、本番環境を絶対に壊さない隔離基盤と実戦評価データの価値は、モデルが進化するほど逆に高まり続けます。'
          ],
          seedComments: [
            { handle: 'Kazz // Founder', crest: 'CITIZEN #001 · ARCHITECT', founder: true, body: 'Curious where other builders are seeing multi-agent workflows break first in production: context drift or permission boundaries?' },
            { handle: 'M. Sato · Ops Lead', crest: 'CITIZEN #004 · COHORT I', founder: false, body: 'Context drift across multi-file edits 100%. Having snapshot rollback before outbound side-effects saved us twice this month.' }
          ]
        },
        {
          id: 'post-maslow-belonging',
          metaEn: 'DISPATCH 02 · HUMAN COHESION & DAILY OPS',
          metaJa: '論考 02 · マズロー第3階層と現場運営',
          date: '2026-12-24 · 5 MIN READ',
          titleEn: 'Maslow’s Third Row: What 6 Years of Daily Youth & Esports Operations Taught Me About Belonging',
          titleJa: 'マズローの第3階層：6年間の毎日現場運営が教えてくれた「居場所と結束」の作り方',
          paragraphsEn: [
            'According to the WHO Commission on Social Connection, 1 in 6 people worldwide now live with chronic loneliness, carrying health damage comparable to smoking 15 cigarettes a day. Modern social feeds monetize isolation by substituting passive scrolling for real shared responsibility.',
            'For the last 6 years, I have shown up every single day to help lead XP League Orange County alongside our local and online staff and coaches. When young players and families walk into a structured environment where coaches hold high standards, track real improvement, and stand beside them through wins and losses, isolation disappears naturally.',
            'Technology should never try to replace human presence. Its job is to clear away scheduling friction, surface clean performance truth, and free coaches and leaders to focus 100% on the human sitting in front of them.'
          ],
          paragraphsJa: [
            'WHOの報告によれば、世界の6人に1人が慢性的な孤独を抱えています。現代のSNSフィードは、現実の共同作業を受動的なスクロールに置き換えることで孤立を収益化してきました。',
            '私はここ6年間、XP League Orange Countyの現地・オンラインのスタッフ＆コーチ陣と共に毎日欠かさず現場に立ち続けてきました。規律ある目標、客観的な成長記録、勝敗を共にする仲間の存在が揃ったとき、孤立は自然に消えていきます。',
            'テクノロジーは人間の存在を代替するべきではありません。日程調整や記録の摩擦を消し去り、現場のリーダーが目の前の人間に100%向き合える余白を作ることこそが本来の役割です。'
          ],
          seedComments: [
            { handle: 'Coach Devon · XPLOC', crest: 'CITIZEN #002 · STAFF COUNCIL', founder: true, body: 'Parents notice immediately when a program runs every day with real accountability vs. casual drop-in chaos.' }
          ]
        },
        {
          id: 'post-hardware-discipline',
          metaEn: 'DISPATCH 03 · SILICON & EDGE DISCIPLINE',
          metaJa: '論考 03 · ハードウェアと在庫規律',
          date: '2026-12-24 · 3 MIN READ',
          titleEn: 'Zero Blind Inventory: Why Hardware Should Never Precede Software Proof',
          titleJa: '在庫リスクゼロの鉄則：なぜソフトウェア実証より先にハードを量産してはいけないのか',
          paragraphsEn: [
            'Hardware graveyards are filled with founders who ordered five thousand custom boards before proving a daily operational bottleneck existed.',
            'Because we operate live venue stations every week, we have an unfair advantage: we prove the workflow in pure software first, measure exact latency and telemetry requirements under real match load, and only then graduate proven bottlenecks into signed inline firmware, FPGA logic, and small-batch custom PCBs.'
          ],
          paragraphsJa: [
            'ハードウェア企業の墓場には、毎日の現場ニーズを証明する前に数千枚の専用基板を発注してしまった事例が並んでいます。',
            '私たちには毎週稼働する実拠点があります。まず純粋なソフトウェアで運用を回し、実負荷の下で遅延と計測要件を特定してから、本当に必要な箇所だけを署名付きファームウェアや小ロット専用PCBへ昇華させます。'
          ],
          seedComments: [
            { handle: 'Kazz // Founder', crest: 'CITIZEN #001 · ARCHITECT', founder: true, body: 'Software proves demand; custom silicon locks the moat once unit economics are already clear.' }
          ]
        },
        {
          id: 'post-honest-capital',
          metaEn: 'DISPATCH 04 · CAPITAL & GOOD FAITH',
          metaJa: '論考 04 · 誠実な初期資本設計',
          date: '2026-12-24 · 4 MIN READ',
          titleEn: 'Clearing the Deck First: Why Honest Early-Stage Math Beats Inflated Pitch Theater',
          titleJa: 'まず足元を澄ませる：誇張されたピッチ劇よりも正直な初期資本計算が強い理由',
          paragraphsEn: [
            'Early-stage fundraising has developed a bad habit of theater: founders invent eight-figure valuations on empty decks while quietly fighting personal credit drag behind the curtain.',
            'When you invite friends, family, and early believers into your corner, radical honesty is the only foundation that ages well. Clearing $2,500 of existing credit drag with 100% ring-fenced receipts, funding live AI compute transparently at $250-$500/month, and indexing Round 2 strictly to real Month-1 revenue growth keeps incentives aligned on day one and year five.'
          ],
          paragraphsJa: [
            '初期の資金調達には「劇場型」の悪癖があります。裏で個人の財務ノイズを抱えたまま、実体のないスライドに数十億円の評価額を並べるやり方です。',
            '身近な支援者を招き入れるなら、徹底した透明性だけが5年後も信頼を守ります。初期$2,500を100%負債整理に限定して領収を開示し、AI計算資源を実費ベースで積み上げ、第2ラウンドを初月比の売上成長に完全連動させる。これが私たちの誠実さの形です。'
          ],
          seedComments: [
            { handle: 'Alex K. · Early Supporter', crest: 'CITIZEN #007 · COHORT I', founder: false, body: 'Seeing exact dollar ring-fencing and revenue-indexed R2 math instead of buzzwords is genuinely refreshing.' }
          ]
        }
      ];

export const DEFAULT_SEED_VOUCHES = [
        { role: 'Systems Architect', name: 'N3XUS Telemetry Audit', body: 'Rare full-stack command from isolated multi-agent harnesses down to local binary replay parsing and custom firmware.', hash: '0x8F4A·C91E' },
        { role: 'Protector', name: 'XPLOC Program Snapshot', body: 'Builds high-output systems that put long-term human development and clean verification ahead of quick shortcuts.', hash: '0x3D12·A70B' }
      ];

# 量化 MCP 付費市場：國內外現況（2026-12）

研究日期：2026-12-16。公開資料整理，非投資建議。所有價格/客戶數以來源頁面為準；平台政策與價格變動快，落地前要再核。

## 0. 結論先行

1. **「量化 MCP」不是一個成熟嘅獨立付費市場；真正收到錢嘅係「金融數據 + 企業/機構 + 平台分發」。**
   國外：FactSet、LSEG、S&P/Kensho、Bloomberg、Moody's 等以企業訂閱提供 MCP；自助式數據（Financial Datasets、Alpha Vantage、FMP、Massive、Glassnode x402）用月費/按次收費；量化研究/審計只係上面一層好薄嘅 layer（Mnemos、Strategy Arena、backtest-audit-kit、Apify actor）。
2. **國內：付費主要係機構數據（Wind / Choice / iFinD / Tushare Pro / 恒生聚源 / 財匯 / 盈米）＋平台分發（阿里雲百煉、騰訊 WorkBuddy/SkillHub、火山、百度、螞蟻）＋券商免費 Skills 做獲客。**
   散戶量化 MCP 大量免費/開源（AkShare、Qlib、ashare-mcp、stock-data-mcp、mcp-eastmoney…）；**「量化研究/策略審計」作為獨立付費 MCP 在國內幾乎未成形**。
3. **純「量化 MCP 付費市場」冇可靠公開市場規模。** 坊間中國 MCP 市場報告由百萬美元到數十億美元都有，口徑混亂、多為報告販賣；唔應該用嚟做決策。可用嘅硬證據係：產品價格表、付費客戶數、平台收費模式、目錄收錄數。
4. **對 Quant Graveyard：唔好做數據供應商，亦唔好做「量化 MCP」泛品類；做「數據上面嘅決策層」——Pre-Flight Audit（backtest / prop eval / strategy purchase），國外先，國內做 B2B/白標或先唔做。**

---

## 1. 國外市場

### 1.1 企業級金融數據 MCP（真正嘅大錢）

主要玩家：FactSet、S&P Global（Kensho）、LSEG、Moody's、Bloomberg、Morningstar/PitchBook、MSCI、Dun & Bradstreet、Verisk。

特徵：
- 只賣俾**現有訂閱客戶/機構**；企業協議、多年期、按座位/授權；AI 消耗定價仍在發明中。
- 每次 agent call 要對照客戶 entitlement；Bloomberg 以 per-request entitlement check 最嚴；FactSet/LSEG 用現有 license。
- 採用數據（公開披露）：FactSet **650+ clients engaged on MCP（2026-08-31）**，API call volume 季度 **7x**，AI 至少佔 Q4 新 ASV **10%**；LSEG **top 50 數據客戶 2/3+ 已連接 MCP**，MCP consumption 季度 **5x**；S&P **500+ customers**；Moody's **100+ connections**；Bloomberg 未披露。[lowob](https://lowob.com/research/the-financial-data-providers-your-agents-can-call-today/)
- 市場背景：2025 年金融市場數據行業收入 **$49.2B**；Bloomberg terminal 約 **$32K/年**、約 325,000 台。[Orange Collective memo](https://beta.orangecollective.vc/memos/financial-datasets)

**意義**：呢層係「授權數據 + 企業分發」；唔係初創可以正面打。但佢哋只服務現有訂閱者，留低「無 enterprise license 的 agent / 中小 fund / 個人」市場。

### 1.2 自助式 / agent-native 數據（付費增長最快）

| 產品 | 收費 | 證據/備註 |
|---|---|---|
| **Financial Datasets**（YC S26） | **$0.01–$0.10 / request**，pay-as-you-go，無座位費 | 上線 10 週有 **3,000+ paying agents**、1,000+ 客戶、每日百萬 request；professional investors 最大 segment；gross margin >70%；MCP + REST + webhooks；**未上 Anthropic/OpenAI/Google connector directories**（distribution 係瓶頸）[memo](https://beta.orangecollective.vc/memos/financial-datasets) |
| **Glassnode** | x402：**$0.05/metric**、**$0.01/metadata**，USDC on Base，無 API key/訂閱，trailing 2-week window | 付費 on-chain 數據；[Glassnode](https://research.glassnode.com/agentic-payments-glassnode-data-for-your-ai-agent/) |
| **Alpha Vantage** | 免費 25 requests/day；**$49.99–$249.99/月** | 官方 MCP；TANDIU 實測可達；[lowob](https://lowob.com/research/the-financial-data-providers-your-agents-can-call-today/) |
| **Financial Modeling Prep** | 免費 250 calls/day；**$19 / $49 / $99 月**（年繳） | 官方 MCP；顯示/轉售要另購 license |
| **Massive（前 Polygon.io）** | 免費 5 calls/min；Stocks Advanced **$199/月** | 個人 plan 只限個人用途 |
| **EODHD / Twelve Data / Finnhub** | 免費額度 + 月費 | 官方 MCP；商業 display 要查條款 |
| **FRED** | 免費 | Claude directory 官方 connector |
| **o11.ai** | 一個 hosted MCP gateway：**5,000+ paid tools**；作者可賣月/年訂閱（Stripe）或 **per-tool-call USDC on Base（x402）**；o11 listing 抽 **3%**；另有 MCPize 抽 20% | 付費 MCP marketplace / gateway；agents 可搜 catalog、睇價、設 spending limit。[o11 gateway](https://o11.ai/mcp-gateway) · [pricing guide](https://o11.ai/blog/charge-for-mcp-server) |
| **Apify** | 免費/Starter/Scale/Business；例如 `us-stock-etf-quant-signal-mcp` **$19 / $199 / $999 月**；Apify 約 10 萬客戶、每月分給創作者約 $2M；已接 x402 | 量化訊號/研究 MCP 有人上架，但 MAU 仍很低（該 actor 顯示 MAU 1）；[pricing](https://apify.com/mcp_collector/us-stock-etf-quant-signal-mcp/pricing) |

**意義**：Agent 真係會買數據；Financial Datasets 係最強證據（3,000+ paying agents、$0.01/request）。但呢個係**數據**，唔係「研究/審計」；而且 distribution 係目錄/平台，唔係單靠上架。

### 1.3 量化研究 / 審計 / 決策層（我哋嘅直接賽道）

| 產品 | 收費 | 性質 |
|---|---|---|
| **Mnemos — Strategy Graveyard** | 1 credit = **0.001 USDC**；check **5 credits（$0.005）**；search 3；trial/family 2；**100 free credits**；最低增值 **$5**（5,000 credits）；x402 或信用卡 | 70,311 trials / 1,587 markets / 7,911 families；「呢個 idea 有冇試過？」lookup；MCP/REST/A2A；官方 registry + Glama A4.4。[mnemos.uk](https://mnemos.uk/) |
| **Strategy Arena** | **€9 / audit dossier**；free judge / free Lab；credits €9 起 | 策略審計（TradingView export / Pine）；非 MCP；[features](https://strategyarena.io/en/features) |
| **backtest-audit-kit** | **¥199 / $29**，查不出可重現問題不收錢 | 個人 backtest audit 服務；[PyPI](https://pypi.org/project/backtest-audit-kit/) |
| **Apify — Backtest Overfitting Audit for AI Agents** | **$80 / 1,000 results** | 直接向 agent 賣 backtest audit；MAU 1（早期）；[Apify](https://apify.com/talcoe/backtest-auditor-ai-agents/pricing) |
| **tradeodds-mcp** | Pro **$29/月**、Power **$99/月**、Quant **$299/月** | 數據/量化分析 MCP 的分層訂閱例子；[npm](https://www.npmjs.com/package/tradeodds-mcp) |
| **Quantpedia** | **$299–$1,199** 訂閱（900+ strategies） | curated strategy database；非 MCP；[pricing](https://quantpedia.com/pricing/) |
| **QuantGPT / AlphaAssay / backtest-reality-check / Varrd / grader / Praxis / Rule Trade / AlgoRover / Helvetic / TextToQuant / Noon Barbari** | 多數免費/早期；少量收費 | Glama / MCP directory 上嘅 adjacent quant MCP；賽道開始擠，但多數未見規模化收入 |

**結論**：國外「量化研究/審計」已有付費案例（€9–$29、$80/1k、Mnemos $0.005/check），但**直接「量化 MCP 付費」仍然好薄、好散、好早期**；真正大錢係金融數據/企業。

---

## 2. 國內市場

### 2.1 機構金融數據（付費主力）

| 產品 | 收費/模式 | 備註 |
|---|---|---|
| **Wind（萬得）** | 機構 terminal / API，企業報價（通常遠高於個人工具） | A股/債/基金/宏觀/衍生品；機構標配；WindClaw / AIFin Market / Wind Alice；第三方 Wind-MCP 經 WindPy |
| **同花順 iFinD** | 第三方整理：個人約 **¥6,800/年**、機構 **¥16萬起/年**（以官方報價為準） | 官方 MCP/API；TANDIU 收錄 Streamable HTTP + API Key；[TANDIU](https://tandiuai.cn/open-mcp) |
| **東方財富 Choice** | 機構 terminal/API 付費 | 機構級數據；ClawBot Skill 免費引流 |
| **Tushare Pro** | 第三方整理：個人 **¥200/年（2000 積分）**；機構商務洽談 | A股為主、15 分鐘延遲；數據質量較高；免費增值/積分 |
| **恒生聚源 數據地圖 MCP** | 企業/靈活計費（「三種範式」、綜合版/標準版/接口版；450+ 接口） | 入駐阿里雲雲市場、百煉 MCP 廣場、點金 FinX；騰訊 WorkBuddy、SkillHub、ADP 精選；[官網](https://website.gildata.com/products/datamap) · [東方財富報導](https://finance.eastmoney.com/a/202607283823761874.html) |
| **財匯金融數據** | 積分；境內手機號 + API Key；跨境不穩定 | TANDIU 收錄；官方 MCP |
| **盈米基金 MCP** | 訂閱版（三大場景）+ 免費試用額度，用完按小時按量；接入阿里雲百煉 One Key MCP | 69 個 MCP 工具 + 16 個技能；組合回測/蒙特卡洛；[盈米](https://yingmi.cn/archives/967) |
| **聚寬 JoinQuant / 米筐 RiceQuant** | JQData 訂閱 / rqdatac（免費註冊可用） | 量化數據/回測；第三方整理；非官方 MCP 為主 |
| **中金點睛 / 券商研究 Skill** | 機構付費 / 免費引流 | 中金点睛機構付費；券商 Skills 多數免費（見下） |

**國內量化數據格局**：機構（Wind / Choice / iFinD / 恒生聚源 / 財匯 / Tushare Pro）收費；**個人/散戶層大量免費**：AkShare、Baostock、Qlib、ashare-mcp、stock-data-mcp、china-stock-mcp、astock-mcp-server、mcp-eastmoney、cn-financial-mcp、akshare-one-mcp、FQGate-agent（AGPL 免費）、Wudao（免費額度）…（[awesome-finai-tools-zn](https://github.com/lj22503/awesome-finai-tools-zn)，2026-12-15 更新）。

### 2.2 平台 / 分發：國內 MCP 商業化主要靠「平台過路費」

- **阿里雲百煉 MCP 廣場**：2026-07 約 **184 個服務**；收費 = **託管費（按 MCP Server 實例/月）+ 網關調用費 + 算力綁定**；多數免費層 + 超額計費。有創業公司反映「接了淘寶 MCP + 微信 MCP，月底賬單多了筆過路費」。[今日頭條](https://www.toutiao.com/article/7661818343011140138/)
- **騰訊 WorkBuddy / SkillHub / ADP**：WorkBuddy 金融版（2026-09）80+ 金融專家/專家團、100+ 金融機構；恒生聚源 MCP 消耗 WorkBuddy 積分，個人版/企業版按用量。[騰訊雲文章](https://cloud.tencent.cn/developer/article/2774262)
- **火山引擎、百度千帆、華為雲、螞蟻百寶箱/支付寶、ModelScope、Dify、Coze、OpenClaw、千問、華為小藝**：都係 Skill/MCP 分發渠道；支付用支付寶/微信支付/平台積分/企業合約，**唔係 USDC/x402 主流**。
- **TANDIU 實測（2026-12-16）**：中美官方 MCP 49 條（中國 19、美國 27、其他 3）；金融與市場數據 4 條（財匯、Plaid、Alpha Vantage、同花順 iFinD）；存在跨境阻斷 2 條（Google Maps、Hugging Face）、不穩定 1 條（財匯）。國內平台多要求境內手機號/實名/企業主體；美國服務多數可達，但付款/合規另計。[TANDIU](https://tandiuai.cn/open-mcp)
- **值得買「海納」MCP**：三種收費模式——① 按調用次數（部分精品數據）；② 數據服務收入（管理層認為未來主流，B 端更大）；③ 基於脫敏 query 關鍵詞的營銷/數據分析衍生收入。[中國金融信息網](https://www.cnfin.com/announ/detail/index.html?id=830657498182&code=300785&dannoun=lcdetail&announ=lc)
- **AI 應用協同創新平台（手機端）**：支持按次調用收費、原生廣告、APP 引流、T+1 收益分成。[今日頭條](https://www.toutiao.com/article/7584715384364794419/)

### 2.3 國內量化研究 / 審計：幾乎空白，但唔等於有付費需求

- 券商/機構大量上線 **免費 Skills**（廣發、東方財富、國泰海通、華泰、中金、國信、中信建投、興業、銀河、國投、東吳等；2026-09 已有 11 家券商 54 個 Skills 上 WorkBuddy；銀河「星耀數智」系列累計下載 16 萬+；興業「知己管家」上線兩月 20 萬+ 客戶）。**券商 Skill 係獲客/服務，唔係直接賣 MCP**。[awesome-finai-tools-zn](https://github.com/lj22503/awesome-finai-tools-zn)
- **未見**類似 Mnemos「Strategy Graveyard」或 Strategy Arena 的國內付費「策略墓地/回測審計」MCP；有的係機構研究（中金點睛等）與免費投顧 Skill。
- 國內量化散戶主要付費意願在：**數據/終端（iFinD/Tushare/Choice/Wind）、課程/社群、券商服務、量化平台（聚寬/米筐/掘金）**；對「AI 策略審計」的付費習慣未建立。
- 合規：投資顧問/證券投資諮詢有牌照要求；金融數據有授權/轉售限制；廣告法/金融營銷限制；**「策略審計/回測審計」若被視為投資建議，風險高**；研究/教育定位、免責、境內主體、資料合規都要處理。
- 支付：**USDC/x402 在國內唔係主流**；需要支付寶/微信/企業對公/平台積分；發票、稅務、跨境結算。

---

## 3. 國內外對照

| 維度 | 國外 | 國內 |
|---|---|---|
| 付費主力 | 企業數據（FactSet/LSEG/S&P/Bloomberg/Moody's）＋自助式/agent data（Financial Datasets、FMP、Alpha Vantage、Glassnode、o11、Apify）＋少量 audit（Mnemos、Strategy Arena、backtest-audit-kit） | 機構數據（Wind/Choice/iFinD/Tushare Pro/恒生聚源/財匯/盈米）＋平台/券商 Skill 免費獲客 |
| 量化研究/審計付費 | 已有 €9–$29 / $80 per 1k / $0.005 per check 的收費；但市場細、早期 | 幾乎未成形；冇明顯直接同類；機構研究付費、散戶免費 |
| 支付 | x402/USDC、Stripe、prepaid credits、訂閱、marketplace 抽成（o11 3%、MCPize 20%） | 支付寶/微信/平台積分/企業合約/訂閱/按小時；USDC 非主流 |
| 分發 | connector directories（Claude/ChatGPT/Cursor）、o11、Apify、Glama、x402scan、AgentCash；**目錄係 bottleneck** | 阿里百煉、騰訊 WorkBuddy/SkillHub/ADP、火山、百度、華為、螞蟻、千問、Coze、OpenClaw；券商 SkillHub |
| 競爭 | 數據巨頭 + 一堆免費/早期量化 MCP；audit 有幾個 direct players | 免費開源數據 MCP 泛濫；券商 Skills 免費；數據商收費；audit 空白但付費習慣未驗證 |
| 對 Quant Graveyard | **首選市場**：audit/preflight + prop-firm + 英文 + x402/Stripe + agent directories | **暫唔好 direct-to-consumer micro-pay**；可 B2B/白標/合作，或先觀望 |

---

## 4. 付費模式：邊種收到錢？

**國外（2026 已見）：**
- 企業訂閱/多年期：FactSet、LSEG、S&P、Bloomberg、Moody's（現有 license；AI 消耗佔比仍細）。
- 自助式按量：Financial Datasets **$0.01–$0.10/request**；Glassnode **$0.05/metric**；x402 per-call。
- 月費/credits：Alpha Vantage、FMP、Massive、Apify actors（$19–$999/月）、o11/Apify、Mnemos（$5 min prepaid）。
- 按次 marketplace：o11 抽 3%、MCPize 抽 20%；x402 直付。
- 服務式：backtest-audit-kit $29、Strategy Arena €9、Fiverr $15；consulting/custom。
- **注意**：x402 真實外部需求細且集中（有開發者觀察約 $28K/day；最強 data seller 約 $940/月；好多 flat API ≈ $0）；唔好將 x402 headline 當成市場規模。

**國內：**
- 企業/機構合約：Wind、Choice、iFinD、恒生聚源、財匯、盈米（部分「聯繫銷售」）。
- 平台託管 + 調用 + 算力/積分：百煉、WorkBuddy、火山等；創業公司被收「過路費」。
- 訂閱/積分：iFinD 個人年費、Tushare Pro 積分、盈米訂閱 + 超額按小時。
- 免費獲客：券商 Skills、東方財富 ClawBot、同花順問財 SkillHub、華泰 AI 漲樂（限時免費）。
- 廣告/衍生：值得買「海納」query 數據營銷；手機端平台原生廣告/引流分成。
- **未見**成熟的「按次 USDC」或「量化 audit 按次」市場。

---

## 5. 對 Quant Graveyard 的含義

### 5.1 唔好做嘅

- **唔好做金融數據供應商**：對面係 FactSet/LSEG/Bloomberg/Wind/iFinD/恒生聚源/Financial Datasets；資本、授權、數據覆蓋都唔夠。
- **唔好做「量化 MCP」泛品類**：免費開源 A 股 MCP、券商免費 Skills、數據商低價 API 會淹沒你；「量化 MCP」唔係一個可收費嘅 category。
- **唔好一開始做國內 direct-to-consumer 微付費**：支付（USDC 非主流）、合規（投顧/數據/廣告）、免費競爭、券商 Skill 免費；「策略審計」付費習慣未驗證；跨境 host 不穩。
- **唔好賣「失敗地圖」/「all failures」**：資訊唔值錢；值錢係 decision/audit + 證據 + 計算；地圖係 evidence layer。

### 5.2 應該做嘅

1. **國外先：數據上面嘅 decision layer — Pre-Flight Audit**
   - Prop Eval Pre-Flight（P(過關)/P(爆)/median days/expected eval loss/rule violations/must-fix）；
   - Backtest Lie Detector（deflated Sharpe/PBO/cost/sample/look-ahead risk）；
   - Strategy/Data Purchase Due Diligence；
   - 定價：人類 **$9.90–$19**（對比 eval fee $49–$199、策略 $59–$299）；agent **$0.99–$2.99**；免費 `risk_scan` 做入口；
   - 賣點：**「唔好俾 $199 eval fee / $59 策略 / 3 個月時間去試一個已知死法」**；
   - 證據：Mnemos 證明 lookup 可收費；Strategy Arena €9、backtest-audit-kit $29、Apify $80/1k 證明 audit 有人賣；Financial Datasets 證明 agent 會按次買數據；但 audit 市場仍早期，要用 10 個 beta 驗證。

2. **Distribution：目錄/平台 + operator**
   - Orange Collective 觀察：Anthropic/OpenAI/Google 三個 connector directories 都列 FactSet、S&P、LSEG、PitchBook、Daloopa；**Financial Datasets 未上**——distribution 係 chokepoint；
   - 對我們：Claude Connectors directory（Suggested Connectors）、Claude Code/Cursor skills/plugins、Cursor Directory、o11/Apify、Glama、官方 registry；operator/reseller（wholesale/white-label）。

3. **國內：只做低成本實驗 / B2B，唔好燒錢**
   - 可試：把 audit 引擎做成 **B2B API/白標** 賣給券商/量化社群/教育平台（RMB/企業合約）；或上阿里百煉/騰訊 WorkBuddy 做 **免費 Skill/工具** 引流，再線下轉化；
   - 需本地主體、備案/合規、RMB 收款、中文內容、A 股/期貨數據（或客戶自帶數據）；**prop-firm/Topstep 角度在國內受眾較窄**；
   - **結論：現階段優先國外；國內以合作/觀察為主，唔做 direct paid MCP。**

### 5.3 定價對照（給自己嘅 anchor）

- 數據：Financial Datasets $0.01–$0.10/request；Glassnode $0.05/metric；iFinD ¥6,800/年（個人）；Tushare Pro ¥200/年（個人）；恒生聚源/盈米企業報價。
- 研究/審計：Mnemos $0.005/check（$5 min）；Strategy Arena €9；backtest-audit-kit $29；Apify audit $80/1k；Quantpedia $299–$1,199。
- 我們：**audit $9.90–$19**（人類）/ **$0.99–$2.99**（agent），唔好再賣 $0.03；免費 `risk_scan` 做入口。

---

## 6. 30 日驗證計劃

1. **10 個 paid beta audits**（$9.90 或免費換 testimonial）：目標 prop eval / backtest / 策略購買；每個 1 頁 report；量度：決策有冇改變、有冇慳錢、agent 會唔會引用、會唔會再買。
2. **做 `Prop Eval Pre-Flight` 計算引擎**：input firm/account/plan/trades；public firm rules + bootstrap/Monte Carlo；唔用 live/forward/current 策略；output P(pass)/P(blow)/median days/expected loss/must-fix。
3. **上目錄/平台**：official MCP Registry（已有）、Glama（已有）、o11/Apify、Cursor Directory、Claude Code skill、Claude connectors（如 paid plan）、awesome-quant-skills/fin-skills；量度 installs/recommendation rate。
4. **國內低成本測試**：只用一個免費 Skill/工具上阿里百煉或 WorkBuddy，觀察 query/使用；唔投廣告、唔做 USDC、唔開公司；有 B2B 詢單才深入。
5. **Go/No-Go**：30 日內有 3–5 個真實付費 + 2–3 個「本來會輸，現在冇」故事 → 加碼國外；否則返去改產品，唔好加廣告預算。

---

## 7. 主要來源

- 國際市場/企業數據：https://lowob.com/research/the-financial-data-providers-your-agents-can-call-today/
- Financial Datasets / agent data 市場：https://beta.orangecollective.vc/memos/financial-datasets
- o11 paid MCP gateway / 收費方式：https://o11.ai/mcp-gateway · https://o11.ai/blog/charge-for-mcp-server
- Glassnode x402：https://research.glassnode.com/agentic-payments-glassnode-data-for-your-ai-agent/
- 中國金融 AI 工具全景（55 tools / 券商 Skills）：https://github.com/lj22503/awesome-finai-tools-zn
- 中美大廠 MCP 接入/計費/跨境（2026-12-16）：https://tandiuai.cn/open-mcp
- 恒生聚源 數據地圖 MCP：https://website.gildata.com/products/datamap · https://finance.eastmoney.com/a/202607283823761874.html
- 恒生聚源 × WorkBuddy 積分：https://cloud.tencent.cn/developer/article/2774262
- 盈米 MCP 訂閱版：https://yingmi.cn/archives/967
- 阿里百煉 MCP 過路費：https://www.toutiao.com/article/7661818343011140138/
- 值得買「海納」MCP 收費：https://www.cnfin.com/announ/detail/index.html?id=830657498182&code=300785&dannoun=lcdetail&announ=lc
- 手機端 MCP 平台分賬：https://www.toutiao.com/article/7584715384364794419/
- 直接同類/鄰近：https://mnemos.uk/ · https://strategyarena.io/en/features · https://pypi.org/project/backtest-audit-kit/ · https://apify.com/talcoe/backtest-auditor-ai-agents/pricing · https://quantpedia.com/pricing/
- 量化訊號 MCP 定價：https://apify.com/mcp_collector/us-stock-etf-quant-signal-mcp/pricing · https://www.npmjs.com/package/tradeodds-mcp

<div align="center">

# 📅 中国农历 · 节日 · 节气 · 历象 · 民俗日历（ICS）

**开箱即用的标准 RFC 5545 `.ics` 订阅日历集合，完整覆盖 `lunar-javascript` 全部历法与节庆体系**

<p>
  <img src="https://img.shields.io/badge/Lunar-v1.7.9-E84C3D?style=flat-square" alt="Lunar v1.7.9" />
  <img src="https://img.shields.io/badge/Calendars-16%20Feeds-2F80ED?style=flat-square" alt="16 Feeds" />
  <img src="https://img.shields.io/badge/Coverage-2000--2050-27AE60?style=flat-square" alt="2000-2050" />
  <img src="https://img.shields.io/badge/Standard-RFC%205545%20%2F%207986-8E44AD?style=flat-square" alt="RFC 5545" />
  <img src="https://img.shields.io/badge/Node.js-Zero%20Dependencies-F2994A?style=flat-square" alt="Zero Dependencies" />
  <a href="https://github.com/uclort/calendar/actions/workflows/auto-update.yml"><img src="https://img.shields.io/github/actions/workflow/status/uclort/calendar/auto-update.yml?label=Auto%20Sync&style=flat-square" alt="Auto Sync" /></a>
</p>

<p>
  <a href="#-日历订阅列表">📡 日历订阅</a> ·
  <a href="#-订阅与提醒指南">📱 订阅指南</a> ·
  <a href="#-本地生成与自定义">🛠️ 生成脚本</a> ·
  <a href="#-模块调用">📦 模块调用</a> ·
  <a href="#-自动更新与数据源同步">🔄 自动更新</a>
</p>

</div>

---

## ✨ 特性一览

- **全品类覆盖**：基于 [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript) `v1.7.9`，共提供 **16 套独立 `.ics` 日历**，涵盖公农历节日、国务院法定放假与调休、二十四节气（附交节精确时刻）、七十二候、三伏数九、月相、十二星座、老黄历宜忌、佛历与道历。
- **严格符合标准**：遵循 RFC 5545 / RFC 7986 规范（`CRLF` 行尾、UTF-8 字节安全折行 ≤ 75 octets、开区间 `DTEND`、标准 UTC `DTSTAMP`、`REFRESH-INTERVAL` 订阅刷新周期）。
- **稳定确定性 UID**：所有事件基于类型、日期、标题生成确定性哈希 `UID`，重复生成 100% 幂等，日历客户端增量更新不抖动、不产生重复日程。
- **默认静默无打扰**：默认不包含 `VALARM` 提醒块；同时提供 `--mute-alerts` 开关，可按需注入 RFC 9074 / Apple `ACTION:NONE` 静音标记。
- **零外部依赖**：生成脚本仅依赖 Node.js 原生内置模块，支持自定义年份区间、按需挑选日历类型、自定义刷新周期与详情级别。

---

## 📡 日历订阅列表

> 💡 **快速订阅**：复制下方表格中的「订阅地址」，粘贴到 iOS / macOS「日历」、Google Calendar 或 Outlook 的「通过 URL 订阅」即可（也可将 `https://` 替换为 `webcal://` 在 Apple 设备中直接唤起日历 App）。

### 🗂️ 综合汇总

| 日历 | 内容说明 | 覆盖年份 | 事件数 / 大小 | 订阅地址 |
| :--- | :--- | :---: | :---: | :--- |
| **汇总日历** | 农历 + 公农历节日及补充 + 二十四节气 + 法定节假日与调休 | 2000–2050 | 32,048 条 · 5.67 MB | [calendar.ics](https://raw.githubusercontent.com/uclort/calendar/main/calendar.ics) |

### 🏮 基础历法与节假日

| 日历 | 内容说明 | 覆盖年份 | 事件数 / 大小 | 订阅地址 |
| :--- | :--- | :---: | :---: | :--- |
| **中国农历** | 每日农历日期，自动适配闰月显示 | 2000–2050 | 18,628 条 · 3.20 MB | [lunar.ics](https://raw.githubusercontent.com/uclort/calendar/main/lunar.ics) |
| **法定节假日与调休** | 国务院公布的法定放假 `(休)` 与调休上班 `(班)` 安排 | 2001–2027 | 894 条 · 206.9 KB | [holidays.ics](https://raw.githubusercontent.com/uclort/calendar/main/holidays.ics) |
| **公历节日** | 元旦、劳动节、国庆节、母亲节、父亲节、感恩节、圣诞节等 | 2000–2050 | 1,224 条 · 216.2 KB | [solarFestivals.ics](https://raw.githubusercontent.com/uclort/calendar/main/solarFestivals.ics) |
| **公历节日(补充)** | 世界抗癌日、世界地球日、香港回归纪念日等 158 种纪念日 | 2000–2050 | 8,058 条 · 1.45 MB | [solarOtherFestivals.ics](https://raw.githubusercontent.com/uclort/calendar/main/solarOtherFestivals.ics) |
| **农历节日** | 腊八、除夕、春节、元宵、龙头、端午、七夕、中秋、重阳 | 2000–2050 | 459 条 · 79.8 KB | [lunarFestivals.ics](https://raw.githubusercontent.com/uclort/calendar/main/lunarFestivals.ics) |
| **农历节日(补充)** | 寒食、上巳、中元、寒衣、下元、祭灶等 31 种传统民俗节 | 2000–2050 | 1,561 条 · 272.3 KB | [lunarOtherFestivals.ics](https://raw.githubusercontent.com/uclort/calendar/main/lunarOtherFestivals.ics) |

### 🌿 节气、物候与天文历象

| 日历 | 内容说明 | 覆盖年份 | 事件数 / 大小 | 订阅地址 |
| :--- | :--- | :---: | :---: | :--- |
| **二十四节气** | 十二节 + 十二气，事件详情附**精确到秒的交节时刻** | 2000–2050 | 1,224 条 · 266.8 KB | [jieQi.ics](https://raw.githubusercontent.com/uclort/calendar/main/jieQi.ics) |
| **七十二候** | 二十四节气对应的七十二物候切换首日（如「小寒 初候：雁北乡」） | 2000–2050 | 3,672 条 · 906.0 KB | [wuHou.ics](https://raw.githubusercontent.com/uclort/calendar/main/wuHou.ics) |
| **三伏与数九** | 每年初伏、中伏、末伏及一九至九九首日（每年 12 天） | 2000–2050 | 612 条 · 125.8 KB | [fuAndShuJiu.ics](https://raw.githubusercontent.com/uclort/calendar/main/fuAndShuJiu.ics) |
| **月相变化** | 朔（新月）、上弦月、望（满月）、下弦月主要月相节点 | 2000–2050 | 2,523 条 · 604.6 KB | [yueXiang.ics](https://raw.githubusercontent.com/uclort/calendar/main/yueXiang.ics) |
| **十二星座** | 每年十二星座换座起始日（太阳入座日） | 2000–2050 | 612 条 · 134.8 KB | [xingZuo.ics](https://raw.githubusercontent.com/uclort/calendar/main/xingZuo.ics) |

### ☯️ 传统黄历与宗教历法

| 日历 | 内容说明 | 覆盖年份 | 事件数 / 大小 | 订阅地址 |
| :--- | :--- | :---: | :---: | :--- |
| **老黄历宜忌** | 每日建除值神、黄黑道吉凶，详情含干支生肖、宜忌、冲煞、纳音、星宿、彭祖百忌 | 2000–2050 | 18,628 条 · 10.50 MB | [huangLi.ics](https://raw.githubusercontent.com/uclort/calendar/main/huangLi.ics) |
| **佛历纪念日** | 释迦牟尼佛成道/出家/涅槃、观世音菩萨圣诞、阿弥陀佛圣诞等 | 2000–2050 | 1,479 条 · 343.8 KB | [fotoFestivals.ics](https://raw.githubusercontent.com/uclort/calendar/main/fotoFestivals.ics) |
| **佛历因果犯忌** | 佛历因果犯忌日与斋日（观音斋、十斋日、六斋日、朔望斋）说明 | 2000–2050 | 17,376 条 · 3.80 MB | [fotoTaboos.ics](https://raw.githubusercontent.com/uclort/calendar/main/fotoTaboos.ics) |
| **道历节日** | 三会日、三元日、八节日、五腊日、八会日及诸神圣诞（附典籍说明） | 2000–2050 | 9,064 条 · 1.82 MB | [taoFestivals.ics](https://raw.githubusercontent.com/uclort/calendar/main/taoFestivals.ics) |

---

## 📱 订阅与提醒指南

<details>
<summary><b>🍎 iOS / iPadOS 订阅步骤</b></summary>

1. 打开系统自带 **日历** App，点击底部 **「日历」**。
2. 点击左下角 **「添加日历」 → 「添加订阅日历」**。
3. 粘贴上方任意 `.ics` 链接，点击 **「订阅」** 并按需设置名称与颜色。
4. 如不需要该日历推送通知，回到日历列表点对应订阅右侧 **`ⓘ`**，**关闭「日程提醒」** → 点「完成」。

</details>

<details>
<summary><b>💻 macOS 日历订阅步骤</b></summary>

1. 打开系统自带 **日历** App。
2. 顶部菜单选择 **「文件」 → 「新建日历订阅…」**（快捷键 `⌥⌘S`）。
3. 粘贴 `.ics` 链接点击 **「订阅」**，建议位置选择 **iCloud** 以自动同步至 iPhone / iPad。
4. 如不需要该日历推送通知，在左侧日历列表右键该订阅 → **「显示简介」**（`⌘I`）→ **勾选「忽略提醒」** → 点「好」。

</details>

<details>
<summary><b>🌐 Google Calendar / Outlook 订阅步骤</b></summary>

- **Google Calendar**：网页端左侧「其他日历」旁点 **`+` → 「通过网址」**，粘贴 `.ics` 链接即可。
- **Outlook**：日历视图选择 **「添加日历」 → 「从 Internet 订阅」**，粘贴 `.ics` 链接即可。

> 若客户端对单个 `.ics` 体积较敏感（如部分老版本同步上限），可使用下方脚本通过 `-s 2025 -e 2030` 自行生成轻量年份区间版本。

</details>

> [!NOTE]
> **关于 Apple 日历上午 9:00 推送提醒的排查与静音指南**
> 本仓库默认生成的 `.ics` **不包含任何 `VALARM` 提醒**。如果订阅后依然收到每天上午 9:00 的推送，通常是因为 **iCloud 账户** 开启了全天日程默认提醒。可按以下两种方式彻底关闭（**注意：在日历列表里取消勾选复选框仅隐藏显示，不会关闭后台提醒**）：
>
> **方式一：仅针对单个订阅日历静音（推荐，不影响你自己的正常日程）**
>
> | 平台 | 操作路径 | 开关名称与方向 |
> | :--- | :--- | :--- |
> | **iOS / iPadOS** | 日历 App → 底部 **「日历」** → 点对应订阅右侧 **`ⓘ`（资料）** | **关闭「日程提醒」** → 点「完成」 |
> | **macOS** | 日历 App → 左侧列表右键对应订阅 → **「显示简介」**（`⌘I`） | **勾选「忽略提醒」** → 点「好」 |
>
> - iOS 与 macOS 的开关逻辑**方向相反**：iOS 是**关闭**「日程提醒」，macOS 是**勾选**「忽略提醒」；若订阅保存在 **iCloud** 下，任意一端设置后都会同步到同一 Apple 账户的其他设备。
> - 新建订阅时界面里的「移除提醒」（macOS 为「移除：提醒」）用于过滤 `.ics` 文件自带的 `VALARM`，本仓库默认不含 `VALARM`，故仅靠它无法屏蔽系统全局全天默认提醒，需以上表开关为准。
>
> **方式二：关闭账户级「全天日程」默认提醒**
> - **macOS**：日历 `设置 → 提醒` → 将顶部 **「账户」切换为 `iCloud`**（注意不要只看 `Mac` 本地账户）→ 将 **「全天日程」** 设为 **「无」**。
> - **iOS / iPadOS**：系统 `设置 → App → 日历 → 默认提醒时间 → 全天日程` → 设为 **「无」**（iOS 17 及以下为 `设置 → 日历`；iOS 不分账户下拉框，此处直接作用于包括 iCloud 在内的全部日历）。
>
> **两种方式的核心区别（该选哪一种？）**
>
> | 对比维度 | 方式一：单日历静音（关闭日程提醒 / 勾选忽略提醒） | 方式二：iCloud 设置里的「全天日程」默认提醒 |
> | :--- | :--- | :--- |
> | **本质作用** | **屏蔽该日历的所有通知**（无论提醒来自哪里） | **修改默认兜底规则**（未指定提醒的全天事件不再自动套用默认提醒） |
> | **影响范围** | **仅当前这一个订阅日历**，不影响「工作」「家庭」等其他日历 | **整个 iCloud 账户下的所有日历**（包括你自己在个人日历新建的全天日程） |
> | **优先级** | **最高**：开启静音后，即使 iCloud 开了全天默认提醒或源带 `VALARM` 也不会响 | 仅作为无 `VALARM` 全天事件的兜底规则，对已静音的单日历或自带 `VALARM` 的事件无效 |
> | **适用场景** | **推荐**：只想让农历/节日/黄历等订阅日历闭嘴，自己建的全天日程照常提醒 | 希望所有日历（含自己新建的全天日程）默认都不带提醒，需要时再手动加 |

---

## 🛠️ 本地生成与自定义

脚本 [generateLunar.js](./generateLunar.js) 基于 Node.js 原生内置模块与 [1.7.9/lunar.js](./1.7.9/lunar.js)，**无需 `npm install`**，克隆后即可直接运行。

### 快速开始

```bash
# 生成 2000–2050 年的全部 16 个日历到当前目录
node generateLunar.js

# 查看完整帮助信息
node generateLunar.js --help

# 查看所有内置日历配置与分组
node generateLunar.js --list
```

### 命令行参数速查

| 参数 | 简写 | 默认值 | 作用范围 | 一句话说明 |
| :--- | :---: | :---: | :--- | :--- |
| `--start <year>` | `-s` | `2000` | 全部生成日历 | 起始年份（支持 `1900`–`2200`） |
| `--end <year>` | `-e` | 动态 (`2050` 起) | 全部生成日历 | 结束年份（以 `2050` 为起点，距今 `≤ 10` 年时自动 `+10`） |
| `--types <list>` | `-t` | `all` | 输出文件集合 | 指定只生成哪些 `.ics` 文件，逗号分隔 |
| `--out <dir>` | `-o` | `.` | 全部生成文件 | 输出目录路径（不存在时自动创建） |
| `--ttl <duration>` | — | `P1W` | 全部日历文件头 | 客户端订阅建议刷新周期（ISO 8601） |
| `--mute-alerts` | — | 关闭 | 全部日历的所有事件 | 写入 Apple / RFC 9074 静音提醒块，防止套用系统默认提醒 |
| `--no-description` | — | 关闭 | 全部日历的所有事件 | 移除所有事件的 `DESCRIPTION` 详情字段以压缩体积 |
| `--lunar-detail` | — | 关闭 | `lunar.ics` 及 `calendar.ics` 的农历条目 | 为农历日期的 `DESCRIPTION` 附加干支纪年与生肖 |
| `--list` | — | — | 仅控制台输出 | 列出全部 16 个日历配置与分组，不生成文件 |
| `--help` | `-h` | — | 仅控制台输出 | 打印命令行帮助与示例，不生成文件 |

**可用的 `--types` 名称**：
`calendar` · `lunar` · `holidays` · `solarFestivals` · `solarOtherFestivals` · `lunarFestivals` · `lunarOtherFestivals` · `jieQi` · `wuHou` · `fuAndShuJiu` · `yueXiang` · `xingZuo` · `huangLi` · `fotoFestivals` · `fotoTaboos` · `taoFestivals`

---

### 参数详解（作用范围与加/不加的区别）

#### 1. `-s, --start <year>` / `-e, --end <year>`（年份区间）
- **作用范围**：本次生成的全部日历文件（注：`holidays.ics` 受限于国务院实际已公布数据，默认输出 `lunar.js` 内置及次年过渡补丁已涵盖的年份）。
- **不加（默认）**：起始年份为 **`2000`**，最远年份采用**滚动递增规则**——以 **`2050` 为起点**，当 `最远年份 - 当前年份 <= 10` 时自动自增 `10` 年：
  - `2026–2039` 年 → 生成至 **`2050`**
  - `2040–2049` 年（例如 2045 年）→ 自动生成至 **`2060`**
  - `2050–2059` 年（例如 2055 年）→ 自动生成至 **`2070`**
- **加上后**：覆盖默认滚动逻辑，仅生成指定区间（要求 `1900 <= start <= end <= 2200`）。例如 `-s 2025 -e 2030` 可将文件体积缩小约 **85%**，显著提升 Google Calendar / 老旧设备的订阅同步速度。

#### 2. `-t, --types <list>`（指定日历类型）
- **作用范围**：决定本次写入磁盘的 `.ics` 文件集合，同时脚本会按需跳过未选日历的计算以加快速度。
- **不加（默认）**：生成全部 **16 套**日历。
- **加上后**：只生成逗号分隔列表中指定的日历（传 `all` 等同于全部）；传入不存在的名称会直接报错并列出全部可用值。

#### 3. `-o, --out <dir>`（输出目录）
- **作用范围**：全部待生成的 `.ics` 文件保存路径。
- **不加（默认）**：直接输出到当前工作目录（`.`），会覆盖仓库根目录现有的 `.ics` 文件。
- **加上后**：输出到指定目录（如 `-o ./dist`，目录不存在会自动递归创建），不会覆盖仓库根目录已有文件，适合本地自建测试或导出自定义子集。

#### 4. `--ttl <duration>`（订阅刷新周期）
- **作用范围**：写入每个 `.ics` 文件头部的 `REFRESH-INTERVAL;VALUE=DURATION:<ttl>`（RFC 7986）和 `X-PUBLISHED-TTL:<ttl>`（Apple / Outlook 识别）。
- **不加（默认）**：默认 `P1W`（7 天），日历客户端按周拉取更新，节省流量且适合静态历法数据。
- **加上后**：按自定义 ISO 8601 周期建议客户端刷新（例如 `P1D` 每天、`PT12H` 每 12 小时、`P30D` 每 30 天）。实际刷新频率最终仍由各日历客户端策略决定。

#### 5. `--mute-alerts`（强制静音提醒）
- **含义**：用一段“空动作”提醒块占位，明确告诉 Apple 日历“该事件已主动设为无提醒”。
- **作用范围**：本次生成的所有日历中的**每一条 `VEVENT`**。
- **不加（默认）**：事件中**完全不写 `VALARM`**，文件更小、跨平台兼容性最好。但在 iOS / macOS 上，如果用户的 **iCloud 账户 → 默认提醒时间 → 全天日程** 不是「无」，系统会认为事件未配置提醒，从而自动补一条默认提醒（例如当天上午 9:00 弹通知）。
- **加上后**：每条事件都会额外写入 RFC 9074 / Apple Calendar 识别的静音块（`ACTION:NONE` + `X-APPLE-DEFAULT-ALARM:TRUE` + 哨兵时间 `19760401T005545Z`），用来阻止 Apple 日历套用全局全天默认提醒。
- **代价与建议**：每条事件会多出 7 行（约 180 字节），**文件体积接近翻倍**（如 `calendar.ics` 会从 ~5.7 MB 增至 ~11 MB），且主要对 Apple 生态有效；因此本仓库公开产物默认关闭，推荐优先在设备端关闭 iCloud 全天默认提醒或勾选“忽略提醒”，仅在需要给他人分发“免配置强制不响”的 Apple 专用日历时开启。

#### 6. `--no-description`（移除事件详情）
- **作用范围**：本次生成的所有日历中的所有事件（且优先级高于 `--lunar-detail`）。
- **不加（默认）**：有补充信息时写入 `DESCRIPTION` 字段，无信息时不写空字段。具体包含详情的日历有：
  - `jieQi.ics`：精确到秒的交节时刻（如 `交节时刻：2026-12-22 04:49:55`）
  - `holidays.ics`：放假/调休说明及对应节日日期
  - `wuHou.ics` / `fuAndShuJiu.ics` / `yueXiang.ics` / `xingZuo.ics`：历象简要说明
  - `huangLi.ics`：农历干支生肖、宜、忌、冲煞、纳音、二十八宿、彭祖百忌
  - `fotoFestivals.ics` / `fotoTaboos.ics` / `taoFestivals.ics`：佛诞/犯忌/斋日/道历节令典籍说明
- **加上后**：所有事件**一律不输出 `DESCRIPTION`**，仅保留标题（`SUMMARY`），文件更轻。
- **注意**：对 `lunar.ics`（未开 `--lunar-detail`）、`solarFestivals.ics`、`lunarFestivals.ics` 等原本无详情的日历无影响；但对 **`huangLi.ics`** 慎用（去掉 `DESCRIPTION` 后宜忌、冲煞等核心黄历内容都会消失，只剩建除值神标题）。

#### 7. `--lunar-detail`（农历附加干支生肖详情）
- **作用范围**：仅作用于包含每日农历数据的事件，即 **`lunar.ics`** 以及 **`calendar.ics` 中的农历条目**；不影响节日、节气、黄历等其他类型事件。
- **不加（默认）**：农历事件只有标题（如 `SUMMARY:冬月十三`），不写 `DESCRIPTION`，保证 1.8 万条每日农历体积精简（`lunar.ics` 约 3.20 MB）。
- **加上后**：每条农历事件会增加 `DESCRIPTION`，展示当日完整干支与生肖（例如 `乙巳年（蛇）戊子月 乙亥日`），`lunar.ics` 体积约增加 1 MB。
- **与 `--no-description` 冲突说明**：若两者同时传入，`--no-description` 优先生效，不会输出 `DESCRIPTION`。

#### 8. `--list` / `-h, --help`（辅助查询）
- **作用范围**：仅在终端打印信息并立即退出，**不会读取/写入任何 `.ics` 文件**。
- **区别**：`--list` 按分组列出全部 16 个日历的 `--types` 名称、日历名和内容简介；`--help` 打印完整参数用法与示例。

### 常用命令示例

```bash
# 1. 生成 2025–2030 年轻量版全部日历到 ./dist
node generateLunar.js -s 2025 -e 2030 -o ./dist

# 2. 只生成节气、法定调休与常用农历节日
node generateLunar.js -s 2025 -e 2028 -t jieQi,holidays,lunarFestivals -o ./dist

# 3. 生成老黄历、佛历纪念日、道历节日
node generateLunar.js -s 2026 -e 2027 -t huangLi,fotoFestivals,taoFestivals -o ./dist

# 4. 面向 Apple 日历：强制静音提醒 + 农历附加干支生肖详情
node generateLunar.js -s 2026 -e 2028 -t lunar,jieQi,holidays --mute-alerts --lunar-detail -o ./dist

# 5. 极致精简体积（去掉所有事件详情 DESCRIPTION）
node generateLunar.js -s 2025 -e 2030 --no-description -o ./dist
```

<details>
<summary><b>🔍 查看生成的 ICS 事件格式示例</b></summary>

**二十四节气 (`jieQi.ics`)**
```ics
BEGIN:VEVENT
UID:jq-20000106-b2ab21@uclort
DTSTAMP:20000106T000000Z
DTSTART;VALUE=DATE:20000106
DTEND;VALUE=DATE:20000107
SUMMARY:小寒
DESCRIPTION:交节时刻：2000-01-06 09:00:42
TRANSP:TRANSPARENT
END:VEVENT
```

**法定节假日与调休 (`holidays.ics`)**
```ics
BEGIN:VEVENT
UID:h-20271009-da22df@uclort
DTSTAMP:20271009T000000Z
DTSTART;VALUE=DATE:20271009
DTEND;VALUE=DATE:20271010
SUMMARY:国庆节 (班)
DESCRIPTION:法定调休上班：国庆节（2027-10-01）
TRANSP:TRANSPARENT
END:VEVENT
```

**老黄历宜忌 (`huangLi.ics`)**
```ics
BEGIN:VEVENT
UID:hl-20000101-a50ae2@uclort
DTSTAMP:20000101T000000Z
DTSTART;VALUE=DATE:20000101
DTEND;VALUE=DATE:20000102
SUMMARY:破日 · 司命（黄道吉）
DESCRIPTION:农历：冬月廿五 己卯年（兔）丙子月 戊午日\n宜：破屋、坏垣、祭祀、沐浴、馀事勿取\n忌：诸事不宜\n冲煞：冲(壬子)鼠 煞北｜纳音：天上火\n星宿：胃土彘（吉）｜彭祖：戊不受田田主不祥 午不苫盖屋主更张
TRANSP:TRANSPARENT
END:VEVENT
```

</details>

---

## 📦 模块调用

除命令行直接运行外，也可在其他 Node.js 项目中通过 `require` 编程式调用：

```js
const { generateAll, CALENDAR_CONFIGS } = require('./generateLunar.js')

const report = generateAll({
  startYear: 2025,                                          // 对应 --start
  endYear: 2030,                                            // 对应 --end
  types: ['jieQi', 'holidays', 'lunarFestivals', 'wuHou'],  // 对应 --types（传 null 表示全部）
  outDir: './dist',                                         // 对应 --out
  ttl: 'P1W',                                               // 对应 --ttl
  muteAlerts: false,                                        // 对应 --mute-alerts（true 时注入静音 VALARM）
  withDescription: true,                                    // false 对应 --no-description
  lunarDetail: false,                                       // 对应 --lunar-detail
})

console.log(report)
```

---

## 🔄 自动更新与数据源同步

本仓库已配置 GitHub Actions 工作流 [.github/workflows/auto-update.yml](./.github/workflows/auto-update.yml) 与同步脚本 [scripts/sync.js](./scripts/sync.js)，**每天北京时间 08:30 自动巡检**，同时支持在 Actions 页面点击 **Run workflow** 手动触发：

1. **监听 Lunar 上游发版**：检查 [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript/releases) 最新 Release；若有新版，自动下载并校验 `lunar.js`、更新 `LUNAR_VERSION` 并清理旧版本目录。
2. **抢跑同步次年法定节假日**：同时检查当前年与次年的国务院放假安排——若 `lunar.js` 尚未发版收录，会自动从 [NateScarlet/holiday-cn](https://github.com/NateScarlet/holiday-cn) 拉取 `<year>.json` 作为过渡补丁合入 `holidays.ics` 与 `calendar.ics`；待 `lunar-javascript` 正式收录后自动清理过渡补丁、回归单一上游源。
3. **最远年份自动滚动递增**：以 `2050` 为起点，当 `最远年份 - 当前年份 <= 10` 时自动自增 `10` 年（如 2040–2049 年自动扩展至 `2060`，2050–2059 年扩展至 `2070`）。
4. **自动校验与提交**：仅当上述任一项发生实际变化时，才重新生成全部 16 套 `.ics`、执行 RFC 5545 完整性校验、同步更新本 README 中的徽章与统计数字，并自动提交推送到 `main`。

本地也可直接手动执行同步检查：

```bash
# 仅预检上游是否有更新或年份需要递增（不修改任何文件）
node scripts/sync.js --dry-run

# 执行完整同步检查并在有更新时自动重新生成
node scripts/sync.js

# 强制重新生成并刷新 README 统计
node scripts/sync.js --force
```

---

<div align="center">

**核心历法算法由开源项目 [Lunar (6tail/lunar-javascript)](https://6tail.cn/calendar/api.html) 强力驱动，特此致谢 🙏**

</div>

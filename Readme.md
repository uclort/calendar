<div align="center">

# 📅 中国农历 · 节日 · 节气 · 历象 · 民俗日历（ICS）

**开箱即用的标准 RFC 5545 `.ics` 订阅日历集合，完整覆盖 `lunar-javascript` 全部历法与节庆体系**

<p>
  <img src="https://img.shields.io/badge/Lunar-v1.7.9-E84C3D?style=flat-square" alt="Lunar v1.7.9" />
  <img src="https://img.shields.io/badge/Calendars-16%20Feeds-2F80ED?style=flat-square" alt="16 Feeds" />
  <img src="https://img.shields.io/badge/Coverage-2000--2050-27AE60?style=flat-square" alt="2000-2050" />
  <img src="https://img.shields.io/badge/Standard-RFC%205545%20%2F%207986-8E44AD?style=flat-square" alt="RFC 5545" />
  <img src="https://img.shields.io/badge/Node.js-Zero%20Dependencies-F2994A?style=flat-square" alt="Zero Dependencies" />
</p>

<p>
  <a href="#-日历订阅列表">📡 日历订阅</a> ·
  <a href="#-订阅与提醒指南">📱 订阅指南</a> ·
  <a href="#-本地生成与自定义">🛠️ 生成脚本</a> ·
  <a href="#-模块调用">📦 模块调用</a> ·
  <a href="#-更新数据源">🔄 更新源库</a>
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
3. 粘贴上方任意 `.ics` 链接，点击 **「订阅」** 并按需设置名称与颜色即可。

</details>

<details>
<summary><b>💻 macOS 日历订阅步骤</b></summary>

1. 打开系统自带 **日历** App。
2. 顶部菜单选择 **「文件」 → 「新建日历订阅…」**（快捷键 `⌥⌘S`）。
3. 粘贴 `.ics` 链接点击 **「订阅」**，建议位置选择 **iCloud** 以自动同步至 iPhone / iPad，并可根据需要勾选 **「忽略提醒」**。

</details>

<details>
<summary><b>🌐 Google Calendar / Outlook 订阅步骤</b></summary>

- **Google Calendar**：网页端左侧「其他日历」旁点 **`+` → 「通过网址」**，粘贴 `.ics` 链接即可。
- **Outlook**：日历视图选择 **「添加日历」 → 「从 Internet 订阅」**，粘贴 `.ics` 链接即可。

> 若客户端对单个 `.ics` 体积较敏感（如部分老版本同步上限），可使用下方脚本通过 `-s 2025 -e 2030` 自行生成轻量年份区间版本。

</details>

> [!NOTE]
> **关于 Apple 日历上午 9:00 推送提醒的排查说明**
> 本仓库默认生成的 `.ics` **不包含任何 `VALARM` 提醒**。如果订阅后依然收到每天上午 9:00 的推送，通常是因为 **iCloud 账户** 开启了全局全天日程默认提醒：
> - **macOS**：打开日历 `设置 → 提醒`，将顶部 **「账户」切换为 `iCloud`**（注意不是 `Mac`），把 **「全天日程」** 设为 **「无」**；
> - **iOS**：前往 `设置 → App → 日历 → 默认提醒时间 → 全天日程`，设为 **「无」**；
> - **单日历静音**：在 macOS 侧边栏右键对应订阅日历 → **「显示简介」** → 勾选 **「忽略提醒」**（取消勾选日历复选框仅隐藏展示，不会关闭后台提醒）。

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

### 命令行参数

| 参数 | 简写 | 默认值 | 说明 |
| :--- | :---: | :---: | :--- |
| `--start <year>` | `-s` | `2000` | 起始年份（支持范围 `1900`–`2100`） |
| `--end <year>` | `-e` | `2050` | 结束年份（支持范围 `1900`–`2100`） |
| `--types <list>` | `-t` | `all` | 指定生成的日历名称，英文逗号分隔（见下方完整列表） |
| `--out <dir>` | `-o` | `.` | `.ics` 输出目录（不存在时自动递归创建） |
| `--ttl <duration>` | — | `P1W` | 订阅建议刷新周期，ISO 8601 格式（如 `P1D`、`P1W`、`PT12H`） |
| `--mute-alerts` | — | 关闭 | 注入 RFC 9074 / Apple `ACTION:NONE` 静音 `VALARM` 块 |
| `--no-description` | — | 关闭 | 不写入 `DESCRIPTION` 详情字段，极致压缩体积 |
| `--lunar-detail` | — | 关闭 | 在 `lunar.ics` 的 `DESCRIPTION` 中附加干支纪年与生肖 |
| `--list` | — | — | 列出所有可生成的日历配置与说明 |
| `--help` | `-h` | — | 显示命令行帮助信息 |

**可用的 `--types` 名称**：
`calendar` · `lunar` · `holidays` · `solarFestivals` · `solarOtherFestivals` · `lunarFestivals` · `lunarOtherFestivals` · `jieQi` · `wuHou` · `fuAndShuJiu` · `yueXiang` · `xingZuo` · `huangLi` · `fotoFestivals` · `fotoTaboos` · `taoFestivals`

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
  startYear: 2025,
  endYear: 2030,
  types: ['jieQi', 'holidays', 'lunarFestivals', 'wuHou'],
  outDir: './dist',
  ttl: 'P1W',
  muteAlerts: false,
  withDescription: true,
  lunarDetail: false,
})

console.log(report)
```

---

## 🔄 更新数据源

每年国务院公布下一年法定节假日安排后，可按以下 3 步同步最新 [lunar-javascript](https://github.com/6tail/lunar-javascript/releases)：

```bash
# 1. 拉取最新版本 lunar.js（将版本号替换为最新 Release）
mkdir -p 1.8.0
curl -fsSL https://raw.githubusercontent.com/6tail/lunar-javascript/v1.8.0/lunar.js -o 1.8.0/lunar.js

# 2. 修改 generateLunar.js 顶部的 LUNAR_VERSION = '1.8.0'

# 3. 重新生成（因 UID 确定性稳定，仅新增/修正的日期会产生 diff）
node generateLunar.js
```

---

<div align="center">

**核心历法算法由开源项目 [Lunar (6tail/lunar-javascript)](https://6tail.cn/calendar/api.html) 强力驱动，特此致谢 🙏**

</div>

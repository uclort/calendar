#!/usr/bin/env node
'use strict'

const fs = require('fs')
const path = require('path')

const ROOT_DIR = path.resolve(__dirname, '..')
const GENERATOR_PATH = path.join(ROOT_DIR, 'generateLunar.js')
const README_PATH = path.join(ROOT_DIR, 'Readme.md')
const HOLIDAYS_DIR = path.join(ROOT_DIR, 'holidays')

const LUNAR_RELEASE_API = 'https://api.github.com/repos/6tail/lunar-javascript/releases/latest'
const LUNAR_RAW_BASE = 'https://raw.githubusercontent.com/6tail/lunar-javascript'
const HOLIDAY_CN_RAW_BASE = 'https://raw.githubusercontent.com/NateScarlet/holiday-cn/master'

function parseArgs(argv) {
  return {
    dryRun: argv.includes('--dry-run'),
    force: argv.includes('--force'),
    nowYear: (() => {
      const idx = argv.indexOf('--mock-year')
      return idx >= 0 && argv[idx + 1] ? Number(argv[idx + 1]) : null
    })(),
  }
}

function buildHeaders(isGitHubApi = false) {
  const headers = {
    'User-Agent': 'uclort-calendar-auto-sync',
  }
  if (isGitHubApi) {
    headers.Accept = 'application/vnd.github+json'
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    }
  }
  return headers
}

async function fetchText(url, isGitHubApi = false) {
  const res = await fetch(url, { headers: buildHeaders(isGitHubApi) })
  return { status: res.status, ok: res.ok, text: await res.text() }
}

function readCurrentLunarVersion() {
  const code = fs.readFileSync(GENERATOR_PATH, 'utf8')
  const match = code.match(/const LUNAR_VERSION = '([^']+)'/)
  if (!match) {
    throw new Error('无法在 generateLunar.js 中解析 LUNAR_VERSION')
  }
  return match[1]
}

function readExistingEndYear() {
  const lunarIcsPath = path.join(ROOT_DIR, 'lunar.ics')
  if (!fs.existsSync(lunarIcsPath)) return null
  const stat = fs.statSync(lunarIcsPath)
  const readSize = Math.min(2048, stat.size)
  const fd = fs.openSync(lunarIcsPath, 'r')
  try {
    const buf = Buffer.alloc(readSize)
    fs.readSync(fd, buf, 0, readSize, stat.size - readSize)
    const tail = buf.toString('utf8')
    const matches = [...tail.matchAll(/DTSTART;VALUE=DATE:(\d{4})\d{4}/g)]
    if (matches.length === 0) return null
    return Number(matches[matches.length - 1][1])
  } finally {
    fs.closeSync(fd)
  }
}

function writeGitHubOutput(kv) {
  const outPath = process.env.GITHUB_OUTPUT
  if (!outPath) return
  const lines = Object.entries(kv).map(([k, v]) => `${k}=${String(v).replace(/\r?\n/g, ' ')}`)
  fs.appendFileSync(outPath, `${lines.join('\n')}\n`, 'utf8')
}

function loadFreshGenerator() {
  for (const key of Object.keys(require.cache)) {
    if (key.startsWith(ROOT_DIR)) {
      delete require.cache[key]
    }
  }
  return require(GENERATOR_PATH)
}

async function syncLunarLibrary(currentVersion, { dryRun }) {
  console.log(`[1/4] 检查 6tail/lunar-javascript 最新版本 (当前: v${currentVersion})...`)
  const res = await fetchText(LUNAR_RELEASE_API, true)
  if (!res.ok) {
    throw new Error(`查询 lunar-javascript 最新版本失败: HTTP ${res.status} ${res.text.slice(0, 200)}`)
  }
  const release = JSON.parse(res.text)
  const tagName = release.tag_name
  if (!tagName) {
    throw new Error('lunar-javascript Release 响应缺少 tag_name')
  }
  const latestVersion = tagName.replace(/^v/i, '')

  if (latestVersion === currentVersion) {
    console.log(`  ✓ 已是最新版本 v${currentVersion}`)
    return { updated: false, version: currentVersion, previousVersion: currentVersion }
  }

  console.log(`  → 发现新版本: v${currentVersion} -> v${latestVersion} (${tagName})`)
  if (dryRun) {
    return { updated: true, version: latestVersion, previousVersion: currentVersion }
  }

  const rawUrl = `${LUNAR_RAW_BASE}/${tagName}/lunar.js`
  const fileRes = await fetchText(rawUrl, false)
  if (!fileRes.ok || fileRes.text.length < 10000) {
    throw new Error(`下载 lunar.js 失败: HTTP ${fileRes.status} (${rawUrl})`)
  }

  const newDir = path.join(ROOT_DIR, latestVersion)
  const newFile = path.join(newDir, 'lunar.js')
  fs.mkdirSync(newDir, { recursive: true })
  fs.writeFileSync(newFile, fileRes.text, 'utf8')

  // 安全校验：确保下载的新库可正常加载和计算
  try {
    delete require.cache[require.resolve(newFile)]
    const lib = require(newFile)
    if (!lib.SolarMonth || !lib.HolidayUtil || !lib.Foto || !lib.Tao) {
      throw new Error('缺少必要的导出类')
    }
    const days = lib.SolarMonth.fromYm(2026, 1).getDays()
    if (!Array.isArray(days) || days.length !== 31) {
      throw new Error('SolarMonth 日期计算异常')
    }
  } catch (err) {
    fs.rmSync(newDir, { recursive: true, force: true })
    throw new Error(`新版本 lunar.js 校验失败，已回滚: ${err.message}`)
  }

  // 更新 generateLunar.js 中的 LUNAR_VERSION 并清理旧目录
  const code = fs.readFileSync(GENERATOR_PATH, 'utf8')
  const updatedCode = code.replace(
    /const LUNAR_VERSION = '[^']+'/,
    `const LUNAR_VERSION = '${latestVersion}'`
  )
  fs.writeFileSync(GENERATOR_PATH, updatedCode, 'utf8')

  const oldDir = path.join(ROOT_DIR, currentVersion)
  if (fs.existsSync(oldDir) && currentVersion !== latestVersion) {
    fs.rmSync(oldDir, { recursive: true, force: true })
  }

  console.log(`  ✓ 已升级至 v${latestVersion} 并清理旧版本目录 ${currentVersion}/`)
  return { updated: true, version: latestVersion, previousVersion: currentVersion }
}

async function syncNextYearHolidays(lunarVersion, currentYear, { dryRun }) {
  const yearsToCheck = [currentYear, currentYear + 1]
  console.log(`[2/4] 检查法定节假日安排 (${yearsToCheck.join(', ')})...`)

  const lunarPath = path.join(ROOT_DIR, lunarVersion, 'lunar.js')
  delete require.cache[require.resolve(lunarPath)]
  const { HolidayUtil } = require(lunarPath)

  const updatedYears = []
  const cleanedYears = []

  for (const year of yearsToCheck) {
    const builtIn = HolidayUtil.getHolidays(year) || []
    const patchPath = path.join(HOLIDAYS_DIR, `${year}.json`)

    if (builtIn.length > 0) {
      console.log(`  ✓ ${year} 年法定节假日已内置于 lunar v${lunarVersion} (${builtIn.length} 条)`)
      if (fs.existsSync(patchPath)) {
        cleanedYears.push(year)
        if (!dryRun) {
          fs.unlinkSync(patchPath)
        }
        console.log(`  → 清理已合入上游的过渡补丁 holidays/${year}.json`)
      }
      continue
    }

    const url = `${HOLIDAY_CN_RAW_BASE}/${year}.json`
    try {
      const res = await fetchText(url, false)
      if (res.status === 404) {
        console.log(`  - ${year} 年国务院法定节假日尚未公布，跳过`)
        continue
      }
      if (!res.ok) {
        console.warn(`  ! 检查 ${year} 年假日源返回 HTTP ${res.status}，跳过本次检查`)
        continue
      }
      const parsed = JSON.parse(res.text)
      if (Number(parsed.year) !== year || !Array.isArray(parsed.days) || parsed.days.length === 0) {
        console.warn(`  ! ${year}.json 数据结构不合法，跳过`)
        continue
      }
      const formatted = `${JSON.stringify(parsed, null, 2)}\n`
      const prev = fs.existsSync(patchPath) ? fs.readFileSync(patchPath, 'utf8') : null
      if (prev === formatted) {
        console.log(`  ✓ ${year} 年法定节假日过渡补丁已是最新 (${parsed.days.length} 条)`)
        continue
      }
      updatedYears.push(year)
      if (!dryRun) {
        fs.mkdirSync(HOLIDAYS_DIR, { recursive: true })
        fs.writeFileSync(patchPath, formatted, 'utf8')
      }
      console.log(`  → 同步到 ${year} 年法定节假日安排 (${parsed.days.length} 条) -> holidays/${year}.json`)
    } catch (err) {
      console.warn(`  ! 拉取 ${year} 年法定节假日源失败（已容错跳过）: ${err.message}`)
    }
  }

  // 如果 holidays 目录已空则自动清理，保持仓库整洁
  if (!dryRun && fs.existsSync(HOLIDAYS_DIR)) {
    const remaining = fs.readdirSync(HOLIDAYS_DIR)
    if (remaining.length === 0) {
      fs.rmdirSync(HOLIDAYS_DIR)
    }
  }

  return { updatedYears, cleanedYears }
}

function validateGeneratedICS(results) {
  for (const r of results) {
    const raw = fs.readFileSync(r.filePath, 'utf8')
    if (raw.replace(/\r\n/g, '').includes('\n')) {
      throw new Error(`${r.fileName} 存在非 CRLF 换行符`)
    }
    for (const line of raw.split('\r\n')) {
      const bytes = Buffer.byteLength(line, 'utf8')
      if (bytes > 75) {
        throw new Error(`${r.fileName} 存在超长行 (${bytes} octets > 75): ${line}`)
      }
    }
    const unfolded = raw.replace(/\r\n /g, '').split('\r\n')
    const uids = new Set()
    let inEvent = false
    let start = null
    let end = null
    let stamp = null
    let count = 0

    for (const line of unfolded) {
      if (line === 'BEGIN:VEVENT') {
        inEvent = true
        start = end = stamp = null
      } else if (line === 'END:VEVENT') {
        if (!inEvent || !start || !end || end <= start || !stamp || !stamp.endsWith('Z')) {
          throw new Error(`${r.fileName} 存在不合法的 VEVENT (${start}/${end}/${stamp})`)
        }
        inEvent = false
        count++
      } else if (inEvent) {
        if (line.startsWith('UID:')) {
          const uid = line.slice(4)
          if (uids.has(uid)) throw new Error(`${r.fileName} 存在重复 UID: ${uid}`)
          uids.add(uid)
        } else if (line.startsWith('DTSTART;VALUE=DATE:')) {
          start = line.slice(19)
        } else if (line.startsWith('DTEND;VALUE=DATE:')) {
          end = line.slice(17)
        } else if (line.startsWith('DTSTAMP:')) {
          stamp = line.slice(8)
        }
      }
    }
    if (inEvent || count !== r.eventCount) {
      throw new Error(`${r.fileName} 事件数量校验失败 (expected ${r.eventCount}, got ${count})`)
    }
  }
}

function updateReadmeMetadata(report, formatBytes) {
  if (!fs.existsSync(README_PATH)) return
  let content = fs.readFileSync(README_PATH, 'utf8')
  const { lunarVersion, startYear, endYear, holidayYearRange, results } = report

  // 1. 更新徽章和版本号文本
  content = content
    .replace(/Lunar-v\d+\.\d+\.\d+-/g, `Lunar-v${lunarVersion}-`)
    .replace(/alt="Lunar v\d+\.\d+\.\d+"/g, `alt="Lunar v${lunarVersion}"`)
    .replace(/Coverage-\d{4}--\d{4}-/g, `Coverage-${startYear}--${endYear}-`)
    .replace(/alt="\d{4}-\d{4}"/g, `alt="${startYear}-${endYear}"`)
    .replace(/`v\d+\.\d+\.\d+`/g, `\`v${lunarVersion}\``)
    .replace(/\[\d+\.\d+\.\d+\/lunar\.js\]\(\.\/\d+\.\d+\.\d+\/lunar\.js\)/g, `[${lunarVersion}/lunar.js](./${lunarVersion}/lunar.js)`)

  // 2. 更新订阅表格中每个 .ics 文件对应的年份区间、事件数与大小
  const resultMap = new Map(results.map((r) => [r.fileName, r]))
  const lines = content.split('\n')
  const updatedLines = lines.map((line) => {
    const linkMatch = line.match(/\[([a-zA-Z0-9]+\.ics)\]\(https:\/\/raw\.githubusercontent\.com\//)
    if (!linkMatch) return line
    const fileName = linkMatch[1]
    const info = resultMap.get(fileName)
    if (!info) return line

    const cols = line.split('|')
    // 表格格式: | 日历 | 内容说明 | 覆盖年份 | 事件数 / 大小 | 订阅地址 |
    if (cols.length >= 6) {
      const yearText =
        fileName === 'holidays.ics' && holidayYearRange
          ? `${holidayYearRange.min}–${holidayYearRange.max}`
          : `${startYear}–${endYear}`
      const countText = info.eventCount.toLocaleString('en-US')
      cols[3] = ` ${yearText} `
      cols[4] = ` ${countText} 条 · ${formatBytes(info.size)} `
      return cols.join('|')
    }
    return line
  })

  fs.writeFileSync(README_PATH, updatedLines.join('\n'), 'utf8')
}

function buildCommitMessage({ lunarResult, holidayResult, endYearRolled, targetEndYear, force }) {
  const reasons = []
  if (lunarResult.updated) {
    reasons.push(`升级 Lunar 至 v${lunarResult.version}`)
  }
  if (holidayResult.updatedYears.length > 0) {
    reasons.push(`同步 ${holidayResult.updatedYears.join('/')} 年法定节假日`)
  }
  if (holidayResult.cleanedYears.length > 0 && !lunarResult.updated) {
    reasons.push(`清理 ${holidayResult.cleanedYears.join('/')} 年假日过渡补丁`)
  }
  if (endYearRolled) {
    reasons.push(`滚动扩展日历年份至 ${targetEndYear}`)
  }
  if (reasons.length === 0 && force) {
    reasons.push('强制重新生成全部日历')
  }
  return `chore(auto): ${reasons.join('，')}`
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const generatorBefore = loadFreshGenerator()
  const currentYear = args.nowYear || generatorBefore.getBeijingYear()
  const targetEndYear = generatorBefore.resolveDefaultEndYear(currentYear)
  const existingEndYear = readExistingEndYear()
  const currentVersion = readCurrentLunarVersion()

  const lunarResult = await syncLunarLibrary(currentVersion, args)
  const holidayResult = await syncNextYearHolidays(
    args.dryRun ? currentVersion : lunarResult.version,
    currentYear,
    args
  )

  const endYearRolled = existingEndYear !== targetEndYear
  console.log(
    `[3/4] 检查覆盖年份窗口 (当前年份: ${currentYear}，现有最远年份: ${existingEndYear ?? '无'}，目标最远年份: ${targetEndYear})...`
  )
  if (endYearRolled) {
    console.log(`  → 触发最远年份递增: ${existingEndYear ?? '无'} -> ${targetEndYear}`)
  } else {
    console.log(`  ✓ 覆盖年份无需扩展 (当前目标 ${targetEndYear})`)
  }

  const needsRegenerate =
    lunarResult.updated ||
    holidayResult.updatedYears.length > 0 ||
    holidayResult.cleanedYears.length > 0 ||
    endYearRolled ||
    args.force

  if (!needsRegenerate) {
    console.log('[4/4] 所有数据源与覆盖年份均为最新，无需重新生成。')
    writeGitHubOutput({ changed: 'false', commit_message: '' })
    return
  }

  const commitMessage = buildCommitMessage({
    lunarResult,
    holidayResult,
    endYearRolled,
    targetEndYear,
    force: args.force,
  })

  if (args.dryRun) {
    console.log(`[4/4] (dry-run) 将触发重新生成，提交信息: ${commitMessage}`)
    writeGitHubOutput({ changed: 'true', commit_message: commitMessage })
    return
  }

  console.log(`[4/4] 重新生成全部日历 (2000-${targetEndYear}) 并校验...`)
  const generator = loadFreshGenerator()
  const report = generator.generateAll({
    startYear: 2000,
    endYear: targetEndYear,
    outDir: ROOT_DIR,
  })

  validateGeneratedICS(report.results)
  updateReadmeMetadata(report, generator.formatBytes)

  console.log(
    `✓ 已生成并校验全部 ${report.results.length} 套日历 (Lunar v${report.lunarVersion}, 2000-${report.endYear}, 耗时 ${report.elapsedMs}ms)`
  )
  console.log(`✓ 提交信息: ${commitMessage}`)

  writeGitHubOutput({
    changed: 'true',
    commit_message: commitMessage,
    lunar_version: report.lunarVersion,
    end_year: String(report.endYear),
  })
}

main().catch((err) => {
  console.error(`同步失败: ${err.stack || err.message}`)
  process.exit(1)
})

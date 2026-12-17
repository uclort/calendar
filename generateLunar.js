#!/usr/bin/env node
'use strict'

const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const LUNAR_VERSION = '1.7.9'
const { SolarMonth, HolidayUtil, Foto, Tao } = require(`./${LUNAR_VERSION}/lunar.js`)

const BASE_END_YEAR = 2050
const END_YEAR_THRESHOLD = 10
const END_YEAR_STEP = 10
const MIN_YEAR = 1900
const MAX_YEAR = 2200

/**
 * 获取当前北京时间（UTC+8）年份，避免 CI 服务器 UTC 时区在跨年临界点差一天
 */
function getBeijingYear(now = new Date()) {
  const bjTime = new Date(now.getTime() + 8 * 60 * 60 * 1000)
  return bjTime.getUTCFullYear()
}

/**
 * 滚动计算默认最远年份：
 * 以 2050 为起点，当 (endYear - currentYear) <= 10 时每次递增 10 年
 * 示例：2026 -> 2050，2040/2045 -> 2060，2050/2055 -> 2070
 */
function resolveDefaultEndYear(currentYear = getBeijingYear()) {
  let endYear = BASE_END_YEAR
  while (endYear - currentYear <= END_YEAR_THRESHOLD) {
    endYear += END_YEAR_STEP
  }
  return endYear
}

const DEFAULT_OPTIONS = {
  startYear: 2000,
  endYear: resolveDefaultEndYear(),
  types: null, // null 表示全部生成
  outDir: '.',
  ttl: 'P1W',
  muteAlerts: false,
  withDescription: true,
  lunarDetail: false,
}

const CALENDAR_CONFIGS = [
  {
    icsFileName: 'calendar',
    icsName: '农历_公农历节日_节气_法定调休',
    group: '汇总',
    summary: '汇总日历（含农历、公农历节日及补充、二十四节气、法定节假日与调休）',
    type: {
      lunar: true,
      solarFestivals: true,
      solarOtherFestivals: true,
      lunarFestivals: true,
      lunarOtherFestivals: true,
      jieQi: true,
      holidays: true,
    },
  },
  {
    icsFileName: 'lunar',
    icsName: '中国农历',
    group: '基础历法与节假日',
    summary: '每日中国农历日期（自动适配闰月）',
    type: {
      lunar: true,
    },
  },
  {
    icsFileName: 'holidays',
    icsName: '法定节假日与调休',
    group: '基础历法与节假日',
    summary: '国务院公布的法定放假(休)与调休上班(班)安排（覆盖 Lunar 库内置年份）',
    type: {
      holidays: true,
    },
  },
  {
    icsFileName: 'solarFestivals',
    icsName: '公历节日',
    group: '基础历法与节假日',
    summary: '常用公历节日（元旦、劳动节、国庆节、母亲节、圣诞节等）',
    type: {
      solarFestivals: true,
    },
  },
  {
    icsFileName: 'solarOtherFestivals',
    icsName: '公历节日(补充)',
    group: '基础历法与节假日',
    summary: '其他公历纪念日（世界日、主题纪念日等）',
    type: {
      solarOtherFestivals: true,
    },
  },
  {
    icsFileName: 'lunarFestivals',
    icsName: '农历节日',
    group: '基础历法与节假日',
    summary: '常用传统农历节日（春节、元宵、端午、七夕、中秋、重阳、除夕等）',
    type: {
      lunarFestivals: true,
    },
  },
  {
    icsFileName: 'lunarOtherFestivals',
    icsName: '农历节日(补充)',
    group: '基础历法与节假日',
    summary: '其他传统民俗节日（寒食、上巳、中元、寒衣、下元、祭灶等）',
    type: {
      lunarOtherFestivals: true,
    },
  },
  {
    icsFileName: 'jieQi',
    icsName: '农历节气',
    group: '节气物候与天文历象',
    summary: '二十四节气（附精确到秒的交节时刻）',
    type: {
      jieQi: true,
    },
  },
  {
    icsFileName: 'wuHou',
    icsName: '七十二候',
    group: '节气物候与天文历象',
    summary: '二十四节气对应的七十二物候切换首日',
    type: {
      wuHou: true,
    },
  },
  {
    icsFileName: 'fuAndShuJiu',
    icsName: '三伏与数九',
    group: '节气物候与天文历象',
    summary: '每年三伏（初伏/中伏/末伏）与数九（一九至九九）首日',
    type: {
      fuAndShuJiu: true,
    },
  },
  {
    icsFileName: 'yueXiang',
    icsName: '月相变化',
    group: '节气物候与天文历象',
    summary: '主要月相节点（朔/新月、上弦月、望/满月、下弦月）',
    type: {
      yueXiang: true,
    },
  },
  {
    icsFileName: 'xingZuo',
    icsName: '十二星座',
    group: '节气物候与天文历象',
    summary: '每年十二星座换座起始日',
    type: {
      xingZuo: true,
    },
  },
  {
    icsFileName: 'huangLi',
    icsName: '老黄历宜忌',
    group: '传统黄历与宗教历法',
    summary: '每日建除值神、黄黑道吉凶、宜忌、冲煞、纳音、二十八宿与彭祖百忌',
    type: {
      huangLi: true,
    },
  },
  {
    icsFileName: 'fotoFestivals',
    icsName: '佛历纪念日',
    group: '传统黄历与宗教历法',
    summary: '佛菩萨圣诞、成道、出家、涅槃等佛教纪念日',
    type: {
      fotoFestivals: true,
    },
  },
  {
    icsFileName: 'fotoTaboos',
    icsName: '佛历因果犯忌',
    group: '传统黄历与宗教历法',
    summary: '佛历因果犯忌日与斋日说明',
    type: {
      fotoTaboos: true,
    },
  },
  {
    icsFileName: 'taoFestivals',
    icsName: '道历节日',
    group: '传统黄历与宗教历法',
    summary: '三会日、三元日、八节日、五腊日及道教神诞纪念日',
    type: {
      taoFestivals: true,
    },
  },
]

const CATEGORY_CODES = {
  lunar: 'l',
  'solar-festival': 'sf',
  'solar-other-festival': 'sof',
  'lunar-festival': 'lf',
  'lunar-other-festival': 'lof',
  jieqi: 'jq',
  holiday: 'h',
  fu: 'fu',
  shujiu: 'sj',
  wuhou: 'wh',
  yuexiang: 'yx',
  xingzuo: 'xz',
  huangli: 'hl',
  'foto-festival': 'ff',
  'foto-taboo': 'ft',
  'tao-festival': 'tf',
}

const MAJOR_MOON_PHASES = {
  朔: { title: '朔（新月）', desc: '月相：朔月（新月），农历初一前后' },
  上弦: { title: '上弦月', desc: '月相：上弦月，农历初七、初八前后' },
  望: { title: '望（满月）', desc: '月相：望月（满月），农历十五、十六前后' },
  下弦: { title: '下弦月', desc: '月相：下弦月，农历廿二、廿三前后' },
}

const CRLF = '\r\n'

function formatSolarDate(solar) {
  const year = String(solar.getYear()).padStart(4, '0')
  const month = String(solar.getMonth()).padStart(2, '0')
  const day = String(solar.getDay()).padStart(2, '0')
  return `${year}${month}${day}`
}

/**
 * RFC 5545 Section 3.3.11 TEXT 字段转义
 */
function escapeICSText(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

/**
 * RFC 5545 Section 3.1 行折叠：每行不超过 75 UTF-8 字节，且不截断多字节字符
 */
function foldLine(line) {
  if (Buffer.byteLength(line, 'utf8') <= 75) {
    return line
  }
  const chunks = []
  let current = ''
  let currentBytes = 0
  let maxBytes = 75

  for (const ch of line) {
    const chBytes = Buffer.byteLength(ch, 'utf8')
    if (currentBytes + chBytes > maxBytes) {
      chunks.push(current)
      current = ch
      currentBytes = chBytes
      maxBytes = 74 // 续行前面会补一个空格占 1 字节
    } else {
      current += ch
      currentBytes += chBytes
    }
  }
  if (current) {
    chunks.push(current)
  }
  return chunks.join(`${CRLF} `)
}

/**
 * 生成紧凑且确定性的全局唯一 UID，确保重跑脚本时同一事件的 UID 稳定不变
 */
function createStableUID(category, solarDate, title) {
  const code = CATEGORY_CODES[category] || category
  const hash = crypto
    .createHash('sha1')
    .update(`${category}|${solarDate}|${title}`)
    .digest('hex')
    .slice(0, 6)
  return `${code}-${solarDate}-${hash}@uclort`
}

function generateICSHeader(icsName, ttl) {
  const lines = [
    'BEGIN:VCALENDAR',
    `PRODID:-//uclort//Chinese Calendar (Lunar ${LUNAR_VERSION})//ZH`,
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeICSText(icsName)}`,
    'X-WR-TIMEZONE:Asia/Shanghai',
    'X-APPLE-LANGUAGE:zh',
    'X-APPLE-REGION:CN',
    `REFRESH-INTERVAL;VALUE=DURATION:${ttl}`,
    `X-PUBLISHED-TTL:${ttl}`,
  ]
  return lines.map(foldLine).join(CRLF)
}

function generateICSItem({ category, startDate, endDate, title, description, muteAlerts }) {
  const uid = createStableUID(category, startDate, title)
  const lines = [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${startDate}T000000Z`,
    `DTSTART;VALUE=DATE:${startDate}`,
    `DTEND;VALUE=DATE:${endDate}`,
    `SUMMARY:${escapeICSText(title)}`,
  ]

  if (description) {
    lines.push(`DESCRIPTION:${escapeICSText(description)}`)
  }

  lines.push('TRANSP:TRANSPARENT')

  if (muteAlerts) {
    const alarmUid = createStableUID(`${category}-alarm`, startDate, title)
    lines.push(
      'BEGIN:VALARM',
      `UID:${alarmUid}`,
      `X-WR-ALARMUID:${alarmUid}`,
      'TRIGGER;VALUE=DATE-TIME:19760401T005545Z',
      'X-APPLE-DEFAULT-ALARM:TRUE',
      'ACTION:NONE',
      'END:VALARM'
    )
  }

  lines.push('END:VEVENT')
  return lines.map(foldLine).join(CRLF)
}

function generateICSFooter() {
  return 'END:VCALENDAR'
}

/**
 * 统计目标配置集合实际需要哪些字段，按需计算以保持高执行效率
 */
function collectNeededFlags(targetConfigs) {
  const needed = {}
  for (const cfg of targetConfigs) {
    for (const [key, enabled] of Object.entries(cfg.type)) {
      if (enabled) needed[key] = true
    }
  }
  return needed
}

const HOLIDAY_NAME_NORMALIZE = {
  元旦: '元旦节',
  清明: '清明节',
  端午: '端午节',
  中秋: '中秋节',
  国庆: '国庆节',
}

/**
 * 加载 holidays/*.json 补充法定节假日（用于 lunar.js 尚未发版收录次年国务院放假安排时的过渡补丁）
 */
function loadExtraHolidays(holidaysDir = path.join(__dirname, 'holidays')) {
  const map = new Map()
  if (!fs.existsSync(holidaysDir)) {
    return map
  }
  const files = fs.readdirSync(holidaysDir).filter((f) => /^\d{4}\.json$/.test(f))
  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(holidaysDir, file), 'utf8'))
    if (!raw || !Array.isArray(raw.days)) continue
    for (const item of raw.days) {
      if (!item || !item.date || !item.name) continue
      const normalizedName = HOLIDAY_NAME_NORMALIZE[item.name] || item.name
      map.set(item.date, {
        name: normalizedName,
        isWork: !item.isOffDay,
        target: '',
      })
    }
  }
  return map
}

/**
 * 预计算指定年份区间内的每日数据，避免多个日历重复遍历和计算
 */
function buildDayCache(startYear, endYear, needed) {
  const dayCache = []
  const needPrevDay = Boolean(needed.wuHou || needed.yueXiang || needed.xingZuo)
  const extraHolidays = needed.holidays ? loadExtraHolidays() : new Map()

  let prevWuHou = null
  let prevYueXiang = null
  let prevXingZuo = null

  if (needPrevDay) {
    const firstDay = SolarMonth.fromYm(startYear, 1).getDays()[0]
    const dayBeforeStart = firstDay.next(-1)
    const lunarBeforeStart = dayBeforeStart.getLunar()
    prevWuHou = lunarBeforeStart.getWuHou()
    prevYueXiang = lunarBeforeStart.getYueXiang()
    prevXingZuo = dayBeforeStart.getXingZuo()
  }

  for (let year = startYear; year <= endYear; year++) {
    for (let month = 1; month <= 12; month++) {
      const days = SolarMonth.fromYm(year, month).getDays()
      for (let i = 0; i < days.length; i++) {
        const day = days[i]
        const nextDay = day.next(1)
        const startDate = formatSolarDate(day)
        const endDate = formatSolarDate(nextDay)
        const lunar = day.getLunar()

        const entry = {
          startDate,
          endDate,
        }

        if (needed.lunar) {
          entry.lunarTitle = `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`
          entry.lunarDetail = `${lunar.getYearInGanZhi()}年（${lunar.getYearShengXiao()}）${lunar.getMonthInGanZhi()}月 ${lunar.getDayInGanZhi()}日`
        }

        if (needed.solarFestivals) {
          entry.solarFestivals = day.getFestivals()
        }

        if (needed.solarOtherFestivals) {
          entry.solarOtherFestivals = day.getOtherFestivals()
        }

        if (needed.lunarFestivals) {
          entry.lunarFestivals = lunar.getFestivals()
        }

        if (needed.lunarOtherFestivals) {
          entry.lunarOtherFestivals = lunar.getOtherFestivals()
        }

        if (needed.jieQi) {
          const jieQi = lunar.getJieQi()
          entry.jieQi = jieQi
          if (jieQi) {
            const table = lunar.getJieQiTable()
            entry.jieQiExact = table && table[jieQi] ? table[jieQi].toYmdHms() : ''
          }
        }

        if (needed.holidays) {
          const holiday = HolidayUtil.getHoliday(day.getYear(), day.getMonth(), day.getDay())
          if (holiday) {
            entry.holiday = {
              name: holiday.getName(),
              isWork: holiday.isWork(),
              target: holiday.getTarget(),
            }
          } else {
            const extra = extraHolidays.get(day.toYmd())
            entry.holiday = extra || null
          }
        }

        if (needed.fuAndShuJiu) {
          const fu = lunar.getFu()
          const shuJiu = lunar.getShuJiu()
          entry.fuStart = fu && fu.getIndex() === 1 ? fu.getName() : ''
          entry.shuJiuStart = shuJiu && shuJiu.getIndex() === 1 ? shuJiu.getName() : ''
        }

        if (needed.wuHou) {
          const curWuHou = lunar.getWuHou()
          if (curWuHou !== prevWuHou) {
            entry.wuHou = {
              hou: lunar.getHou(),
              name: curWuHou,
            }
          }
          prevWuHou = curWuHou
        }

        if (needed.yueXiang) {
          const curYueXiang = lunar.getYueXiang()
          if (curYueXiang !== prevYueXiang && MAJOR_MOON_PHASES[curYueXiang]) {
            entry.yueXiang = MAJOR_MOON_PHASES[curYueXiang]
          }
          prevYueXiang = curYueXiang
        }

        if (needed.xingZuo) {
          const curXingZuo = day.getXingZuo()
          if (curXingZuo !== prevXingZuo) {
            entry.xingZuo = curXingZuo
          }
          prevXingZuo = curXingZuo
        }

        if (needed.huangLi) {
          const zhiXing = lunar.getZhiXing()
          const tianShen = lunar.getDayTianShen()
          const tianShenType = lunar.getDayTianShenType()
          const tianShenLuck = lunar.getDayTianShenLuck()
          const yi = lunar.getDayYi().join('、')
          const ji = lunar.getDayJi().join('、')
          const xiu = `${lunar.getXiu()}${lunar.getZheng()}${lunar.getAnimal()}（${lunar.getXiuLuck()}）`
          const chongSha = `冲${lunar.getDayChongDesc()} 煞${lunar.getDaySha()}`
          const ganZhi = `${lunar.getYearInGanZhi()}年（${lunar.getYearShengXiao()}）${lunar.getMonthInGanZhi()}月 ${lunar.getDayInGanZhi()}日`

          entry.huangLi = {
            title: `${zhiXing}日 · ${tianShen}（${tianShenType}${tianShenLuck}）`,
            desc: [
              `农历：${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${ganZhi}`,
              `宜：${yi}`,
              `忌：${ji}`,
              `冲煞：${chongSha}｜纳音：${lunar.getDayNaYin()}`,
              `星宿：${xiu}｜彭祖：${lunar.getPengZuGan()} ${lunar.getPengZuZhi()}`,
            ].join('\n'),
          }
        }

        if (needed.fotoFestivals || needed.fotoTaboos) {
          const foto = Foto.fromLunar(lunar)
          if (needed.fotoFestivals) {
            entry.fotoFestivals = foto.getOtherFestivals()
          }
          if (needed.fotoTaboos) {
            entry.fotoTaboos = foto.getFestivals().map((item) => ({
              name: item.getName(),
              result: item.getResult(),
              remark: item.getRemark(),
            }))
            const zhaiTags = []
            if (foto.isDayZhaiGuanYin()) zhaiTags.push('观音斋')
            if (foto.isDayZhaiTen()) zhaiTags.push('十斋日')
            if (foto.isDayZhaiSix()) zhaiTags.push('六斋日')
            if (foto.isDayZhaiShuoWang()) zhaiTags.push('朔望斋')
            entry.fotoZhaiTags = zhaiTags
          }
        }

        if (needed.taoFestivals) {
          const tao = Tao.fromLunar(lunar)
          entry.taoFestivals = tao.getFestivals().map((item) => ({
            name: item.getName(),
            remark: item.getRemark(),
          }))
          const taoTags = []
          if (tao.isDaySanHui()) taoTags.push('三会日')
          if (tao.isDaySanYuan()) taoTags.push('三元日')
          if (tao.isDayBaJie()) taoTags.push('八节日')
          if (tao.isDayWuLa()) taoTags.push('五腊日')
          if (tao.isDayBaHui()) taoTags.push('八会日')
          entry.taoTags = taoTags
        }

        dayCache.push(entry)
      }
    }
  }

  return dayCache
}

/**
 * 根据单个配置和每日缓存生成 ICS 文本
 */
function buildICSContent(config, dayCache, options) {
  const { ttl, muteAlerts, withDescription, lunarDetail } = options
  const parts = [generateICSHeader(config.icsName, ttl)]
  let eventCount = 0

  for (let i = 0; i < dayCache.length; i++) {
    const d = dayCache[i]
    const seenTitles = new Set()

    const pushEvent = (category, title, description = '') => {
      if (!title || seenTitles.has(title)) {
        return
      }
      seenTitles.add(title)
      parts.push(
        generateICSItem({
          category,
          startDate: d.startDate,
          endDate: d.endDate,
          title,
          description: withDescription ? description : '',
          muteAlerts,
        })
      )
      eventCount++
    }

    if (config.type.lunar) {
      pushEvent('lunar', d.lunarTitle, lunarDetail ? d.lunarDetail : '')
    }

    if (config.type.solarFestivals && d.solarFestivals) {
      for (const festival of d.solarFestivals) {
        pushEvent('solar-festival', festival)
      }
    }

    if (config.type.solarOtherFestivals && d.solarOtherFestivals) {
      for (const festival of d.solarOtherFestivals) {
        pushEvent('solar-other-festival', festival)
      }
    }

    if (config.type.lunarFestivals && d.lunarFestivals) {
      for (const festival of d.lunarFestivals) {
        pushEvent('lunar-festival', festival)
      }
    }

    if (config.type.lunarOtherFestivals && d.lunarOtherFestivals) {
      for (const festival of d.lunarOtherFestivals) {
        pushEvent('lunar-other-festival', festival)
      }
    }

    if (config.type.jieQi && d.jieQi) {
      const desc = d.jieQiExact ? `交节时刻：${d.jieQiExact}` : ''
      pushEvent('jieqi', d.jieQi, desc)
    }

    if (config.type.holidays && d.holiday) {
      const tag = d.holiday.isWork ? '班' : '休'
      const title = `${d.holiday.name} (${tag})`
      const targetSuffix = d.holiday.target ? `（${d.holiday.target}）` : ''
      const desc = d.holiday.isWork
        ? `法定调休上班：${d.holiday.name}${targetSuffix}`
        : `法定放假：${d.holiday.name}${targetSuffix}`
      pushEvent('holiday', title, desc)
    }

    if (config.type.fuAndShuJiu) {
      if (d.fuStart) {
        pushEvent('fu', d.fuStart, `三伏：${d.fuStart}开始`)
      }
      if (d.shuJiuStart) {
        pushEvent('shujiu', d.shuJiuStart, `数九：${d.shuJiuStart}开始`)
      }
    }

    if (config.type.wuHou && d.wuHou) {
      pushEvent('wuhou', `${d.wuHou.hou}：${d.wuHou.name}`, `七十二候：${d.wuHou.hou} · ${d.wuHou.name}`)
    }

    if (config.type.yueXiang && d.yueXiang) {
      pushEvent('yuexiang', d.yueXiang.title, d.yueXiang.desc)
    }

    if (config.type.xingZuo && d.xingZuo) {
      pushEvent('xingzuo', `${d.xingZuo}座`, `星座换座日：进入${d.xingZuo}座`)
    }

    if (config.type.huangLi && d.huangLi) {
      pushEvent('huangli', d.huangLi.title, d.huangLi.desc)
    }

    if (config.type.fotoFestivals && d.fotoFestivals) {
      for (const name of d.fotoFestivals) {
        pushEvent('foto-festival', name, `佛教纪念日：${name}`)
      }
    }

    if (config.type.fotoTaboos && d.fotoTaboos) {
      const zhaiPrefix = d.fotoZhaiTags && d.fotoZhaiTags.length ? `斋日：${d.fotoZhaiTags.join('、')}` : ''
      for (const item of d.fotoTaboos) {
        const descParts = []
        if (item.result) descParts.push(`犯忌：${item.result}`)
        if (item.remark) descParts.push(`备注：${item.remark}`)
        if (zhaiPrefix) descParts.push(zhaiPrefix)
        pushEvent('foto-taboo', item.name, descParts.join('\n'))
      }
    }

    if (config.type.taoFestivals && d.taoFestivals) {
      const tagText = d.taoTags && d.taoTags.length ? `道历节令：${d.taoTags.join('、')}` : ''
      for (const item of d.taoFestivals) {
        const descParts = []
        if (item.remark) descParts.push(item.remark)
        if (tagText) descParts.push(tagText)
        pushEvent('tao-festival', item.name, descParts.join('\n'))
      }
    }
  }

  parts.push(generateICSFooter())
  return {
    content: `${parts.join(CRLF)}${CRLF}`,
    eventCount,
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function validateOptions(options) {
  const { startYear, endYear, types, ttl } = options
  if (!Number.isInteger(startYear) || startYear < MIN_YEAR || startYear > MAX_YEAR) {
    throw new Error(`无效的起始年份 --start: ${startYear}（支持范围 ${MIN_YEAR}-${MAX_YEAR}）`)
  }
  if (!Number.isInteger(endYear) || endYear < MIN_YEAR || endYear > MAX_YEAR) {
    throw new Error(`无效的结束年份 --end: ${endYear}（支持范围 ${MIN_YEAR}-${MAX_YEAR}）`)
  }
  if (startYear > endYear) {
    throw new Error(`起始年份 (${startYear}) 不能大于结束年份 (${endYear})`)
  }
  if (!/^P(\d+[YMWD]|T\d+[HMS])+$/.test(ttl)) {
    throw new Error(`无效的刷新周期 --ttl: ${ttl}（示例：P1D、P1W、PT12H）`)
  }

  if (types) {
    const validNames = new Set(CALENDAR_CONFIGS.map((c) => c.icsFileName))
    const invalid = types.filter((t) => !validNames.has(t))
    if (invalid.length > 0) {
      throw new Error(
        `未知的日历类型: ${invalid.join(', ')}\n可用类型: ${[...validNames].join(', ')}`
      )
    }
  }
}

function generateAll(userOptions = {}) {
  const options = { ...DEFAULT_OPTIONS, ...userOptions }
  validateOptions(options)

  const targetConfigs = options.types
    ? CALENDAR_CONFIGS.filter((c) => options.types.includes(c.icsFileName))
    : CALENDAR_CONFIGS

  const outDir = path.resolve(options.outDir)
  fs.mkdirSync(outDir, { recursive: true })

  const t0 = Date.now()
  const needed = collectNeededFlags(targetConfigs)
  const dayCache = buildDayCache(options.startYear, options.endYear, needed)

  let holidayMinYear = Infinity
  let holidayMaxYear = -Infinity
  if (needed.holidays) {
    for (const d of dayCache) {
      if (d.holiday) {
        const y = Number(d.startDate.slice(0, 4))
        if (y < holidayMinYear) holidayMinYear = y
        if (y > holidayMaxYear) holidayMaxYear = y
      }
    }
  }

  const results = []

  for (const config of targetConfigs) {
    const { content, eventCount } = buildICSContent(config, dayCache, options)
    const filePath = path.join(outDir, `${config.icsFileName}.ics`)
    fs.writeFileSync(filePath, content, 'utf8')
    const size = Buffer.byteLength(content, 'utf8')
    results.push({
      fileName: `${config.icsFileName}.ics`,
      filePath,
      icsName: config.icsName,
      group: config.group,
      eventCount,
      size,
    })
  }

  return {
    lunarVersion: LUNAR_VERSION,
    startYear: options.startYear,
    endYear: options.endYear,
    holidayYearRange:
      holidayMinYear <= holidayMaxYear
        ? { min: holidayMinYear, max: holidayMaxYear }
        : null,
    elapsedMs: Date.now() - t0,
    results,
  }
}

function printHelp() {
  console.log(`
中国农历 / 节日 / 节气 / 法定调休 / 历象 / 黄历 / 佛历 / 道历 ICS 日历生成脚本 (Lunar v${LUNAR_VERSION})

用法:
  node generateLunar.js [选项]

选项:
  -s, --start <year>      起始年份 (默认: ${DEFAULT_OPTIONS.startYear}，范围 ${MIN_YEAR}-${MAX_YEAR})
  -e, --end <year>        结束年份 (默认动态递增: 当前 ${DEFAULT_OPTIONS.endYear}，以 2050 为起点，距今 ≤ 10 年时 +10)
  -t, --types <list>      只生成指定日历，逗号分隔，默认全部生成 (共 ${CALENDAR_CONFIGS.length} 个)
                          可选: ${CALENDAR_CONFIGS.map((c) => c.icsFileName).join(', ')}
  -o, --out <dir>         输出目录 (默认: 当前目录 ".")
      --ttl <duration>    订阅建议刷新周期 ISO 8601 (默认: ${DEFAULT_OPTIONS.ttl})
      --mute-alerts       写入 RFC 9074 / Apple ACTION:NONE 静音提醒块 (默认关闭)
      --no-description    不写入 DESCRIPTION 详情字段，进一步减小体积
      --lunar-detail      在农历日程的 DESCRIPTION 中附加干支纪年与生肖
      --list              列出所有可生成的日历配置
  -h, --help              显示帮助信息

示例:
  node generateLunar.js
  node generateLunar.js --start 2024 --end 2030
  node generateLunar.js -s 2025 -e 2028 -t jieQi,holidays,lunarFestivals -o ./dist
  node generateLunar.js -t huangLi,fotoFestivals,taoFestivals -s 2026 -e 2027 -o ./dist
  node generateLunar.js --mute-alerts --no-description
`.trim())
}

function printList() {
  console.log(`内置日历配置列表 (共 ${CALENDAR_CONFIGS.length} 个，Lunar v${LUNAR_VERSION}):\n`)
  let lastGroup = ''
  for (const c of CALENDAR_CONFIGS) {
    if (c.group !== lastGroup) {
      if (lastGroup) console.log('')
      console.log(`[${c.group}]`)
      lastGroup = c.group
    }
    console.log(`  ${c.icsFileName.padEnd(20)} ${c.icsName} — ${c.summary}`)
  }
}

function parseCLIArgs(argv) {
  const options = { ...DEFAULT_OPTIONS }
  let action = 'run'

  const nextValue = (i, flag) => {
    if (i + 1 >= argv.length || argv[i + 1].startsWith('-')) {
      throw new Error(`参数 ${flag} 缺少取值`)
    }
    return argv[i + 1]
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    switch (arg) {
      case '-h':
      case '--help':
        action = 'help'
        break
      case '--list':
        action = 'list'
        break
      case '-s':
      case '--start':
        options.startYear = Number(nextValue(i, arg))
        i++
        break
      case '-e':
      case '--end':
        options.endYear = Number(nextValue(i, arg))
        i++
        break
      case '-t':
      case '--types': {
        const raw = nextValue(i, arg)
        options.types =
          raw === 'all'
            ? null
            : raw
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
        i++
        break
      }
      case '-o':
      case '--out':
        options.outDir = nextValue(i, arg)
        i++
        break
      case '--ttl':
        options.ttl = nextValue(i, arg)
        i++
        break
      case '--mute-alerts':
        options.muteAlerts = true
        break
      case '--no-description':
        options.withDescription = false
        break
      case '--lunar-detail':
        options.lunarDetail = true
        break
      default:
        throw new Error(`未知参数: ${arg}（使用 --help 查看用法）`)
    }
  }

  return { action, options }
}

if (require.main === module) {
  try {
    const { action, options } = parseCLIArgs(process.argv.slice(2))
    if (action === 'help') {
      printHelp()
      process.exit(0)
    }
    if (action === 'list') {
      printList()
      process.exit(0)
    }

    const report = generateAll(options)
    console.log(
      `生成完成 (Lunar v${report.lunarVersion}, 年份 ${report.startYear}-${report.endYear}, 共 ${report.results.length} 个日历, 耗时 ${report.elapsedMs}ms):`
    )
    for (const r of report.results) {
      console.log(
        `  - ${r.fileName.padEnd(24)} ${String(r.eventCount).padStart(6)} 条  ${formatBytes(r.size).padStart(8)}  (${r.icsName})`
      )
    }
  } catch (err) {
    console.error(`错误: ${err.message}`)
    process.exit(1)
  }
}

module.exports = {
  LUNAR_VERSION,
  BASE_END_YEAR,
  END_YEAR_THRESHOLD,
  END_YEAR_STEP,
  DEFAULT_OPTIONS,
  CALENDAR_CONFIGS,
  getBeijingYear,
  resolveDefaultEndYear,
  formatBytes,
  loadExtraHolidays,
  generateAll,
  buildDayCache,
  buildICSContent,
}

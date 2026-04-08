import { h } from 'vue'
import type { VNode } from 'vue'

function svgBox(children: VNode[], background = 'transparent') {
  const defs = background === 'url(#grad1688)'
    ? [
        h('defs', null, [
          h('linearGradient', { id: 'grad1688', x1: '2', y1: '2', x2: '46', y2: '46' }, [
            h('stop', { offset: '0%', 'stop-color': '#ff7a00' }),
            h('stop', { offset: '100%', 'stop-color': '#ff9f43' })
          ])
        ])
      ]
    : []

  return h(
    'svg',
    {
      viewBox: '0 0 48 48',
      xmlns: 'http://www.w3.org/2000/svg',
      fill: 'none'
    },
    [
      ...defs,
      h('rect', { x: 2, y: 2, width: 44, height: 44, rx: 14, fill: background }),
      ...children
    ]
  )
}

function textLogo(label: string, bg: string, size = '17') {
  return () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': size,
          'font-weight': '800',
          fill: '#fff'
        }, label)
      ],
      bg
    )
}

export const platformLogoMap: Record<string, () => VNode> = {
  '1688': () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '29',
          'text-anchor': 'middle',
          'font-size': '15',
          'font-weight': '800',
          fill: '#fff'
        }, '1688')
      ],
      'url(#grad1688)'
    ),
  '淘宝': () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': '18',
          'font-weight': '800',
          fill: '#fff'
        }, '淘')
      ],
      '#ff6a00'
    ),
  '天猫': () =>
    svgBox(
      [
        h('path', { d: 'M15 18h18l-2 12H17l-2-12Z', fill: '#ef4444' }),
        h('circle', { cx: '19', cy: '16', r: '3', fill: '#111' }),
        h('circle', { cx: '29', cy: '16', r: '3', fill: '#111' })
      ],
      '#111111'
    ),
  '义乌购': () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': '17',
          'font-weight': '800',
          fill: '#fff'
        }, '义')
      ],
      '#10b981'
    ),
  '浙宝网': () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': '17',
          'font-weight': '800',
          fill: '#fff'
        }, '浙')
      ],
      '#0f766e'
    ),
  Vvic: () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': '18',
          'font-weight': '800',
          fill: '#fff'
        }, 'V')
      ],
      '#8b5cf6'
    ),
  '货捕头': () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': '15',
          'font-weight': '800',
          fill: '#fff'
        }, '货')
      ],
      '#f59e0b'
    ),
  '唯品会': () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': '15',
          'font-weight': '800',
          fill: '#fff'
        }, '唯')
      ],
      '#ec4899'
    ),
  '拼多多': () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '30',
          'text-anchor': 'middle',
          'font-size': '15',
          'font-weight': '800',
          fill: '#fff'
        }, '拼')
      ],
      '#ef4444'
    ),
  Amazon: () =>
    svgBox(
      [
        h('text', {
          x: '24',
          y: '23',
          'text-anchor': 'middle',
          'font-size': '14',
          'font-weight': '800',
          fill: '#fff'
        }, 'a'),
        h('path', { d: 'M14 31c5 4 15 4 20 0', stroke: '#f59e0b', 'stroke-width': '3', 'stroke-linecap': 'round' })
      ],
      '#111827'
    ),
  '四季青': textLogo('四', '#0ea5e9'),
  '拍酷网': textLogo('拍', '#6366f1'),
  '购途': textLogo('购', '#f97316'),
  '搜鞋网': textLogo('鞋', '#f43f5e'),
  '衣联网': textLogo('衣', '#06b6d4'),
  '未授权': textLogo('未', '#9ca3af'),
  '幸福街': textLogo('幸', '#f59e0b'),
  '生意网': textLogo('生', '#10b981'),
  '折800': textLogo('折', '#ef4444'),
  '二童网': textLogo('童', '#ec4899'),
  '51网': textLogo('51', '#3b82f6', '14'),
  '找家纺': textLogo('纺', '#14b8a6'),
  '纺织宝': textLogo('宝', '#0f766e'),
  '91家纺': textLogo('91', '#22c55e', '14'),
  '591': textLogo('591', '#16a34a', '11'),
  '必要': textLogo('必', '#8b5cf6'),
  '开山网': textLogo('开', '#f97316'),
  '17青创': textLogo('17', '#06b6d4', '14')
}

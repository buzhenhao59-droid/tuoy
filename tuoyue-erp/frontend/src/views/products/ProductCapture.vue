<template>
  <div class="capture-page mimic-miaoshou">
    <section class="capture-panel capture-panel--main">
      <div class="capture-topbar">
        <div class="capture-topbar__left">
          <div
            v-for="tab in tabs"
            :key="tab"
            :class="['capture-topbar__tab', { 'is-active': activeTab === tab }]"
            @click="activeTab = tab"
          >
            <el-icon class="capture-topbar__tab-icon">
              <Link v-if="tabIconMap[tab] === 'Link'" />
              <Plus v-else />
            </el-icon>
            {{ tab }}
          </div>
        </div>

        <div class="capture-topbar__right">
          <el-button class="capture-ai-btn">AI采集优化</el-button>
          <el-dropdown>
            <el-button class="capture-setting-btn">
              采集设置
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>默认清洗规则</el-dropdown-item>
                <el-dropdown-item>默认发布模板</el-dropdown-item>
                <el-dropdown-item>平台匹配设置</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <div class="capture-workspace">
        <div class="capture-body-card">
          <div class="capture-body-card__header">
            <div>
              <div class="capture-body-card__title">{{ activeTab }}</div>
              <div class="capture-body-card__subtitle">{{ currentTabSubtitle }}</div>
            </div>
            <div class="capture-body-card__tools">
              <el-tag type="info">批量采集</el-tag>
              <el-tag type="success">自动清洗</el-tag>
              <el-tag type="warning">发布联动</el-tag>
            </div>
          </div>

          <div class="capture-stat-strip">
            <div class="capture-stat-card">
              <div class="capture-stat-card__label">待采集</div>
              <div class="capture-stat-card__value">{{ activeMetrics.pending }}</div>
            </div>
            <div class="capture-stat-card">
              <div class="capture-stat-card__label">格式异常</div>
              <div class="capture-stat-card__value capture-stat-card__value--danger">{{ activeMetrics.invalid }}</div>
            </div>
            <div class="capture-stat-card">
              <div class="capture-stat-card__label">目标平台</div>
              <div class="capture-stat-card__value capture-stat-card__value--sm">{{ selectedTargetPlatform }}</div>
            </div>
            <div class="capture-stat-card">
              <div class="capture-stat-card__label">认领模式</div>
              <div class="capture-stat-card__value capture-stat-card__value--sm">{{ autoClaim ? '开启' : '关闭' }}</div>
            </div>
          </div>

          <div v-if="activeTab === '链接采集'" class="capture-editor-shell capture-editor-shell--compact">
            <div class="capture-editor-shell__main">
              <div class="capture-editor-toolbar capture-editor-toolbar--erp">
                <div class="capture-editor-toolbar__left">
                  <span class="capture-editor-toolbar__title">链接采集输入区</span>
                  <span class="capture-editor-toolbar__desc">左侧主输入区支持批量链接粘贴，右侧可查看规则、快捷模板和最近动作</span>
                </div>
                <div class="capture-editor-toolbar__right">
                  <el-button size="small" @click="fillExampleInput">粘贴示例</el-button>
                  <el-button size="small">导入模板</el-button>
                  <el-button size="small" @click="clearLinkInput">清空</el-button>
                </div>
              </div>

              <div class="capture-editor-main-card">
                <div class="capture-editor-main-card__header">
                  <div>
                    <div class="capture-editor-main-card__title">商品链接 / 商品ID</div>
                    <div class="capture-editor-main-card__desc">一行一条，支持链接、ID、链接+标题混输</div>
                  </div>
                  <div class="capture-editor-main-card__actions">
                    <span class="capture-editor-main-card__tag">批量识别</span>
                    <span class="capture-editor-main-card__tag">智能清洗</span>
                  </div>
                </div>

                <LinkCaptureTab
                  v-model="inputText"
                  :placeholder="placeholder"
                  :valid-count="validPreviewCount"
                  :invalid-count="invalidPreviewCount"
                />
              </div>
            </div>

            <div class="capture-editor-shell__side">
              <div class="capture-side-card">
                <div class="capture-side-card__title">输入规则</div>
                <ul class="capture-side-card__list">
                  <li>每行一条数据，自动忽略空行</li>
                  <li>支持 `$$` / `||` 提取自定义标题</li>
                  <li>支持 1688 / Amazon / 淘宝 / 拼多多链接</li>
                  <li>支持产品ID直采</li>
                </ul>
              </div>

              <div class="capture-side-card">
                <div class="capture-side-card__title">快捷模板</div>
                <div class="capture-side-shortcuts">
                  <button type="button" class="capture-side-shortcuts__item" @click="fillExampleInput">
                    <span>标准链接模板</span>
                    <small>批量粘贴普通商品链接</small>
                  </button>
                  <button type="button" class="capture-side-shortcuts__item">
                    <span>链接 + 标题模板</span>
                    <small>适合做标题补充和搬运</small>
                  </button>
                  <button type="button" class="capture-side-shortcuts__item">
                    <span>商品ID模板</span>
                    <small>直接按商品ID快速采集</small>
                  </button>
                </div>
              </div>

              <div class="capture-side-card">
                <div class="capture-side-card__title">最近动作</div>
                <div class="capture-side-history">
                  <div class="capture-side-history__item">
                    <strong>最近提交</strong>
                    <span>{{ taskProgressRows.length > 0 ? `已有 ${taskProgressRows.length} 条任务进入列表` : '暂无最近提交记录' }}</span>
                  </div>
                  <div class="capture-side-history__item">
                    <strong>当前目标平台</strong>
                    <span>{{ selectedTargetPlatform }}</span>
                  </div>
                  <div class="capture-side-history__item">
                    <strong>当前有效识别</strong>
                    <span>{{ validPreviewCount }} 条</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ImportCaptureTab v-else-if="activeTab === '导入采集'" v-model="importText" />
          <KeywordCaptureTab v-else-if="activeTab === '关键词采集'" v-model="keywordForm" />
          <StoreCaptureTab v-else-if="activeTab === '整店采集'" v-model="storeForm" />
          <PlaceholderCaptureTab v-else :title="activeTab" />

          <div v-if="activeTab === '链接采集'" class="capture-link-mode-strip">
            <div class="capture-link-mode-strip__item is-primary">
              <el-icon><Link /></el-icon>
              <span>链接直贴识别</span>
            </div>
            <div class="capture-link-mode-strip__item">
              <el-icon><Plus /></el-icon>
              <span>自定义标题补充</span>
            </div>
            <div class="capture-link-mode-strip__item">
              <el-icon><Link /></el-icon>
              <span>多平台混贴采集</span>
            </div>
          </div>

          <div class="capture-input-guide">
            <div class="capture-input-guide__title">输入示例</div>
            <div class="capture-input-guide__items">
              <span>https://detail.1688.com/offer/xxx.html</span>
              <span>链接$$自定义标题</span>
              <span>链接||自定义标题</span>
              <span>Amazon / 淘宝 / 拼多多链接</span>
              <span>产品ID</span>
            </div>
          </div>
        </div>

        <div class="capture-platform-wrap mimic-panel mimic-panel--tight" :class="{ 'is-link-focus': activeTab === '链接采集' }">
          <div class="capture-platform-section__header capture-platform-section__header--rebuilt">
            <div>
              <div class="capture-platform-section__title">平台支持区</div>
              <div class="capture-platform-section__subtitle">点击图标直接跳转平台源站，按分类快速筛选</div>
            </div>
            <div class="capture-platform-section__meta">当前展示 {{ filteredPlatforms.length }} 个平台</div>
          </div>

          <div class="capture-platform-divider"></div>

          <div class="capture-platform__toolbar capture-platform__toolbar--rebuilt">
            <div class="capture-platform__protocol">
              <el-checkbox v-model="respectProtocol">遵守协议</el-checkbox>
              <span class="capture-platform__protocol-note">平台图标内置超链接，点击图标即可直达官网</span>
            </div>
            <el-radio-group v-model="activeCategory" class="platform-category-group">
              <el-radio-button v-for="category in platformCategories" :key="category" :value="category">
                {{ category }}
              </el-radio-button>
            </el-radio-group>
          </div>

          <div class="platform-grid">
            <a
              v-for="item in filteredPlatforms"
              :key="item.name"
              :href="item.link"
              target="_blank"
              rel="noopener noreferrer"
              class="platform-item"
              :title="`打开 ${item.name}`"
              @click.stop
            >
              <div class="icon-wrapper" v-html="item.icon"></div>
              <span class="platform-name">{{ item.name }}</span>
              <span class="external-link-icon">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="capture-progress-panel mimic-panel">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">采集任务进度</div>
          <div class="panel-subtitle">提交后自动轮询异步任务状态，后续将切换 WebSocket 实时回传</div>
        </div>
        <el-button text type="primary" @click="loadProgress">刷新</el-button>
      </div>

      <div class="capture-progress-summary">
        <div class="capture-progress-summary__item">
          <span>总任务</span>
          <strong>{{ progressSummary.total }}</strong>
        </div>
        <div class="capture-progress-summary__item is-active">
          <span>进行中</span>
          <strong>{{ progressSummary.active }}</strong>
        </div>
        <div class="capture-progress-summary__item is-success">
          <span>成功</span>
          <strong>{{ progressSummary.success }}</strong>
        </div>
        <div class="capture-progress-summary__item is-danger">
          <span>失败</span>
          <strong>{{ progressSummary.failed }}</strong>
        </div>
      </div>

      <div v-if="submitting" class="capture-loading-row">
        <el-progress :percentage="submitProgress" status="success" />
      </div>

      <el-table :data="taskProgressRows" stripe>
        <el-table-column prop="id" label="任务ID" width="90" />
        <el-table-column prop="platform" label="来源平台" min-width="120" />
        <el-table-column prop="raw_url" label="原始链接 / ID" min-width="260" show-overflow-tooltip />
        <el-table-column prop="custom_title" label="自定义标题" min-width="180" />
        <el-table-column prop="status_label" label="状态" width="100" />
        <el-table-column label="进度" min-width="180">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" :stroke-width="10" />
          </template>
        </el-table-column>
      </el-table>
    </section>

    <div class="capture-footer mimic-footer">
      <div class="capture-footer__left">
        <el-checkbox v-model="autoClaim">自动认领（发布）到平台</el-checkbox>
        <span class="capture-footer__hint">未授权店铺提示</span>
        <el-link type="primary" underline="never">点击授权</el-link>
      </div>
      <div class="capture-footer__right">
        <div class="capture-footer__mode-note">当前目标：{{ selectedTargetPlatform }}</div>
        <el-button class="capture-footer__button" :disabled="activeTab === '1688AI选品' || activeTab === '货盘采集' || activeTab === '插件采集' || activeTab === '店铺互采'" @click="handleSubmit('claim')">采集并自动认领</el-button>
        <el-button class="capture-footer__button capture-footer__button--success" type="success" :disabled="activeTab === '1688AI选品' || activeTab === '货盘采集' || activeTab === '插件采集' || activeTab === '店铺互采'" @click="handleSubmit('publish')">采集并自动发布</el-button>
        <el-button class="capture-footer__gear" circle>
          <el-icon><Setting /></el-icon>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowDown, Link, Plus, Setting } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

import {
  fetchCapturePlatforms,
  fetchCaptureProgress,
  submitCapture,
  type CapturePlatform,
  type CapturePlatformGroup,
  type CaptureTaskResult
} from '@/api/capture'
import ImportCaptureTab from './capture-tabs/ImportCaptureTab.vue'
import KeywordCaptureTab from './capture-tabs/KeywordCaptureTab.vue'
import LinkCaptureTab from './capture-tabs/LinkCaptureTab.vue'
import PlaceholderCaptureTab from './capture-tabs/PlaceholderCaptureTab.vue'
import StoreCaptureTab from './capture-tabs/StoreCaptureTab.vue'

const tabs = ['链接采集', '导入采集', '1688AI选品', '货盘采集', '关键词采集', '整店采集', '插件采集', '店铺互采']
const tabIconMap: Record<string, 'Link' | 'Plus'> = {
  '链接采集': 'Link',
  '导入采集': 'Plus',
  '1688AI选品': 'Plus',
  '货盘采集': 'Plus',
  '关键词采集': 'Plus',
  '整店采集': 'Plus',
  '插件采集': 'Plus',
  '店铺互采': 'Plus'
}
const platformLinkMarks: Record<string, string> = {
  '1688': '链',
  '淘宝': '链',
  '天猫': '链',
  '义乌购': '链',
  '浙宝网': '链',
  'Vvic': '链',
  '货捕头': '链',
  '唯品会': '链',
  '拼多多': '链',
  'Amazon': '链'
}
const platformUrlMap: Record<string, string> = {
  '1688': 'https://www.1688.com/',
  '淘宝': 'https://www.taobao.com/',
  '天猫': 'https://www.tmall.com/',
  '义乌购': 'https://www.yiwugo.com/',
  '浙宝网': 'https://www.zbiao.com/',
  'Vvic': 'https://www.vvic.com/',
  '货捕头': 'https://www.hznzcn.com/',
  '四季青': 'https://www.sjq.cn/',
  '唯品会': 'https://www.vip.com/',
  '拍酷网': 'https://www.paiku.com/',
  '购途': 'https://www.go2.cn/',
  '搜鞋网': 'https://www.sooxie.com/',
  '衣联网': 'https://www.eelly.com/',
  '未授权': 'https://www.1688.com/',
  '幸福街': 'https://www.xfj.cn/',
  '生意网': 'https://www.3e3e.cn/',
  '折800': 'https://www.zhe800.com/',
  '二童网': 'https://www.2tong.cn/',
  '51网': 'https://www.51wang.com/',
  '找家纺': 'https://www.zhaojiafang.com/',
  '纺织宝': 'https://www.tnc.com.cn/',
  '91家纺': 'https://www.91jf.com/',
  '591': 'https://www.591.com.tw/',
  '必要': 'https://www.biyaa.com/',
  '开山网': 'https://www.k3.cn/',
  '17青创': 'https://www.17qcc.com/',
  '拼多多': 'https://mobile.yangkeduo.com/',
  'Amazon': 'https://www.amazon.com/'
}
const tabSubtitleMap: Record<string, string> = {
  '链接采集': '一行一个商品链接 / 产品ID，支持自定义标题、批量采集、自动认领与自动发布',
  '导入采集': '上传 Excel / CSV 模板批量导入采集任务，适合大批量运营处理',
  '关键词采集': '按关键词批量抓取候选商品，适合新品搜款、爆品筛选和竞品监控',
  '整店采集': '按店铺链接或店铺ID抓取整店商品，适合店铺搬运和整店分析',
  '1688AI选品': '通过 AI 对 1688 商品进行筛选推荐，适合快速选款',
  '货盘采集': '基于货盘链接或供货源批量接入商品池',
  '插件采集': '通过浏览器插件同步采集结果与选品记录',
  '店铺互采': '在多个店铺来源之间进行交叉采集和映射'
}
const placeholder = `请按以下任意格式逐行输入：
1. 直接链接：https://detail.1688.com/offer/xxx.html
2. 链接$$自定义标题：https://detail.1688.com/offer/xxx.html$$便携榨汁杯
3. 链接||自定义标题：https://detail.1688.com/offer/xxx.html||爆款标题
4. 产品ID：687654321098
5. Amazon / 淘宝 / 拼多多 / 混合平台商品链接`
const urlPattern = /^https?:\/\/[^\s]+$/i
const productIdPattern = /^[A-Za-z0-9_-]{6,64}$/

const activeTab = ref('链接采集')
const inputText = ref('')
const importText = ref('')
type KeywordForm = {
  keywordText: string
  platform: string
  limit: number
  sortType: string
  dedupe: boolean
  attachWordsToTitle: boolean
}

type StoreForm = {
  singleStore: string
  batchStores: string
  scope: string
  limit: number
  autoPaging: boolean
  dedupe: boolean
  includeVariants: boolean
}

const keywordForm = ref<KeywordForm>({
  keywordText: 'portable blender\ndesk lamp\nstorage rack',
  platform: '1688',
  limit: 50,
  sortType: 'default',
  dedupe: true,
  attachWordsToTitle: true
})
const storeForm = ref<StoreForm>({
  singleStore: '',
  batchStores: 'shop-alpha\nshop-beta',
  scope: 'all',
  limit: 200,
  autoPaging: true,
  dedupe: true,
  includeVariants: true
})
const respectProtocol = ref(true)
const autoClaim = ref(false)
const activeGroup = ref('all')
const groups = ref<CapturePlatformGroup[]>([])
const platforms = ref<CapturePlatform[]>([])
const selectedTargetPlatform = ref('1688')
const activeCategory = ref('全部')
const submitting = ref(false)
const submitProgress = ref(0)
const taskProgressRows = ref<CaptureTaskResult[]>([])
const progressSummary = ref({
  total: 0,
  active: 0,
  success: 0,
  failed: 0
})
let progressTimer: number | null = null

const currentTabSubtitle = computed(() => tabSubtitleMap[activeTab.value] ?? '当前模式配置中')
const parsedLines = computed(() =>
  inputText.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const base = line.includes('$$') ? line.split('$$', 1)[0].trim() : line.includes('||') ? line.split('||', 1)[0].trim() : line
      return {
        line,
        valid: urlPattern.test(base) || productIdPattern.test(base)
      }
    })
)

const validPreviewCount = computed(() => parsedLines.value.filter((item: { line: string; valid: boolean }) => item.valid).length)
const invalidPreviewCount = computed(() => parsedLines.value.filter((item: { line: string; valid: boolean }) => !item.valid).length)
const importRows = computed(() =>
  importText.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const normalized = line.replace(/\t/g, ',')
      const base = normalized.split(',')[0]?.trim() ?? ''
      return {
        line,
        valid: urlPattern.test(base) || productIdPattern.test(base)
      }
    })
)
const keywordRows = computed(() =>
  keywordForm.value.keywordText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
)
const storeRows = computed(() =>
  [storeForm.value.singleStore, ...storeForm.value.batchStores.split('\n')]
    .map((line) => line.trim())
    .filter(Boolean)
)
const activeMetrics = computed(() => {
  if (activeTab.value === '链接采集') {
    return {
      pending: validPreviewCount.value,
      invalid: invalidPreviewCount.value
    }
  }

  if (activeTab.value === '导入采集') {
    return {
      pending: importRows.value.filter((item: { line: string; valid: boolean }) => item.valid).length,
      invalid: importRows.value.filter((item: { line: string; valid: boolean }) => !item.valid).length
    }
  }

  if (activeTab.value === '关键词采集') {
    return {
      pending: keywordRows.value.length,
      invalid: 0
    }
  }

  if (activeTab.value === '整店采集') {
    return {
      pending: storeRows.value.length,
      invalid: 0
    }
  }

  return {
    pending: 0,
    invalid: 0
  }
})
type PlatformGridItem = {
  name: string
  icon: string
  link: string
  category: string
}

function makePlatformIcon(label: string, background: string, fontSize = 16) {
  return `
    <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="2" y="2" width="44" height="44" rx="14" fill="${background}" />
      <text x="24" y="30" text-anchor="middle" font-size="${fontSize}" font-weight="800" fill="#fff">${label}</text>
    </svg>
  `
}

const platformGridItems = ref<PlatformGridItem[]>([
  { name: '1688', icon: makePlatformIcon('1688', '#ff7a00', 14), link: 'https://www.1688.com/', category: '百货' },
  { name: '淘宝', icon: makePlatformIcon('淘', '#ff6a00'), link: 'https://www.taobao.com/', category: '服装' },
  { name: '天猫', icon: makePlatformIcon('猫', '#111111'), link: 'https://www.tmall.com/', category: '服装' },
  { name: '义乌购', icon: makePlatformIcon('义', '#10b981'), link: 'https://www.yiwugo.com/', category: '百货' },
  { name: '浙宝网', icon: makePlatformIcon('浙', '#0f766e'), link: 'https://www.zbiao.com/', category: '综合' },
  { name: 'Vvic', icon: makePlatformIcon('V', '#8b5cf6'), link: 'https://www.vvic.com/', category: '服装' },
  { name: '货捕头', icon: makePlatformIcon('货', '#f59e0b'), link: 'https://www.hznzcn.com/', category: '综合' },
  { name: '四季青', icon: makePlatformIcon('四', '#0ea5e9'), link: 'https://www.sjq.cn/', category: '服装' },
  { name: '唯品会', icon: makePlatformIcon('唯', '#ec4899'), link: 'https://www.vip.com/', category: '服装' },
  { name: '拍酷网', icon: makePlatformIcon('拍', '#6366f1'), link: 'https://www.paiku.com/', category: '服装' },
  { name: '购途', icon: makePlatformIcon('购', '#f97316'), link: 'https://www.go2.cn/', category: '鞋靴' },
  { name: '搜鞋网', icon: makePlatformIcon('鞋', '#f43f5e'), link: 'https://www.sooxie.com/', category: '鞋靴' },
  { name: '衣联网', icon: makePlatformIcon('衣', '#06b6d4'), link: 'https://www.eelly.com/', category: '服装' },
  { name: '幸福街', icon: makePlatformIcon('幸', '#f59e0b'), link: 'https://www.xfj.cn/', category: '综合' },
  { name: '生意网', icon: makePlatformIcon('生', '#10b981'), link: 'https://www.3e3e.cn/', category: '服装' },
  { name: '折800', icon: makePlatformIcon('折', '#ef4444'), link: 'https://www.zhe800.com/', category: '百货' },
  { name: '二童网', icon: makePlatformIcon('童', '#ec4899'), link: 'https://www.2tong.cn/', category: '服装' },
  { name: '51网', icon: makePlatformIcon('51', '#3b82f6', 14), link: 'https://www.51wang.com/', category: '百货' },
  { name: '找家纺', icon: makePlatformIcon('纺', '#14b8a6'), link: 'https://www.zhaojiafang.com/', category: '家纺' },
  { name: '纺织宝', icon: makePlatformIcon('宝', '#0f766e'), link: 'https://www.tnc.com.cn/', category: '家纺' },
  { name: '91家纺', icon: makePlatformIcon('91', '#22c55e', 14), link: 'https://www.91jf.com/', category: '家纺' },
  { name: '591', icon: makePlatformIcon('591', '#16a34a', 11), link: 'https://www.591.com.tw/', category: '家纺' },
  { name: '必要', icon: makePlatformIcon('必', '#8b5cf6'), link: 'https://www.biyaa.com/', category: '综合' },
  { name: '开山网', icon: makePlatformIcon('开', '#f97316'), link: 'https://www.k3.cn/', category: '鞋靴' },
  { name: '17青创', icon: makePlatformIcon('17', '#06b6d4', 14), link: 'https://www.17qcc.com/', category: '服装' },
  { name: '拼多多', icon: makePlatformIcon('拼', '#ef4444'), link: 'https://mobile.yangkeduo.com/', category: '百货' },
  { name: 'Amazon', icon: makePlatformIcon('A', '#111827'), link: 'https://www.amazon.com/', category: '综合' }
])

const platformCategories = ['全部', '百货', '服装', '鞋靴', '家纺', '综合']

const filteredPlatforms = computed(() =>
  activeCategory.value === '全部'
    ? platformGridItems.value
    : platformGridItems.value.filter((item) => item.category === activeCategory.value)
)

function selectPlatform(code: string) {
  selectedTargetPlatform.value = code
}

function fillExampleInput() {
  inputText.value = [
    'https://detail.1688.com/offer/765432100001.html$$便携榨汁杯',
    'https://www.amazon.com/dp/B0C1234567||Amazon样品标题',
    '687654321098'
  ].join('\n')
}

function clearLinkInput() {
  inputText.value = ''
}

async function loadPlatforms() {
  const response = await fetchCapturePlatforms()
  groups.value = response.groups
  platforms.value = response.platforms
  if (!selectedTargetPlatform.value && response.platforms.length > 0) {
    selectedTargetPlatform.value = response.platforms[0].code
  }
}

async function loadProgress() {
  const response = await fetchCaptureProgress({
    limit: '20'
  })
  taskProgressRows.value = response.items
  progressSummary.value = response.summary
}

function startPolling() {
  stopPolling()
  progressTimer = window.setInterval(async () => {
    await loadProgress()
  }, 3000)
}

function stopPolling() {
  if (progressTimer) {
    window.clearInterval(progressTimer)
    progressTimer = null
  }
}

async function handleSubmit(mode: 'claim' | 'publish') {
  const validItems = parsedLines.value.filter((item: { line: string; valid: boolean }) => item.valid)
  const validImportItems = importRows.value.filter((item: { line: string; valid: boolean }) => item.valid)
  const target = platforms.value.find((item: CapturePlatform) => item.code === selectedTargetPlatform.value)

  if (autoClaim.value && target && !target.authorized) {
    ElMessage.error('当前目标店铺未授权，请先点击授权')
    return
  }

  let payload

  if (activeTab.value === '链接采集') {
    if (validItems.length === 0) {
      ElMessage.warning('请先输入至少一条合法链接或产品ID')
      return
    }

    payload = {
      items: validItems.map((item) => ({
        line: item.line,
        platform: selectedTargetPlatform.value
      })),
      mode,
      target_platform: selectedTargetPlatform.value,
      auto_claim: autoClaim.value,
      respect_protocol: respectProtocol.value,
      capture_type: 'link' as const
    }
  } else if (activeTab.value === '导入采集') {
    if (validImportItems.length === 0) {
      ElMessage.warning('请先准备至少一条可导入内容')
      return
    }

    payload = {
      items: validImportItems.map((item) => ({
        line: item.line,
        platform: selectedTargetPlatform.value
      })),
      mode,
      target_platform: selectedTargetPlatform.value,
      auto_claim: autoClaim.value,
      respect_protocol: respectProtocol.value,
      capture_type: 'import' as const
    }
  } else if (activeTab.value === '关键词采集') {
    if (keywordRows.value.length === 0) {
      ElMessage.warning('请先输入关键词')
      return
    }

    payload = {
      items: keywordRows.value.map((item: string) => ({
        line: item,
        platform: keywordForm.value.platform
      })),
      mode,
      target_platform: selectedTargetPlatform.value,
      auto_claim: autoClaim.value,
      respect_protocol: respectProtocol.value,
      capture_type: 'keyword' as const,
      keywords: keywordRows.value,
      keyword_platform: keywordForm.value.platform,
      keyword_limit: keywordForm.value.limit,
      sort_type: keywordForm.value.sortType
    }
  } else if (activeTab.value === '整店采集') {
    if (storeRows.value.length === 0) {
      ElMessage.warning('请先输入店铺链接或店铺ID')
      return
    }

    payload = {
      items: storeRows.value.map((item: string) => ({
        line: item,
        platform: selectedTargetPlatform.value
      })),
      mode,
      target_platform: selectedTargetPlatform.value,
      auto_claim: autoClaim.value,
      respect_protocol: respectProtocol.value,
      capture_type: 'store' as const,
      stores: storeRows.value,
      store_scope: storeForm.value.scope,
      store_limit: storeForm.value.limit
    }
  } else {
    ElMessage.info(`${activeTab.value} 正在接入中，当前暂未开放提交`)
    return
  }

  submitting.value = true
  submitProgress.value = 25

  try {
    const response = await submitCapture(payload)

    submitProgress.value = 100
    taskProgressRows.value = response.tasks
    await loadProgress()
    if (response.invalid_lines.length > 0) {
      ElMessage.warning(`已忽略 ${response.invalid_lines.length} 条无效输入`)
    } else {
      ElMessage.success(`成功提交 ${response.created_count} 条采集任务`)
    }
    startPolling()
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '采集提交失败')
  } finally {
    window.setTimeout(() => {
      submitting.value = false
      submitProgress.value = 0
    }, 800)
  }
}

onMounted(async () => {
  await loadPlatforms()
  await loadProgress()
})

onBeforeUnmount(() => {
  stopPolling()
})
</script>

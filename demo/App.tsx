import { useEffect, useState } from "react";
import {
  Bell,
  Calendar,
  Compass,
  Download,
  Edit3,
  Heart,
  Layers,
  MapPin,
  Moon,
  MoreHorizontal,
  Plus,
  Search,
  Share2,
  Shield,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import {
  ActionSheet,
  AlertDialog,
  Badge,
  Button,
  Checkbox,
  Chip,
  ChipGroup,
  Collapse,
  DatePicker,
  DateRangePicker,
  Drawer,
  EmptyState,
  HelpTooltip,
  ImageLightbox,
  Input,
  ListCell,
  ListGroup,
  Modal,
  MonthPicker,
  MyDesignProvider,
  OtpInput,
  PhotoUploader,
  PopoverMenu,
  Progress,
  SegmentedControl,
  Select,
  Skeleton,
  Stepper,
  Switch,
  Tabs,
  Tag,
  TextArea,
  TimeRangeField,
  ToastProvider,
  Tooltip,
  YearPicker,
  useTheme,
  useToast,
  type DateRangeValue,
  type LightboxImageItem,
  type MyDesignTheme,
  type PhotoUploadItem,
  type TimeRangeValue,
} from "../src";
import "./demo.css";

function makeSvgSample(bg1: string, bg2: string, label: string, sub: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="800" height="560" fill="url(#g)"/>
    <circle cx="620" cy="140" r="95" fill="rgba(255,255,255,0.14)"/>
    <circle cx="180" cy="430" r="140" fill="rgba(255,255,255,0.08)"/>
    <text x="64" y="420" font-family="sans-serif" font-size="44" font-weight="600" fill="#ffffff">${label}</text>
    <text x="64" y="468" font-family="sans-serif" font-size="22" fill="rgba(255,255,255,0.82)">${sub}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SAMPLE_PHOTOS: PhotoUploadItem[] = [
  {
    id: "p1",
    name: "京都岚山清晨",
    tag: "Day 1",
    url: makeSvgSample("#146c69", "#0f3848", "京都 · 岚山竹林", "07:30 · 清晨漫步"),
  },
  {
    id: "p2",
    name: "大理洱海落日",
    tag: "Day 2",
    url: makeSvgSample("#c5862b", "#7c3f18", "大理 · 洱海西岸", "18:45 · 日落骑行"),
  },
  {
    id: "p3",
    name: "暗夜星图营地",
    tag: "Day 3",
    url: makeSvgSample("#28397a", "#0d172c", "川西 · 星空营地", "22:15 · 银河观测"),
  },
];

const CITY_OPTIONS = [
  { value: "kyoto", label: "京都", description: "日本 · 关西历史古都", icon: <MapPin size={15} /> },
  { value: "dali", label: "大理", description: "中国云南 · 苍山洱海", icon: <MapPin size={15} /> },
  { value: "chengdu", label: "成都", description: "中国四川 · 慢生活与美食", icon: <MapPin size={15} /> },
  { value: "tokyo", label: "东京", description: "日本 · 关东都市圈", icon: <MapPin size={15} /> },
  { value: "xiamen", label: "厦门", description: "中国福建 · 海滨环岛", icon: <MapPin size={15} /> },
];

function ShowcaseInner({ initialPreview }: { initialPreview?: string }) {
  const { theme, toggleTheme } = useTheme();
  const toastApi = useToast();

  // Form states
  const [tripName, setTripName] = useState("秋日关西慢游手账");
  const [note, setNote] = useState("避开人流高峰，优先选择安静的庭院与咖啡馆。");
  const [city, setCity] = useState<string | undefined>("kyoto");
  const [singleDate, setSingleDate] = useState("2026-10-18");
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    startDate: "2026-10-18",
    endDate: "2026-10-23",
  });
  const [month, setMonth] = useState("2026-10");
  const [year, setYear] = useState<number | undefined>(2026);
  const [timeRange, setTimeRange] = useState<TimeRangeValue>({
    mode: "RANGE",
    start: "09:00",
    end: "11:30",
  });
  const [days, setDays] = useState<number | undefined>(6);
  const [otp, setOtp] = useState("4829");
  const [notifyOn, setNotifyOn] = useState(true);
  const [quietOn, setQuietOn] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [pace, setPace] = useState<string | undefined>("balanced");
  const [interests, setInterests] = useState<string[]>(["culture", "walk"]);
  const [selectedTags, setSelectedTags] = useState<string[]>(["京都", "奈良", "宇治"]);
  const [viewMode, setViewMode] = useState<string>("timeline");
  const [activeTab, setActiveTab] = useState<string>("schedule");

  // Media & Overlays
  const [photos, setPhotos] = useState<PhotoUploadItem[]>(SAMPLE_PHOTOS);
  const [lightboxOpen, setLightboxOpen] = useState(initialPreview === "lightbox");
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [modalOpen, setModalOpen] = useState(initialPreview === "modal");
  const [alertOpen, setAlertOpen] = useState(initialPreview === "alert");
  const [drawerOpen, setDrawerOpen] = useState(initialPreview === "drawer");
  const [sheetOpen, setSheetOpen] = useState(initialPreview === "sheet");

  useEffect(() => {
    if (initialPreview === "toast") {
      toastApi.success("行程已保存到本机", {
        title: "保存成功",
        actionLabel: "撤销",
        duration: 0,
        onAction: () => undefined,
      });
    }
  }, [initialPreview]);

  const lightboxImages: LightboxImageItem[] = photos.map((p) => ({
    id: p.id,
    src: p.url,
    alt: p.name,
    caption: `${p.tag ? `${p.tag} · ` : ""}${p.name}`,
  }));

  return (
    <div className="demo-shell">
      <header className="demo-topbar">
        <div className="demo-brand">
          <span className="demo-brand-mark" aria-hidden="true">
            <Sparkles size={18} strokeWidth={2} />
          </span>
          <div>
            <h1 className="demo-brand-title">MyDesign</h1>
            <span className="demo-brand-sub">React 19 · Mobile-First · Dual-Theme UI Kit</span>
          </div>
        </div>

        <div className="demo-row">
          <Badge tone="accent" dot>
            v0.1.0
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            icon={theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            onClick={toggleTheme}
          >
            {theme === "light" ? "暗夜主题" : "日间主题"}
          </Button>
        </div>
      </header>

      <main className="demo-main">
        {/* Hero & Tokens */}
        <section id="preview-hero" className="demo-hero">
          <div>
            <h2>MyDesign 独立组件系统</h2>
            <p>
              面向现代 Web / PWA 与移动端 WebView 的原创 React 19 + TypeScript 组件库。
              内置三层 Design Token、亮暗双主题、统一浮层定位引擎、真手势底抽与 WCAG AA/AAA 无障碍标准。
            </p>
          </div>
          <div className="demo-swatches" aria-label="核心色板">
            <span className="demo-swatch">
              <i style={{ background: "var(--my-accent)" }} />
              Accent
            </span>
            <span className="demo-swatch">
              <i style={{ background: "var(--my-gold)" }} />
              Gold
            </span>
            <span className="demo-swatch">
              <i style={{ background: "var(--my-violet)" }} />
              Violet
            </span>
            <span className="demo-swatch">
              <i style={{ background: "var(--my-success)" }} />
              Success
            </span>
            <span className="demo-swatch">
              <i style={{ background: "var(--my-danger)" }} />
              Danger
            </span>
          </div>
        </section>

        {/* Section 1: Buttons, Badges, Tags, Feedback */}
        <section id="preview-general" className="demo-section">
          <div className="demo-section-head">
            <h3>通用与反馈（Button / Badge / Tag / Toast / Tooltip / Progress / Skeleton）</h3>
            <span>保留文案 Loading · 单队列防重叠 Toast · 碰撞翻转 Tooltip</span>
          </div>

          <div className="demo-grid-2">
            <div className="demo-stack">
              <div>
                <p className="demo-sublabel">按钮变体与尺寸</p>
                <div className="demo-row">
                  <Button variant="primary" icon={<Plus size={16} />}>
                    新建旅程
                  </Button>
                  <Button variant="secondary" icon={<Share2 size={15} />}>
                    分享行程
                  </Button>
                  <Button variant="ghost">次要操作</Button>
                  <Button variant="danger" icon={<Trash2 size={15} />}>
                    删除
                  </Button>
                  <Button variant="danger-solid">彻底清除</Button>
                  <Button variant="primary" loading loadingText="保存中…">
                    保存
                  </Button>
                  <Button variant="secondary" disabled>
                    已禁用
                  </Button>
                  <Button variant="icon" aria-label="搜索">
                    <Search size={17} />
                  </Button>
                </div>
              </div>

              <div>
                <p className="demo-sublabel">徽标（Badge）与可关闭标签（Tag）</p>
                <div className="demo-row">
                  <Badge tone="accent" dot>
                    进行中
                  </Badge>
                  <Badge tone="gold">已点亮 18 城</Badge>
                  <Badge tone="violet">AI 推荐</Badge>
                  <Badge tone="success">已保存</Badge>
                  <Badge tone="warning">待核对</Badge>
                  <Badge tone="danger" count={120} maxCount={99} />
                </div>
                <div className="demo-row" style={{ marginTop: 10 }}>
                  {selectedTags.map((cityTag) => (
                    <Tag
                      key={cityTag}
                      tone="accent"
                      icon={<MapPin size={12} />}
                      closable
                      onClose={() =>
                        setSelectedTags((prev) => prev.filter((item) => item !== cityTag))
                      }
                    >
                      {cityTag}
                    </Tag>
                  ))}
                  {selectedTags.length < 3 ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedTags(["京都", "奈良", "宇治"])}
                    >
                      重置标签
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="demo-stack">
              <div>
                <p className="demo-sublabel">轻提示队列（Toast）与边界自适应提示（Tooltip）</p>
                <div className="demo-row">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      toastApi.success("已点亮「京都」并保存手记", {
                        actionLabel: "撤销",
                        onAction: () => toastApi.info("已撤销本次点亮"),
                      })
                    }
                  >
                    触发成功 Toast
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toastApi.warning("检测到离线状态，更改暂存本机")}
                  >
                    触发提醒 Toast
                  </Button>
                  <Tooltip content="Portal 挂载，靠近屏幕边缘会自动上下翻转并限制宽度">
                    <Button size="sm" variant="ghost">
                      悬停查看 Tooltip
                    </Button>
                  </Tooltip>
                  <HelpTooltip
                    label="数据隐私说明"
                    content="你的照片原图与位置信息仅保存在当前设备本机，不会自动上传。"
                  />
                </div>
              </div>

              <div className="demo-card-inset demo-stack">
                <Progress value={72} label="AI 行程生成进度" showValue />
                <Progress indeterminate label="同步校验中" size="sm" />
                <div className="demo-row" style={{ alignItems: "flex-start" }}>
                  <Skeleton variant="circle" />
                  <div style={{ flex: 1 }}>
                    <Skeleton variant="text" lines={2} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Forms, Inputs, Switches, Chips, Segmented, Stepper, OTP */}
        <section id="preview-forms" className="demo-section">
          <div className="demo-section-head">
            <h3>表单与选择控件（Input / Select / Chip / Segmented / Stepper / Switch / OTP）</h3>
            <span>IME 防误提交 · Filter 对勾选中态 · ResizeObserver 动态滑块</span>
          </div>

          <div className="demo-grid-2">
            <div className="demo-stack">
              <Input
                label="旅程名称"
                required
                prefix={<Compass size={16} />}
                value={tripName}
                maxLength={40}
                showCount
                clearable
                helpText="支持中文输入法组合态保护，按回车安全确认"
                onChange={(e) => setTripName(e.target.value)}
                onClear={() => setTripName("")}
                onEnterConfirm={(val) => toastApi.info(`已确认名称：${val}`)}
              />

              <Select
                label="目的地城市"
                searchable
                clearable
                options={CITY_OPTIONS}
                value={city}
                onChange={setCity}
                helpText="桌面端为可搜索浮层，手机端自动切换为可下拉关闭底抽"
              />

              <TextArea
                label="旅行备注"
                rows={3}
                maxLength={200}
                showCount
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />

              <OtpInput
                label="短信验证码（支持整段粘贴）"
                length={6}
                value={otp}
                onChange={setOtp}
                onComplete={(code) => toastApi.success(`验证码 ${code} 已填完`)}
              />
            </div>

            <div className="demo-stack">
              <div>
                <p className="demo-sublabel">分段控制（SegmentedControl · 动态宽度滑块）</p>
                <SegmentedControl
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    { value: "timeline", label: "每日时间线" },
                    { value: "map", label: "记忆星图" },
                    { value: "album", label: "照片档案" },
                  ]}
                />
              </div>

              <div>
                <p className="demo-sublabel">单选与多选胶囊（ChipGroup · 选中带对勾）</p>
                <div className="demo-stack">
                  <ChipGroup
                    mode="single"
                    ariaLabel="行程节奏"
                    allowUnlimited
                    value={pace}
                    onChange={setPace}
                    options={[
                      { value: "relaxed", label: "宽松慢游" },
                      { value: "balanced", label: "节奏适中" },
                      { value: "compact", label: "高效打卡" },
                    ]}
                  />
                  <ChipGroup
                    mode="multiple"
                    ariaLabel="旅行兴趣"
                    max={3}
                    value={interests}
                    onChange={setInterests}
                    options={[
                      { value: "culture", label: "文化体验" },
                      { value: "walk", label: "城市漫步" },
                      { value: "nature", label: "自然风光" },
                      { value: "food", label: "在地美食" },
                    ]}
                  />
                  <div className="demo-row">
                    <Chip selected closable onRemove={() => toastApi.info("移除了已选城市")}>
                      已选：京都
                    </Chip>
                  </div>
                </div>
              </div>

              <Stepper
                label="旅行天数（支持直接键入与长按连调）"
                value={days}
                min={1}
                max={30}
                unit="天"
                presets={[3, 5, 7, 10]}
                onChange={setDays}
              />

              <div className="demo-card-inset demo-stack">
                <Switch
                  checked={notifyOn}
                  onChange={setNotifyOn}
                  label="开启行前与行中提醒"
                  description="完全在本机按当地时区触发，无云端推送"
                />
                <Switch
                  checked={quietOn}
                  onChange={setQuietOn}
                  label="夜间免打扰（22:00 – 08:00）"
                />
                <Checkbox
                  checked={agreed}
                  onChange={setAgreed}
                  label="确认所选日期与城市归属无误"
                  description="可随时在旅程工作台中更正"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Date, Month, Year & Time Pickers */}
        <section id="preview-pickers" className="demo-section">
          <div className="demo-section-head">
            <h3>日期与时间控件（DatePicker / DateRangePicker / MonthPicker / YearPicker / TimeRangeField）</h3>
            <span>WAI-ARIA 完整网格键盘导航 · 桌面浮层 / 手机底抽双形态</span>
          </div>

          <div className="demo-grid-2">
            <div className="demo-stack">
              <DateRangePicker
                label="固定行程起止日期"
                value={dateRange}
                onChange={setDateRange}
                allowClear
              />
              <DatePicker
                label="单日到访日期"
                value={singleDate}
                onChange={setSingleDate}
                allowClear
              />
              <MonthPicker label="灵活出行月份" value={month} onChange={setMonth} allowClear />
              <YearPicker
                label="按年份筛选记忆"
                value={year}
                onChange={setYear}
                allowAll
                onSelectAll={() => setYear(undefined)}
              />
            </div>

            <div className="demo-card-inset">
              <TimeRangeField
                label="活动时段安排"
                value={timeRange}
                onChange={setTimeRange}
              />
            </div>
          </div>
        </section>

        {/* Section 4: Overlays, Navigation, Lists & Media */}
        <section id="preview-navigation" className="demo-section">
          <div className="demo-section-head">
            <h3>弹层、导航与媒体（Modal / AlertDialog / Drawer / ActionSheet / Tabs / Collapse / ListCell / Lightbox）</h3>
            <span>GPU 进退场动效 · 移动端真手势下滑关闭 · 完整焦点陷阱</span>
          </div>

          <div className="demo-row">
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              打开 Modal 对话框
            </Button>
            <Button variant="danger" onClick={() => setAlertOpen(true)}>
              打开 AlertDialog 守卫
            </Button>
            <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
              打开 Drawer / 手机底抽
            </Button>
            <Button variant="secondary" onClick={() => setSheetOpen(true)}>
              打开 ActionSheet
            </Button>
            <PopoverMenu
              title="更多旅程操作"
              trigger={
                <span className="demo-row" style={{ gap: 6 }}>
                  <MoreHorizontal size={16} /> PopoverMenu
                </span>
              }
              items={[
                { id: "edit", label: "重命名旅程", icon: <Edit3 size={15} />, onSelect: () => toastApi.info("点击了重命名") },
                { id: "export", label: "导出为 Markdown", icon: <Download size={15} />, checked: true, onSelect: () => toastApi.success("已导出 Markdown") },
                { id: "del", label: "移入回收站", icon: <Trash2 size={15} />, danger: true, dividerBefore: true, onSelect: () => setAlertOpen(true) },
              ]}
            />
          </div>

          <div className="demo-grid-2">
            <div className="demo-stack">
              <Tabs
                value={activeTab}
                onChange={setActiveTab}
                items={[
                  {
                    key: "schedule",
                    label: "每日安排",
                    icon: <Calendar size={15} />,
                    badge: 4,
                    content: (
                      <Collapse
                        accordion
                        defaultActiveKeys={["d1"]}
                        items={[
                          {
                            key: "d1",
                            title: "Day 1 · 抵达京都与鸭川夜步",
                            subtitle: "2026-10-18 · 3 项安排",
                            extra: <Badge tone="accent">已确认</Badge>,
                            content: "上午抵达关西机场，乘 Haruka 直达京都站；傍晚沿鸭川散步至先斗町晚餐。",
                          },
                          {
                            key: "d2",
                            title: "Day 2 · 岚山清晨竹林与天龙寺",
                            subtitle: "2026-10-19 · 4 项安排",
                            content: "建议 07:30 前进入竹林小径避开人流，随后游览天龙寺庭院并乘坐嵯峨野小火车。",
                          },
                        ]}
                      />
                    ),
                  },
                  {
                    key: "memories",
                    label: "照片回忆",
                    icon: <Heart size={15} />,
                    badge: photos.length,
                    content: (
                      <EmptyState
                        compact
                        icon={<Layers size={22} />}
                        title="按城市归档照片"
                        description="右侧照片上传器支持点击任意缩略图打开全屏缩放灯箱。"
                        action={
                          <Button size="sm" variant="primary" onClick={() => setLightboxOpen(true)}>
                            打开大图灯箱
                          </Button>
                        }
                      />
                    ),
                  },
                ]}
              />

              <ListGroup title="设置列表（ListGroup & ListCell）">
                <ListCell
                  icon={<Sliders size={18} />}
                  title="旅行偏好"
                  description="节奏、住宿与出行兴趣"
                  value="已配置"
                  onClick={() => toastApi.info("打开旅行偏好")}
                />
                <ListCell
                  icon={<Bell size={18} />}
                  title="本机通知提醒"
                  trailing={<Switch checked={notifyOn} onChange={setNotifyOn} ariaLabel="本机通知提醒" />}
                  arrow={false}
                />
                <ListCell
                  icon={<Shield size={18} />}
                  title="隐私与本机数据"
                  value="仅存于本机"
                  onClick={() => toastApi.info("打开隐私说明")}
                />
              </ListGroup>
            </div>

            <div className="demo-stack">
              <PhotoUploader
                label="随手打卡照片（点击缩略图可打开 ImageLightbox）"
                items={photos}
                maxCount={6}
                hint="支持拖拽上传或从手机相册多选，点击任意照片进入缩放预览灯箱"
                onAddFiles={(files) => {
                  const created = files.map((file, i) => ({
                    id: `u-${Date.now()}-${i}`,
                    name: file.name,
                    url: URL.createObjectURL(file),
                  }));
                  setPhotos((prev) => [...prev, ...created]);
                }}
                onRemove={(id) => setPhotos((prev) => prev.filter((item) => item.id !== id))}
                onPreview={(idx) => {
                  setLightboxIdx(idx);
                  setLightboxOpen(true);
                }}
              />

              <EmptyState
                compact
                icon={<Compass size={22} />}
                title="空状态卡片（EmptyState）"
                description="当列表尚无内容时，用清晰的行动入口引导用户迈出第一步。"
                action={
                  <Button size="sm" variant="primary" icon={<Plus size={14} />}>
                    开始第一段记录
                  </Button>
                }
              />
            </div>
          </div>
        </section>
      </main>

      {/* Live Overlays */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="为这段旅行起个名字"
        description="支持 Portal 渲染、焦点陷阱、背景滚锁与平滑进退场动画。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setModalOpen(false);
                toastApi.success("旅行名称已更新");
              }}
            >
              保存名称
            </Button>
          </>
        }
      >
        <Input
          label="旅行名称"
          value={tripName}
          maxLength={40}
          showCount
          clearable
          onChange={(e) => setTripName(e.target.value)}
          onClear={() => setTripName("")}
        />
      </Modal>

      <AlertDialog
        open={alertOpen}
        title="放弃未保存的修改？"
        description="当前表单有未保存的编辑内容，离开后将不会保留。此 L4 守卫阻断背景误触，默认聚焦安全取消键。"
        cancelLabel="继续编辑"
        confirmLabel="放弃并离开"
        confirmVariant="danger-solid"
        extraAction={{
          label: "先存为草稿",
          variant: "secondary",
          onClick: () => {
            setAlertOpen(false);
            toastApi.info("已为你保存为草稿");
          },
        }}
        onCancel={() => setAlertOpen(false)}
        onConfirm={() => {
          setAlertOpen(false);
          toastApi.warning("已放弃未保存更改");
        }}
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="编辑活动安排"
        subtitle="桌面右侧抽屉 · 手机支持顶部抓手下滑拖拽关闭"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setDrawerOpen(false);
                toastApi.success("活动安排已更新");
              }}
            >
              保存安排
            </Button>
          </>
        }
      >
        <div className="demo-stack">
          <Input label="活动名称" value="岚山竹林清晨漫步" onChange={() => undefined} />
          <TimeRangeField label="时段设置" value={timeRange} onChange={setTimeRange} />
          <Select label="所属城市" options={CITY_OPTIONS} value={city} onChange={setCity} />
        </div>
      </Drawer>

      <ActionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="更多旅程操作"
        description="移动端独立动作面板，支持下滑关闭"
        items={[
          { id: "rename", label: "重命名旅程", icon: <Edit3 size={17} />, onSelect: () => setModalOpen(true) },
          { id: "share", label: "分享行程单", description: "仅包含日程，不含隐私照片", icon: <Share2 size={17} />, onSelect: () => toastApi.info("已复制行程单") },
          { id: "delete", label: "删除这段旅程", icon: <Trash2 size={17} />, danger: true, dividerBefore: true, onSelect: () => setAlertOpen(true) },
        ]}
      />

      <ImageLightbox
        open={lightboxOpen}
        images={lightboxImages}
        index={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}

export function DemoApp() {
  const params =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const initialTheme: MyDesignTheme = params.get("theme") === "dark" ? "dark" : "light";
  const initialPreview = params.get("preview") ?? undefined;

  return (
    <MyDesignProvider defaultTheme={initialTheme}>
      <ToastProvider>
        <ShowcaseInner initialPreview={initialPreview} />
      </ToastProvider>
    </MyDesignProvider>
  );
}

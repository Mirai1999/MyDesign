# MyDesign

一套原创、轻量、移动端优先且原生支持 **React 19 + TypeScript** 的双主题（日间 / 暗夜）UI 设计组件控件库。

---

## 核心特性

- **原生 React 19 + 严格 TypeScript**：无遗留兼容层包袱，完整 ESM 产物与 `.d.ts` 类型声明（核心库 gzip 仅约 `24 KB` JS + `9 KB` CSS）。
- **三层 Design Token 与双主题引擎**：内置校准至 WCAG AA/AAA 对比度的 **Light（日间）** 与 **Dark（暗夜）** 两套完整主题，CJK 严格 `400 / 500 / 600` 三字重，全局 `tabular-nums` 等宽数字。
- **Headless 底层基础设施解耦**：
  - `useViewportProfile`：5 档宽度断点 + 手机横屏矮视口 + 软键盘感知；
  - `useOverlayPosition`：统一 Portal 浮层定位、视口边界自动上下翻转与左右防溢出；
  - `useFocusTrap` & `useScrollLock`：`inert` 背景隔离、焦点陷阱/恢复与防穿透滚锁；
  - `usePresence`：所有弹层与提示均具备平滑 GPU 进/退场动画；
  - `useSwipeDismiss`：移动端 BottomSheet 与 ActionSheet 真实下拉阻尼拖拽关闭手势。
- **移动端优先 + 桌面端零退化**：`Drawer`、`Select`、`DatePicker`、`DateRangePicker`、`MonthPicker`、`YearPicker`、`PopoverMenu` 在桌面端自动呈现为锚点浮层/右侧抽屉，在手机端无缝切换为支持手势下拉关闭的底部抽屉与操作表；触屏输入 `>= 16px` 防 iOS 缩放，交互热区 `>= 44×44px`。

---

## 组件预览图（Component Previews）

### 1. 通用与反馈（Button / Badge / Tag / Toast / Tooltip / Progress / Skeleton）

![通用与反馈组件预览](docs/previews/01-general-feedback-light.png)

### 2. 表单与选择控件（Input / TextArea / Select / Chip / SegmentedControl / Stepper / Switch / Checkbox / OtpInput）

![表单与选择控件预览（亮色主题）](docs/previews/02-forms-controls-light.png)

### 3. 日期与时间选择器（DateRangePicker / DatePicker / MonthPicker / YearPicker / TimeRangeField）

![日期与时间选择器预览](docs/previews/03-date-time-pickers-light.png)

### 4. 导航、容器与媒体（Tabs / Collapse / ListGroup & ListCell / PhotoUploader / EmptyState）

![导航、容器与媒体组件预览](docs/previews/04-navigation-media-light.png)

### 5. 暗夜主题（Starfield Dark Theme）

![暗夜主题表单控件预览](docs/previews/06-dark-theme-forms.png)

### 6. 弹层、灯箱与移动端手势底抽（Modal / ImageLightbox / Mobile BottomSheet）

| 居中对话框（Modal） | 全屏图片灯箱（ImageLightbox） | 手机端手势底抽（Drawer · 390px） |
| :---: | :---: | :---: |
| ![Modal 对话框](docs/previews/05-overlay-modal-light.png) | ![ImageLightbox 大图灯箱](docs/previews/07-image-lightbox-dark.png) | ![移动端 BottomSheet](docs/previews/08-mobile-bottom-sheet.png) |

---

## 组件清单（26 个原创组件 + 6 个无头 Hooks）

| 分类 | 组件 / Hook | 核心亮点 |
|---|---|---|
| **通用与反馈** | `Button`、`Badge`、`Tag`、`ToastProvider` / `toast`、`Tooltip` / `HelpTooltip`、`EmptyState`、`Progress`、`Skeleton` | Loading 保留文案、Toast 单队列防重叠 + Undo、Tooltip 边界碰撞翻转 |
| **弹层与手势** | `Modal`、`AlertDialog`、`Drawer`、`ActionSheet`、`PopoverMenu`、`ImageLightbox` | Portal + 焦点陷阱 + 滚锁 + GPU 进退场动效 + 移动端下拉手势关闭 + 灯箱缩放/滑切 |
| **表单与选择器** | `FormField`、`Input`、`TextArea`、`Select`、`DatePicker`、`DateRangePicker`、`MonthPicker`、`YearPicker`、`TimeRangeField`、`Switch`、`Checkbox`、`Chip` / `ChipGroup`、`SegmentedControl`、`Stepper`、`OtpInput` | 中文 IME 防回车误提交、WAI-ARIA 完整网格日历键盘导航、Filter Chip 选中对勾、ResizeObserver 动态滑块、可键入/长按步进器、6 格验证码粘贴 |
| **导航与媒体** | `Tabs`、`Collapse`、`ListGroup` / `ListCell`、`PhotoUploader` | 动态下划线 Tabs、流畅折叠面板、设置列表行、拖拽照片上传器 |
| **底层 Hooks** | `MyDesignProvider` / `useTheme`、`useViewportProfile`、`useFocusTrap`、`useScrollLock`、`usePresence`、`useOverlayPosition`、`useSwipeDismiss` | 逻辑与样式彻底解耦，可独立复用于自定义业务组件 |

---

## 快速使用

### 1. 本地开发与交互展厅

```bash
npm install
npm run dev          # 启动交互式组件展厅（支持亮/暗切换）
npm run test:run     # 运行 Vitest 单元测试
npm run build        # 构建组件库 dist/ 与演示站 dist-demo/
npm run screenshots  # 自动截取 docs/previews/*.png 组件预览图
```

### 2. 在其他项目中本地引用（如 `Coding_Project`）

在宿主项目的 `package.json` 中添加本地包依赖：

```json
{
  "dependencies": {
    "mydesign": "file:../MyDesign"
  }
}
```

在应用入口引入样式并包裹 `MyDesignProvider` 与 `ToastProvider`：

```tsx
import "mydesign/styles.css";
import { MyDesignProvider, ToastProvider, Button, Modal, toast } from "mydesign";

export function App() {
  return (
    <MyDesignProvider defaultTheme="light">
      <ToastProvider>
        <Button
          variant="primary"
          onClick={() => toast.success("已保存到本机", { actionLabel: "撤销", onAction: () => {} })}
        >
          保存旅程
        </Button>
      </ToastProvider>
    </MyDesignProvider>
  );
}
```

---

## 目录结构

```text
MyDesign/
├── src/
│   ├── styles/          # 三层 Token、GPU 动效与模块化组件样式
│   ├── hooks/           # 主题 Provider 与 6 个无头交互原语 Hooks
│   ├── components/      # 26 个原创 UI 组件
│   └── index.ts         # 统一出口
├── demo/                # 交互式组件展厅
├── tests/               # Vitest + jsdom 组件单元测试
├── scripts/             # Playwright 实景组件截图脚本
├── docs/previews/       # README 嵌入式组件实景预览图
└── dist/                # 构建产物（ESM + .d.ts + styles.css）
```

## License

MIT

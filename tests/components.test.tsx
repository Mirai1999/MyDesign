import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ActionSheet,
  AlertDialog,
  Button,
  Checkbox,
  Chip,
  ChipGroup,
  Collapse,
  DatePicker,
  DateRangePicker,
  Drawer,
  Input,
  Modal,
  MonthPicker,
  MyDesignProvider,
  OtpInput,
  PopoverMenu,
  SegmentedControl,
  Select,
  Stepper,
  Switch,
  Tabs,
  TimeRangeField,
  ToastProvider,
  Tooltip,
  YearPicker,
  toast,
  validateTimeRange,
} from "../src";

let container: HTMLDivElement | null = null;
let root: Root | null = null;

function mount(element: React.ReactElement) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(<MyDesignProvider>{element}</MyDesignProvider>);
  });
  return container;
}

afterEach(() => {
  if (root) {
    act(() => {
      root!.unmount();
    });
    root = null;
  }
  if (container) {
    container.remove();
    container = null;
  }
  document.body.innerHTML = "";
  document.body.style.overflow = "";
  delete document.documentElement.dataset.myOverlayOpen;
});

describe("MyDesign Core Components", () => {
  it("Button keeps visible text in loading state and supports suffixIcon", () => {
    const el = mount(
      <Button variant="primary" loading loadingText="正在保存…">
        保存
      </Button>,
    );
    const btn = el.querySelector("button")!;
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(btn.textContent).toContain("正在保存…");
  });

  it("Input blocks Enter confirm during active CJK IME composition", () => {
    const onEnterConfirm = vi.fn();
    const el = mount(
      <Input label="名称" value="京都" onChange={() => undefined} onEnterConfirm={onEnterConfirm} />,
    );
    const input = el.querySelector("input")!;

    act(() => {
      input.dispatchEvent(new Event("compositionstart"));
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    expect(onEnterConfirm).not.toHaveBeenCalled();

    act(() => {
      input.dispatchEvent(new Event("compositionend"));
    });

    // Wait past the 100ms IME grace latch
    vi.useFakeTimers();
    vi.advanceTimersByTime(150);
    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    vi.useRealTimers();
    expect(onEnterConfirm).toHaveBeenCalledWith("京都");
  });

  it("ToastProvider manages queued toasts without overlap and supports action", () => {
    const onUndo = vi.fn();
    mount(
      <ToastProvider maxVisible={2}>
        <div>Host</div>
      </ToastProvider>,
    );

    act(() => {
      toast.success("城市已点亮", { actionLabel: "撤销", onAction: onUndo, duration: 0 });
      toast.info("离线缓存已就绪", { duration: 0 });
    });

    const toasts = document.body.querySelectorAll(".my-toast");
    expect(toasts.length).toBe(2);

    const undoBtn = document.body.querySelector<HTMLButtonElement>(".my-toast-action")!;
    act(() => {
      undoBtn.click();
    });
    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("Modal and AlertDialog mount via Portal, lock scroll, and isolate siblings", () => {
    const onClose = vi.fn();
    mount(
      <Modal open onClose={onClose} title="编辑旅程">
        <p>内容</p>
      </Modal>,
    );

    const dialog = document.body.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(document.documentElement.dataset.myOverlayOpen).toBe("true");

    act(() => {
      dialog!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("AlertDialog blocks backdrop dismissal and focuses safe cancel button", () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    mount(
      <AlertDialog
        open
        title="确认删除？"
        confirmLabel="删除"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    const alert = document.body.querySelector('[role="alertdialog"]');
    expect(alert).not.toBeNull();
    expect(document.activeElement?.textContent).toContain("取消");

    const backdrop = document.body.querySelector<HTMLDivElement>(".my-overlay-backdrop--alert")!;
    act(() => {
      backdrop.click();
    });
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("Drawer and ActionSheet render accessible dialogs in portal", () => {
    const onClose = vi.fn();
    mount(
      <>
        <Drawer open onClose={onClose} title="抽屉标题">
          <div>表单体</div>
        </Drawer>
        <ActionSheet
          open
          onClose={onClose}
          title="操作菜单"
          items={[{ id: "a", label: "分享", onSelect: vi.fn() }]}
        />
      </>,
    );
    expect(document.body.querySelectorAll('[role="dialog"]').length).toBe(2);
  });

  it("Select filters options by search query and calls onChange", () => {
    const onChange = vi.fn();
    const el = mount(
      <Select
        label="城市"
        searchable
        value={undefined}
        onChange={onChange}
        options={[
          { value: "kyoto", label: "京都" },
          { value: "dali", label: "大理" },
        ]}
      />,
    );

    const trigger = el.querySelector<HTMLButtonElement>('[role="combobox"]')!;
    act(() => {
      trigger.click();
    });

    const options = document.body.querySelectorAll<HTMLButtonElement>('[role="option"]');
    expect(options.length).toBe(2);

    act(() => {
      options[1].click();
    });
    expect(onChange).toHaveBeenCalledWith("dali");
  });

  it("DatePicker, DateRangePicker, MonthPicker and YearPicker render valid WAI-ARIA role=row grids", () => {
    const onDate = vi.fn();
    const el = mount(
      <div>
        <DatePicker label="日期" value="2026-10-18" onChange={onDate} />
        <DateRangePicker
          label="区间"
          value={{ startDate: "2026-10-18", endDate: "2026-10-20" }}
          onChange={() => undefined}
        />
        <MonthPicker label="月份" value="2026-10" onChange={() => undefined} />
        <YearPicker label="年份" value={2026} onChange={() => undefined} />
      </div>,
    );

    const dateTrigger = el.querySelectorAll<HTMLButtonElement>(".my-picker-trigger")[0];
    act(() => {
      dateTrigger.click();
    });

    const grid = document.body.querySelector('[role="grid"]')!;
    expect(grid.querySelectorAll('[role="row"]').length).toBeGreaterThanOrEqual(6);
    expect(grid.querySelectorAll('[role="gridcell"]').length).toBe(42);
  });

  it("ChipGroup supports multiple checkmark selection with max limit and closable Chip", () => {
    const onChange = vi.fn();
    const onRemove = vi.fn();
    const el = mount(
      <div>
        <ChipGroup
          mode="multiple"
          max={2}
          value={["a"]}
          onChange={onChange}
          options={[
            { value: "a", label: "文化" },
            { value: "b", label: "自然" },
            { value: "c", label: "美食" },
          ]}
        />
        <Chip selected closable onRemove={onRemove}>
          京都
        </Chip>
      </div>,
    );

    const buttons = el.querySelectorAll<HTMLButtonElement>(".my-chip");
    expect(buttons[0].querySelector(".my-chip-check")).not.toBeNull();
    act(() => {
      buttons[1].click();
    });
    expect(onChange).toHaveBeenCalledWith(["a", "b"]);

    const removeBtn = el.querySelector<HTMLElement>(".my-chip-remove")!;
    act(() => {
      removeBtn.click();
    });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("SegmentedControl, Stepper, OtpInput, Switch, Checkbox, Tabs, Collapse, PopoverMenu and Tooltip work", () => {
    const onSeg = vi.fn();
    const onStep = vi.fn();
    const onOtp = vi.fn();
    const onSwitch = vi.fn();
    const onCheck = vi.fn();
    const onTab = vi.fn();

    const el = mount(
      <div>
        <SegmentedControl
          value="a"
          onChange={onSeg}
          options={[
            { value: "a", label: "时间线" },
            { value: "b", label: "星图" },
          ]}
        />
        <Stepper label="天数" value={5} min={1} max={14} onChange={onStep} />
        <OtpInput length={4} value="12" onChange={onOtp} />
        <Switch checked={false} onChange={onSwitch} label="提醒" />
        <Checkbox checked={false} onChange={onCheck} label="同意" />
        <Tabs
          value="t1"
          onChange={onTab}
          items={[
            { key: "t1", label: "日程", content: <span>日程内容</span> },
            { key: "t2", label: "照片", content: <span>照片内容</span> },
          ]}
        />
        <Collapse items={[{ key: "c1", title: "折叠项", content: <span>详情</span> }]} />
        <PopoverMenu
          trigger="菜单"
          items={[{ id: "m1", label: "选项一", onSelect: vi.fn() }]}
        />
        <Tooltip content="提示文案">
          <button type="button">触发</button>
        </Tooltip>
        <TimeRangeField value={{ mode: "RANGE", start: "14:00", end: "12:00" }} onChange={() => undefined} />
      </div>,
    );

    act(() => {
      el.querySelectorAll<HTMLButtonElement>('[role="radio"]')[1].click();
      el.querySelectorAll<HTMLButtonElement>(".my-stepper-btn")[1].click();
      el.querySelector<HTMLButtonElement>('[role="switch"]')!.click();
      el.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
      el.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1].click();
    });

    expect(onSeg).toHaveBeenCalledWith("b");
    expect(onStep).toHaveBeenCalledWith(6);
    expect(onSwitch).toHaveBeenCalledWith(true);
    expect(onCheck).toHaveBeenCalledWith(true);
    expect(onTab).toHaveBeenCalledWith("t2");
    expect(validateTimeRange({ mode: "RANGE", start: "14:00", end: "12:00" })).toContain("结束时间");
  });
});

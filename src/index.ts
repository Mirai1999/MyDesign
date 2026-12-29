import "./styles/tokens.css";
import "./styles/motion.css";
import "./styles/base-components.css";
import "./styles/overlays.css";
import "./styles/forms.css";

// Providers & Headless Infrastructure Hooks
export { MyDesignProvider, useTheme } from "./hooks/ThemeProvider";
export type { MyDesignProviderProps, MyDesignTheme } from "./hooks/ThemeProvider";

export {
  initViewportRuntime,
  getViewportProfile,
  useViewportProfile,
} from "./hooks/useViewport";
export type { BreakpointTier, ShellMode, ViewportProfile } from "./hooks/useViewport";

export { useFocusTrap } from "./hooks/useFocusTrap";
export type { FocusReturnRef, UseFocusTrapOptions } from "./hooks/useFocusTrap";

export { useScrollLock } from "./hooks/useScrollLock";

export { usePresence } from "./hooks/usePresence";
export type { PresenceState, UsePresenceResult } from "./hooks/usePresence";

export { useOverlayPosition } from "./hooks/useOverlayPosition";
export type {
  OverlayAlign,
  OverlayPlacement,
  OverlayPosition,
  UseOverlayPositionOptions,
} from "./hooks/useOverlayPosition";

export { useSwipeDismiss } from "./hooks/useSwipeDismiss";
export type { UseSwipeDismissOptions, UseSwipeDismissResult } from "./hooks/useSwipeDismiss";

// General & Feedback
export { Button } from "./components/Button";
export type { ButtonProps, ButtonSize, ButtonVariant } from "./components/Button";

export { Badge, Tag } from "./components/BadgeTag";
export type { BadgeProps, SemanticTone, TagProps } from "./components/BadgeTag";

export { ToastProvider, toast, useToast } from "./components/Toast";
export type { ToastApi, ToastOptions, ToastProviderProps, ToastTone } from "./components/Toast";

export { HelpTooltip, Tooltip } from "./components/Tooltip";
export type { HelpTooltipProps, TooltipProps } from "./components/Tooltip";

export { EmptyState } from "./components/EmptyState";
export type { EmptyStateProps } from "./components/EmptyState";

export { Progress, Skeleton } from "./components/ProgressSkeleton";
export type { ProgressProps, SkeletonProps } from "./components/ProgressSkeleton";

// Overlays & Floating
export { AlertDialog, Modal } from "./components/Modal";
export type {
  AlertDialogAction,
  AlertDialogProps,
  ModalProps,
  ModalSize,
} from "./components/Modal";

export { Drawer } from "./components/Drawer";
export type { DrawerProps } from "./components/Drawer";

export { ActionSheet } from "./components/ActionSheet";
export type { ActionSheetItem, ActionSheetProps } from "./components/ActionSheet";

export { PopoverMenu } from "./components/PopoverMenu";
export type {
  PopoverMenuItem,
  PopoverMenuProps,
  PopoverMenuTriggerProps,
} from "./components/PopoverMenu";

export { ImageLightbox } from "./components/ImageLightbox";
export type { ImageLightboxProps, LightboxImageItem } from "./components/ImageLightbox";

// Forms & Pickers
export { FormField, Input, TextArea } from "./components/Input";
export type { FormFieldProps, InputProps, TextAreaProps } from "./components/Input";

export { Select } from "./components/Select";
export type { SelectOption, SelectProps } from "./components/Select";

export { DatePicker, DateRangePicker, formatIsoDate, parseIsoDate } from "./components/DatePicker";
export type { DatePickerProps, DateRangePickerProps, DateRangeValue } from "./components/DatePicker";

export { MonthPicker, YearPicker, formatMonthDisplay, formatMonthString } from "./components/MonthYearPicker";
export type { MonthPickerProps, YearPickerProps } from "./components/MonthYearPicker";

export { TimeRangeField, validateTimeRange } from "./components/TimeRangeField";
export type {
  TimeRangeFieldProps,
  TimeRangeMode,
  TimeRangeValue,
} from "./components/TimeRangeField";

export { Checkbox, Switch } from "./components/SwitchCheckbox";
export type { CheckboxProps, SwitchProps } from "./components/SwitchCheckbox";

export { Chip, ChipGroup, SegmentedControl } from "./components/ChipSegmented";
export type {
  ChipGroupProps,
  ChipOption,
  ChipProps,
  MultipleChipGroupProps,
  SegmentedControlProps,
  SegmentedOption,
  SingleChipGroupProps,
} from "./components/ChipSegmented";

export { OtpInput, Stepper } from "./components/StepperOtp";
export type { OtpInputProps, StepperProps } from "./components/StepperOtp";

// Navigation, Containers & Media
export { Tabs } from "./components/Tabs";
export type { TabItem, TabsProps } from "./components/Tabs";

export { Collapse } from "./components/Collapse";
export type { CollapseItem, CollapseProps } from "./components/Collapse";

export { ListCell, ListGroup } from "./components/ListCell";
export type { ListCellProps, ListGroupProps } from "./components/ListCell";

export { PhotoUploader } from "./components/PhotoUploader";
export type { PhotoUploaderProps, PhotoUploadItem } from "./components/PhotoUploader";

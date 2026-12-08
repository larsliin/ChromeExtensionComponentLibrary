/** Option shape shared by BaseSelect, BaseMenuSelect, and BaseButtonToggle. */
export interface SelectOption<T extends string = string> {
    value: T;
    label: string;
    title?: string;
    disabled?: boolean;
}

/** Preferred BaseTooltip position relative to its trigger: side, optionally followed by alignment. */
export type TooltipPlacement =
    | 'top' | 'top-start' | 'top-end'
    | 'bottom' | 'bottom-start' | 'bottom-end'
    | 'left' | 'left-start' | 'left-end'
    | 'right' | 'right-start' | 'right-end';

/** A selectable option within a BaseToggleGroup action. */
export interface BaseToggleGroupSubAction {
    id: string;
    label: string;
    icon: string;
    title?: string;
    active?: boolean;
    disabled?: boolean;
}

/** A toolbar action: a toggle button, or a fold-out radio menu when `subActions` is set. */
export interface BaseToggleGroupAction {
    id: string;
    label: string;
    icon: string;
    title?: string;
    active?: boolean;
    disabled?: boolean;
    subActions?: readonly BaseToggleGroupSubAction[];
}

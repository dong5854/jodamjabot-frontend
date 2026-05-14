"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, ChevronDown, Minus, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// 디자인 일관성을 유지하기 위해 공통 클래스 추출
const DESIGN_TOKENS = {
    baseBorder: "border border-gray-200 rounded-md",
    baseBg: "bg-gray-50/50 transition-colors",
    focusState: "focus:outline-none focus:border-brand-green focus:ring-0 focus-visible:ring-0 focus-visible:outline-none focus:bg-white",
    focusWithinState: "focus-within:border-brand-green focus-within:bg-white focus-within:ring-0",
    textStyle: "text-sm",
    disabledState: "disabled:opacity-50 disabled:cursor-not-allowed"
};

export const COMMON_CLASSES = {
    input: cn("w-full px-4 py-3 h-auto", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusState, DESIGN_TOKENS.textStyle, DESIGN_TOKENS.disabledState),
    textarea: cn("w-full px-4 py-3 h-auto resize-none", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusState, DESIGN_TOKENS.textStyle, DESIGN_TOKENS.disabledState),
    selectTrigger: cn("w-full px-4 py-3 h-auto flex items-center ring-offset-0 data-[state=open]:bg-white cursor-pointer", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusState, DESIGN_TOKENS.textStyle, DESIGN_TOKENS.disabledState),
    stepperContainer: cn("flex items-center justify-between w-full px-2 py-2 h-auto min-h-[46px]", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusWithinState),
    stepperButton: cn("w-8 h-8 flex flex-shrink-0 items-center justify-center rounded-md bg-white shadow-sm border border-gray-100 hover:bg-gray-50", DESIGN_TOKENS.disabledState)
};

/**
 * 텍스트 입력을 위한 공통 폼 컴포넌트
 * @param {Object} props - 컴포넌트 속성
 * @param {string} [props.label] - 상단 레이블 텍스트
 * @param {string} props.name - input 태그의 name 속성
 * @param {string} [props.value] - 입력값
 * @param {Function} props.onChange - 값 변경 핸들러
 * @param {boolean} [props.disabled] - 비활성화 여부
 * @param {string} [props.placeholder] - placeholder 텍스트
 * @returns {JSX.Element}
 */
export function FormInput({ label, name, value, onChange, disabled, placeholder }) {
    return (
        <div>
            {label && <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">{label}</label>}
            <Input 
                type="text" 
                name={name}
                value={value || ''}
                onChange={onChange}
                disabled={disabled}
                className={COMMON_CLASSES.input} 
                placeholder={placeholder} 
            />
        </div>
    );
}

/**
 * 긴 텍스트 입력을 위한 공통 텍스트에리어 컴포넌트
 * @param {Object} props - 컴포넌트 속성
 * @param {string} [props.label] - 상단 레이블 텍스트
 * @param {string} props.name - textarea 태그의 name 속성
 * @param {string} [props.value] - 입력값
 * @param {Function} props.onChange - 값 변경 핸들러
 * @param {boolean} [props.disabled] - 비활성화 여부
 * @param {string} [props.placeholder] - placeholder 텍스트
 * @param {number} [props.rows=2] - 텍스트에리어 줄 수
 * @returns {JSX.Element}
 */
export function FormTextarea({ label, name, value, onChange, disabled, placeholder, rows = 2 }) {
    return (
        <div className="pt-1">
            {label && <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">{label}</label>}
            <Textarea 
                name={name}
                value={value || ''}
                onChange={onChange}
                disabled={disabled}
                rows={rows}
                className={COMMON_CLASSES.textarea} 
                placeholder={placeholder}
            />
        </div>
    );
}

/**
 * 선택을 위한 공통 드롭다운(Select) 컴포넌트
 * @param {Object} props - 컴포넌트 속성
 * @param {string} [props.label] - 상단 레이블 텍스트
 * @param {string} props.name - select 필드명
 * @param {string} [props.value] - 선택된 값
 * @param {Function} props.onChange - 값 변경 핸들러 (이벤트 객체를 모방하여 전달)
 * @param {boolean} [props.disabled] - 비활성화 여부
 * @param {string} [props.placeholder] - placeholder 텍스트
 * @param {Array<{value: string, label: string}>} props.options - 선택 가능한 옵션 배열
 * @returns {JSX.Element}
 */
export function FormSelect({ label, name, value, onChange, disabled, placeholder, options }) {
    const [open, setOpen] = useState(false);
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const rootRef = useRef(null);
    const listRef = useRef(null);
    const triggerRef = useRef(null);
    const listboxId = useId();

    const selected = options.find((o) => o.value === value);

    // 바깥 클릭 시 닫기
    useEffect(() => {
        if (!open) return undefined;
        const handlePointerDown = (e) => {
            if (!rootRef.current?.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, [open]);

    // 열릴 때 현재 선택된 항목으로 highlight 동기화 + 리스트로 포커스
    useEffect(() => {
        if (!open) return;
        const idx = options.findIndex((o) => o.value === value);
        setHighlightIndex(idx >= 0 ? idx : 0);
        queueMicrotask(() => {
            listRef.current?.focus({ preventScroll: true });
        });
    }, [open, options, value]);

    // highlight가 바뀌면 해당 옵션을 화면 안으로 스크롤
    useEffect(() => {
        if (!open || highlightIndex < 0) return;
        const el = listRef.current?.querySelector(`[data-index="${highlightIndex}"]`);
        el?.scrollIntoView({ block: "nearest" });
    }, [open, highlightIndex]);

    const commit = (opt) => {
        onChange({ target: { name, value: opt.value } });
        setOpen(false);
        queueMicrotask(() => triggerRef.current?.focus({ preventScroll: true }));
    };

    const handleTriggerKeyDown = (e) => {
        if (disabled) return;
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
        }
    };

    const handleListKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightIndex((i) => Math.min(options.length - 1, i < 0 ? 0 : i + 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightIndex((i) => Math.max(0, i <= 0 ? 0 : i - 1));
        } else if (e.key === "Home") {
            e.preventDefault();
            setHighlightIndex(0);
        } else if (e.key === "End") {
            e.preventDefault();
            setHighlightIndex(options.length - 1);
        } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const opt = options[highlightIndex];
            if (opt) commit(opt);
        } else if (e.key === "Escape" || e.key === "Tab") {
            setOpen(false);
        }
    };

    return (
        <div ref={rootRef} className="relative">
            {label && (
                <label
                    className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1"
                    onClick={() => !disabled && triggerRef.current?.focus()}
                >
                    {label}
                </label>
            )}
            <button
                ref={triggerRef}
                type="button"
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                data-state={open ? "open" : "closed"}
                disabled={disabled}
                onClick={() => !disabled && setOpen((v) => !v)}
                onKeyDown={handleTriggerKeyDown}
                className={cn(
                    COMMON_CLASSES.selectTrigger,
                    "justify-between gap-2 text-left",
                    !selected && "text-gray-400"
                )}
            >
                <span className="flex-1 truncate">
                    {selected ? selected.label : placeholder}
                </span>
                <ChevronDown
                    aria-hidden="true"
                    className={cn(
                        "w-4 h-4 text-gray-400 transition-transform duration-150 shrink-0",
                        open && "rotate-180"
                    )}
                />
            </button>

            {open && (
                <div
                    className={cn(
                        "absolute left-0 right-0 top-full mt-1 z-50",
                        DESIGN_TOKENS.baseBorder,
                        "bg-white/95 backdrop-blur-xl shadow-[0_12px_40px_-10px_rgba(0,0,0,0.08)] py-2.5 pl-1.5 pr-1",
                        "ring-0 outline-none"
                    )}
                >
                    <ul
                        ref={listRef}
                        role="listbox"
                        id={listboxId}
                        tabIndex={-1}
                        aria-label={label}
                        onKeyDown={handleListKeyDown}
                        className={cn(
                            "max-h-[160px] overflow-y-auto overflow-x-hidden outline-none",
                            "[&::-webkit-scrollbar]:w-3.5",
                            "[&::-webkit-scrollbar-track]:bg-transparent",
                            "[&::-webkit-scrollbar-thumb]:bg-gray-300",
                            "[&::-webkit-scrollbar-thumb]:bg-clip-padding",
                            "[&::-webkit-scrollbar-thumb]:border-[3px]",
                            "[&::-webkit-scrollbar-thumb]:border-solid",
                            "[&::-webkit-scrollbar-thumb]:border-transparent",
                            "[&::-webkit-scrollbar-thumb]:rounded-full"
                        )}
                    >
                        {options.map((opt, idx) => {
                            const isSelected = opt.value === value;
                            const isHighlighted = idx === highlightIndex;
                            return (
                                <li
                                    key={opt.value}
                                    role="option"
                                    aria-selected={isSelected}
                                    data-index={idx}
                                    data-highlighted={isHighlighted ? "" : undefined}
                                    data-selected={isSelected ? "" : undefined}
                                    onMouseEnter={() => setHighlightIndex(idx)}
                                    onClick={() => commit(opt)}
                                    className={cn(
                                        "relative rounded-sm py-3 pl-4 pr-10 text-[14px] font-medium text-gray-700 cursor-pointer",
                                        "transition-all duration-200 mb-0.5 last:mb-0",
                                        isHighlighted && "bg-green-50/70 text-brand-green",
                                        isSelected && "bg-green-50 text-brand-green"
                                    )}
                                >
                                    <span className="block truncate">{opt.label}</span>
                                    {isSelected && (
                                        <Check
                                            aria-hidden="true"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4"
                                        />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}

/**
 * 인원수 등 숫자 증감을 위한 공통 스텝퍼 컴포넌트
 * @param {Object} props - 컴포넌트 속성
 * @param {string} [props.label] - 상단 레이블 텍스트
 * @param {string} props.name - input 태그의 name 속성
 * @param {string} [props.value] - 현재 숫자 값
 * @param {Function} props.onChange - 값 변경 핸들러
 * @param {boolean} [props.disabled] - 비활성화 여부
 * @returns {JSX.Element}
 */
export function FormStepper({ label, name, value, onChange, disabled }) {
    const handleIncrement = () => {
        const current = parseInt(value || '0', 10);
        onChange({ target: { name, value: String(current + 1) } });
    };

    const handleDecrement = () => {
        const current = parseInt(value || '0', 10);
        if (current > 0) {
            onChange({ target: { name, value: String(current - 1) } });
        }
    };

    return (
        <div>
            {label && <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">{label}</label>}
            <div className={COMMON_CLASSES.stepperContainer}>
                <button 
                    type="button"
                    onClick={handleDecrement}
                    disabled={disabled}
                    className={COMMON_CLASSES.stepperButton}
                >
                    <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <Input 
                    type="number"
                    name={name}
                    value={value || ''}
                    onChange={onChange}
                    disabled={disabled}
                    className={cn(
                        "w-full text-center bg-transparent text-sm focus:outline-none disabled:opacity-50 font-medium text-gray-800 border-none focus-visible:ring-0 px-0 h-auto",
                        "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    )}
                    placeholder="0"
                    min="0"
                />
                <button 
                    type="button"
                    onClick={handleIncrement}
                    disabled={disabled}
                    className={COMMON_CLASSES.stepperButton}
                >
                    <Plus className="w-4 h-4 text-gray-600" />
                </button>
            </div>
        </div>
    );
}

/**
 * 라디오 버튼을 활용한 객관식 폼 컴포넌트
 * @param {Object} props - 컴포넌트 속성
 * @param {string} [props.label] - 상단 레이블 텍스트
 * @param {string} props.name - radio group 필드명
 * @param {string} [props.value] - 선택된 값
 * @param {Function} props.onChange - 값 변경 핸들러
 * @param {boolean} [props.disabled] - 비활성화 여부
 * @param {Array<{value: string, label: string}>} props.options - 선택 가능한 옵션 배열
 * @returns {JSX.Element}
 */
export function FormRadioGroup({ label, name, value, onChange, disabled, options }) {
    return (
        <div>
            {label && <label className="block text-xs font-semibold text-gray-500 mb-2 ml-1">{label}</label>}
            <RadioGroup 
                value={value || ''} 
                onValueChange={(val) => onChange({ target: { name, value: val }})}
                disabled={disabled}
                className="flex flex-col gap-2.5"
            >
                {options.map((opt) => (
                    <label 
                        key={opt.value} 
                        className={cn(
                            "flex items-center gap-3 w-full px-4 py-3 h-auto cursor-pointer",
                            DESIGN_TOKENS.baseBorder, 
                            DESIGN_TOKENS.baseBg,
                            DESIGN_TOKENS.textStyle,
                            value === opt.value ? "border-brand-green bg-white ring-1 ring-brand-green/20" : "hover:bg-white transition-colors"
                        )}
                    >
                        <RadioGroupItem value={opt.value} id={`${name}-${opt.value}`} />
                        <span className="text-sm font-medium text-gray-700 cursor-pointer">{opt.label}</span>
                    </label>
                ))}
            </RadioGroup>
        </div>
    );
}

/**
 * 다중 선택을 위한 공용 폼 컴포넌트 (멀티 셀렉트)
 * @param {Object} props
 * @param {string} [props.label] - 상단 레이블
 * @param {string} props.name - 필드명
 * @param {Array<string>} [props.value] - 선택된 값들의 배열
 * @param {Function} props.onChange - 변경 핸들러
 * @param {Array<{value: string, label: string}>} props.options - 옵션 목록
 * @param {boolean} [props.disabled] - 비활성화 여부
 * @param {string} [props.placeholder] - 선택되지 않았을 때 표시할 텍스트
 */
export function FormMultiSelect({ label, name, value = [], onChange, options, disabled, placeholder }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const listboxId = useId();

    // 바깥 클릭 시 닫기
    useEffect(() => {
        if (!open) return undefined;
        const handlePointerDown = (e) => {
            if (!rootRef.current?.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, [open]);

    const handleToggle = (val) => {
        const nextValue = value.includes(val)
            ? value.filter(v => v !== val)
            : [...value, val];
        onChange({ target: { name, value: nextValue } });
    };

    const selectedLabels = options
        .filter(opt => value.includes(opt.value))
        .map(opt => opt.label);

    return (
        <div ref={rootRef} className="relative">
            {label && (
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">
                    {label}
                </label>
            )}
            <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                disabled={disabled}
                onClick={() => !disabled && setOpen(!open)}
                className={cn(
                    COMMON_CLASSES.selectTrigger,
                    "justify-between gap-2 text-left",
                    selectedLabels.length === 0 && "text-gray-400"
                )}
            >
                <span className="flex-1 truncate">
                    {selectedLabels.length > 0 
                        ? selectedLabels.join(", ") 
                        : placeholder || "선택하세요"}
                </span>
                <ChevronDown className={cn("w-4 h-4 text-gray-400 transition-transform", open && "rotate-180")} />
            </button>

            {open && (
                <div className={cn(
                    "absolute left-0 right-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-md shadow-lg py-2 max-h-[200px] overflow-y-auto"
                )}>
                    {options.map((opt) => {
                        const isSelected = value.includes(opt.value);
                        return (
                            <label
                                key={opt.value}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors",
                                    isSelected && "bg-green-50/50 text-brand-green font-medium"
                                )}
                            >
                                <div className={cn(
                                    "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                                    isSelected ? "bg-brand-green border-brand-green" : "border-gray-300 bg-white"
                                )}>
                                    {isSelected && <Check className="w-3 h-3 text-white" />}
                                </div>
                                <input 
                                    type="checkbox"
                                    className="hidden"
                                    checked={isSelected}
                                    onChange={() => handleToggle(opt.value)}
                                />
                                <span className="text-sm">{opt.label}</span>
                            </label>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

/**
 * 버튼 그룹을 활용한 선택 폼 컴포넌트 (프리미엄 디자인)
 * @param {Object} props - 컴포넌트 속성
 * @param {string} [props.label] - 상단 레이블 텍스트
 * @param {string} props.name - 필드명
 * @param {string|number|Array<string|number>} [props.value] - 선택된 값 또는 값들의 배열
 * @param {Function} props.onChange - 값 변경 핸들러
 * @param {boolean} [props.disabled] - 비활성화 여부
 * @param {Array<{value: string|number, label: string}>} props.options - 선택 가능한 옵션 배열
 * @param {boolean} [props.isMulti] - 다중 선택 여부
 * @param {string} [props.gridCols] - 그리드 열 수 (Tailwind 클래스, 예: 'grid-cols-4')
 * @returns {JSX.Element}
 */
export function FormButtonGroup({ label, name, value, onChange, disabled, options, isMulti = false, gridCols = "" }) {
    const handleSelect = (val) => {
        if (isMulti) {
            const currentValues = Array.isArray(value) ? value : [];
            const nextValue = currentValues.includes(val)
                ? currentValues.filter(v => v !== val)
                : [...currentValues, val];
            onChange({ target: { name, value: nextValue } });
        } else {
            onChange({ target: { name, value: val } });
        }
    };

    return (
        <div className="space-y-2">
            {label && <label className="block text-xs font-semibold text-gray-500 ml-1">{label}</label>}
            <div className={cn(
                "gap-2",
                gridCols ? `grid ${gridCols}` : "flex flex-wrap"
            )}>
                {options.map((opt) => {
                    const isSelected = isMulti 
                        ? (Array.isArray(value) && value.includes(opt.value))
                        : value === opt.value;
                    
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            disabled={disabled}
                            onClick={() => handleSelect(opt.value)}
                            className={cn(
                                "px-3 py-2.5 rounded-xl text-[13px] font-bold transition-all duration-300 border shadow-sm",
                                isSelected 
                                    ? "bg-brand-green border-brand-green text-white shadow-brand-green/20 scale-[1.02]" 
                                    : "bg-white border-gray-100 text-gray-500 hover:border-brand-green/40 hover:text-brand-green hover:bg-brand-green/[0.02]",
                                disabled && "opacity-50 cursor-not-allowed scale-100",
                                !gridCols && "flex-1 min-w-[60px]"
                            )}
                        >
                            {opt.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

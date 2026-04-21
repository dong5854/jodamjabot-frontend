import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Minus, Plus } from "lucide-react";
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
    input: cn("w-full px-4 !h-[46px]", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusState, DESIGN_TOKENS.textStyle, DESIGN_TOKENS.disabledState),
    textarea: cn("w-full px-4 py-3 !h-[46px] !min-h-[46px] resize-none", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusState, DESIGN_TOKENS.textStyle, DESIGN_TOKENS.disabledState),
    selectTrigger: cn("w-full !h-[46px] px-4 flex items-center ring-offset-0 data-[state=open]:bg-white", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusState, DESIGN_TOKENS.textStyle, DESIGN_TOKENS.disabledState),
    stepperContainer: cn("flex items-center justify-between w-full px-2 !h-[46px]", DESIGN_TOKENS.baseBorder, DESIGN_TOKENS.baseBg, DESIGN_TOKENS.focusWithinState),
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
    return (
        <div>
            {label && <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">{label}</label>}
            <Select 
                disabled={disabled} 
                value={value || ""} 
                onValueChange={(val) => onChange({ target: { name, value: val }})}
            >
                <SelectTrigger className={COMMON_CLASSES.selectTrigger}>
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent 
                    className={cn(
                        DESIGN_TOKENS.baseBorder, 
                        "!ring-0 !outline-none bg-white/95 backdrop-blur-xl shadow-[0_12px_40px_-10px_rgba(0,0,0,0.08)] py-2.5 pl-1.5 pr-1",
                        "max-h-[160px] overflow-y-auto overflow-x-hidden",
                        "[&::-webkit-scrollbar]:w-3.5",
                        "[&::-webkit-scrollbar-track]:bg-transparent",
                        "[&::-webkit-scrollbar-thumb]:bg-gray-300",
                        "[&::-webkit-scrollbar-thumb]:bg-clip-padding",
                        "[&::-webkit-scrollbar-thumb]:border-[3px]",
                        "[&::-webkit-scrollbar-thumb]:border-solid",
                        "[&::-webkit-scrollbar-thumb]:border-transparent",
                        "[&::-webkit-scrollbar-thumb]:rounded-full"
                    )}
                    alignItemWithTrigger={false} 
                    sideOffset={4}
                >
                    <SelectItem value="" className="hidden">
                        {placeholder}
                    </SelectItem>
                    {options.map(opt => (
                        <SelectItem 
                            key={opt.value} 
                            value={opt.value}
                            className="rounded-sm py-3 pl-4 pr-10 text-[14px] font-medium text-gray-700 cursor-pointer focus:bg-green-50/70 focus:text-brand-green data-[state=checked]:bg-green-50 data-[state=checked]:text-brand-green transition-all duration-200 mb-0.5 last:mb-0"
                        >
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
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
                            "flex items-center gap-3 w-full px-4 !h-[46px] cursor-pointer",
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

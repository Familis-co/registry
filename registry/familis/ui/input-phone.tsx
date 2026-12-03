"use client"

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react"
import PhoneInput, {
  getCountries,
  getCountryCallingCode,
  type Country,
  type Props,
  type Value,
} from "react-phone-number-input"
import { cn } from "cn"
import { Input } from "@/registry/familis/ui/input"
import { NativeSelect, NativeSelectOption } from "@/registry/familis/ui/native-select"

/** Countries offered when `countries` is not provided: Benelux, neighbours and common destinations. */
export const DEFAULT_PHONE_COUNTRIES: Country[] = [
  "BE",
  "NL",
  "LU",
  "FR",
  "DE",
  "GB",
  "ES",
  "IT",
  "CH",
  "US",
]

/**
 * Converts an ISO 3166-1 alpha-2 country code into its flag emoji.
 *
 * Flags are pairs of regional indicator symbols, offset from the ASCII letters of the code.
 * Native `<option>` elements only render text, so emoji are the only way to show a flag there.
 *
 * @param {Country} [country] - The country code, or undefined for the international option.
 * @returns {string} The flag emoji, or a globe for the international option.
 */
function getFlagEmoji(country?: Country): string {
  if (!country) return "🌐"
  return String.fromCodePoint(...[...country].map((letter) => 0x1f1a5 + letter.charCodeAt(0)))
}

// Every calling code and every start of one: `+3`, `+32`, `+35`, `+351`…
const CALLING_CODE_PARTS = new Set(
  getCountries().flatMap((country) => {
    const code = getCountryCallingCode(country)
    return [...code].map((_, length) => `+${code.slice(0, length + 1)}`)
  }),
)

/**
 * Tells whether a value holds a calling code, or the start of one, and no national number.
 *
 * The package emits such values, like `+32` or `+4`, when only a trunk prefix (`0`) or part of
 * a calling code is typed.
 *
 * @param {Value} value - The E.164 value emitted by the phone input.
 * @returns {boolean} True when the value holds no national number.
 */
function isCallingCodePart(value: Value): boolean {
  return CALLING_CODE_PARTS.has(value)
}

// The package forwards its ref to the input at runtime, but declares a class ref.
const PhoneInputWithRef = PhoneInput as unknown as ForwardRefExoticComponent<
  Props<ComponentProps<"input">> & RefAttributes<HTMLInputElement>
>

export type InputPhoneProps = Omit<
  Props<ComponentProps<"input">>,
  | "onChange"
  | "inputComponent"
  | "countrySelectComponent"
  | "countrySelectProps"
  | "containerComponent"
  | "containerComponentProps"
> & {
  /**
   * E.164 value, or an empty string when cleared or reduced to a calling code such as `+32`,
   * or to the start of one.
   * Partial numbers are not necessarily valid.
   */
  onChange: (value: Value | "") => void
  countryLabel?: string
  /**
   * Browser validation message when `required` is set and the field holds a trunk prefix, a
   * calling code or `+` without a number, which the browser would otherwise accept. Defaults to
   * "Enter a phone number.".
   */
  requiredMessage?: string
  ref?: React.Ref<HTMLInputElement>
}

type CountrySelectProps = {
  value?: Country
  onChange: (country?: Country) => void
  options: { value?: Country; label: string; divider?: boolean }[]
  disabled?: boolean
  readOnly?: boolean
  "aria-label"?: string
}

/**
 * Renders the country picker as a native select with a flag and calling code per option.
 *
 * @param {CountrySelectProps} props - Selected country, change handler and options from the phone input.
 * @param {React.ForwardedRef<HTMLSelectElement>} ref - Ref forwarded to the underlying select.
 * @returns {React.ReactElement} The country select.
 */
const CountrySelect = forwardRef<HTMLSelectElement, CountrySelectProps>(function CountrySelect(
  { value, onChange, options, disabled, readOnly, "aria-label": label },
  ref,
) {
  return (
    <NativeSelect
      ref={ref}
      aria-label={label ?? "Country"}
      value={value ?? ""}
      disabled={disabled || readOnly}
      onChange={(event) => onChange((event.target.value || undefined) as Country | undefined)}
    >
      {options
        .filter((option) => !option.divider)
        .map((option) => (
          <NativeSelectOption key={option.value ?? "international"} value={option.value ?? ""}>
            {getFlagEmoji(option.value)} {option.label}
            {option.value ? ` (+${getCountryCallingCode(option.value)})` : ""}
          </NativeSelectOption>
        ))}
    </NativeSelect>
  )
})

/**
 * An international phone input with a flagged country select that emits E.164 values.
 *
 * Every default (`defaultCountry`, `countries`, `addInternationalOption`, `autoComplete`,
 * `countryLabel`, `requiredMessage`) can be overridden through its prop. Labels default to
 * English; localize them with `labels` (e.g. `react-phone-number-input/locale/fr`), `locales`,
 * `countryLabel` and `requiredMessage`.
 *
 * @param {InputPhoneProps} props - Phone input props, forwarded to `react-phone-number-input`.
 * @returns {React.ReactElement} The phone input.
 */
export function InputPhone({
  className,
  onChange,
  countryLabel = "Country",
  defaultCountry = "BE",
  countries = DEFAULT_PHONE_COUNTRIES,
  addInternationalOption = false,
  autoComplete = "tel",
  requiredMessage = "Enter a phone number.",
  required,
  value,
  ref,
  ...props
}: InputPhoneProps) {
  // Typed text that holds no number, such as `0`, `+32` or `+`, which is reported as empty.
  // `held` keeps the calling code in the package when the parent had a number: the empty value
  // it sends back would otherwise look like an outside reset and erase what was typed.
  const [typedWithoutNumber, setTypedWithoutNumber] = useState<{
    callingCode?: Value
    held: boolean
  }>()
  // A number set from outside replaces what was typed. Only a change counts: a parent that
  // applies `onChange` later renders once more with the number it held before.
  const [previousValue, setPreviousValue] = useState(value)
  if (value !== previousValue) {
    setPreviousValue(value)
    if (value) setTypedWithoutNumber(undefined)
  }
  // An empty value goes to the package as `undefined`: it reads `""` as an outside reset and
  // would switch back to the default country.
  const packageValue =
    value || (typedWithoutNumber?.held ? typedWithoutNumber.callingCode : undefined)

  const inputRef = useRef<HTMLInputElement | null>(null)
  // The package calls this as a plain function, so a cleanup returned by `ref` would never run.
  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  // A native form reset clears typed text that holds no number and the chosen country, then
  // shows `value` again. It waits for the form's own `onReset`, which may cancel the reset.
  const [formResets, setFormResets] = useState(0)
  useEffect(() => {
    const form = inputRef.current?.form
    if (!form) return
    const onReset = (event: Event) => {
      setTimeout(() => {
        if (event.defaultPrevented) return
        setTypedWithoutNumber(undefined)
        setFormResets((count) => count + 1)
      })
    }
    form.addEventListener("reset", onReset)
    return () => form.removeEventListener("reset", onReset)
  }, [formResets])
  // The input still holds characters, so the browser's own `required` check would pass.
  // Only a message set here is cleared, so one set by the consumer through `ref` stays.
  const missing = Boolean(required) && typedWithoutNumber !== undefined
  const hasRequiredMessage = useRef(false)
  useEffect(() => {
    if (!missing && !hasRequiredMessage.current) return
    inputRef.current?.setCustomValidity(missing ? requiredMessage : "")
    hasRequiredMessage.current = missing
  }, [missing, requiredMessage])

  return (
    <PhoneInputWithRef
      {...props}
      key={formResets}
      ref={setInputRef}
      required={required}
      value={packageValue}
      defaultCountry={defaultCountry}
      countries={countries}
      addInternationalOption={addInternationalOption}
      autoComplete={autoComplete}
      className={cn(
        "flex min-w-0 items-center gap-2 [&>input]:flex-1 [&_[data-slot=native-select-wrapper]]:max-w-[45%]",
        className,
      )}
      inputComponent={Input}
      countrySelectComponent={CountrySelect}
      countrySelectProps={{ "aria-label": countryLabel }}
      onChange={(next) => {
        const callingCode = next !== undefined && isCallingCodePart(next) ? next : undefined
        const number = callingCode ? undefined : next
        // The package reports `+` and the start of the selected calling code as `undefined`.
        const typed = Boolean(inputRef.current?.value)
        setTypedWithoutNumber(
          !number && typed
            ? { callingCode, held: Boolean(callingCode && packageValue) }
            : undefined,
        )
        onChange(number ?? "")
      }}
    />
  )
}

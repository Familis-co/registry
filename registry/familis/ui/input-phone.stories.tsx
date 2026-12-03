import { startTransition, useState, type FormEvent } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, waitFor } from "storybook/test"
import fr from "react-phone-number-input/locale/fr"
import { InputPhone, type InputPhoneProps } from "@/registry/familis/ui/input-phone"
import { Button } from "@/registry/familis/ui/button"
import { Field, FieldLabel, FieldDescription } from "@/registry/familis/ui/field"

function Example(args: InputPhoneProps) {
  const [value, setValue] = useState(args.value ?? "")
  return (
    <Field
      data-invalid={args["aria-invalid"]}
      data-disabled={args.disabled}
      className="w-96 max-w-full"
    >
      <FieldLabel htmlFor="phone">Phone number</FieldLabel>
      <InputPhone
        {...args}
        id="phone"
        value={value}
        onChange={(next) => {
          setValue(next)
          args.onChange(next)
        }}
      />
      <FieldDescription>
        {args["aria-invalid"]
          ? "Enter a valid phone number."
          : "Choose a country and enter your phone number."}
      </FieldDescription>
      <output aria-label="Phone value">{value || "No number"}</output>
    </Field>
  )
}
function SavedNumberExample(args: InputPhoneProps) {
  const [value, setValue] = useState("")
  return (
    <div className="flex w-96 max-w-full flex-col gap-2">
      <InputPhone
        {...args}
        aria-label="Phone number"
        value={value}
        onChange={(next) => {
          setValue(next)
          args.onChange(next)
        }}
      />
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setValue("+33612345678")}>
          Load saved number
        </Button>
        <Button variant="outline" onClick={() => setValue("")}>
          Clear
        </Button>
      </div>
    </div>
  )
}
function CancelledResetExample(args: InputPhoneProps) {
  return (
    <form
      className="flex w-96 max-w-full flex-col gap-2"
      onReset={(event: FormEvent<HTMLFormElement>) => event.preventDefault()}
    >
      <InputPhone {...args} aria-label="Phone number" />
      <Button type="reset" variant="outline">
        Reset
      </Button>
    </form>
  )
}
function RefValidityExample(args: InputPhoneProps) {
  return (
    <form className="w-96 max-w-full">
      <InputPhone
        {...args}
        aria-label="Phone number"
        ref={(node) => node?.setCustomValidity("Number already registered.")}
      />
    </form>
  )
}
function RequiredFormExample(args: InputPhoneProps) {
  const [value, setValue] = useState("")
  const [sent, setSent] = useState(false)
  return (
    <form
      className="flex w-96 max-w-full flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(true)
      }}
    >
      <InputPhone
        {...args}
        aria-label="Phone number"
        required
        value={value}
        onChange={(next) => {
          setValue(next)
          args.onChange(next)
        }}
      />
      <div className="flex gap-2">
        <Button type="submit">Send</Button>
        <Button type="reset" variant="outline">
          Reset
        </Button>
      </div>
      {sent && <output>Sent</output>}
    </form>
  )
}
function DeferredExample(args: InputPhoneProps) {
  const [value, setValue] = useState("")
  return (
    <InputPhone
      {...args}
      aria-label="Phone number"
      className="w-96 max-w-full"
      value={value}
      onChange={(next) => {
        startTransition(() => setValue(next))
        args.onChange(next)
      }}
    />
  )
}
const meta = {
  title: "UI/Phone input",
  component: InputPhone,
  render: (args) => <Example {...args} />,
  args: { onChange: fn() },
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof InputPhone>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  play: async ({ canvas, args, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    await expect(canvas.getByRole("option", { name: "🇧🇪 Belgium (+32)" })).toBeInTheDocument()
    await userEvent.type(input, "0470123456")
    await expect(args.onChange).toHaveBeenLastCalledWith("+32470123456")
    await userEvent.clear(input)
    await expect(args.onChange).toHaveBeenLastCalledWith("")
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Country" }), "FR")
    await userEvent.type(input, "0612345678")
    await expect(args.onChange).toHaveBeenLastCalledWith("+33612345678")
  },
}
export const CustomCountries: Story = {
  args: { defaultCountry: "FR", countries: ["FR", "BE", "CA"], addInternationalOption: true },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Country" })
    await expect(select).toHaveValue("FR")
    await expect(canvas.getByRole("option", { name: "🇨🇦 Canada (+1)" })).toBeInTheDocument()
    await expect(canvas.getByRole("option", { name: /^🌐/ })).toBeInTheDocument()
    await expect(canvas.queryByRole("option", { name: /Germany/ })).not.toBeInTheDocument()
  },
}
export const French: Story = {
  args: {
    labels: fr,
    locales: "fr",
    countryLabel: "Pays",
    required: true,
    requiredMessage: "Saisissez un numéro de téléphone.",
  },
  play: async ({ canvas, args, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Pays" })
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    await userEvent.type(input, "0")
    await expect(input).toHaveProperty("validationMessage", "Saisissez un numéro de téléphone.")
    await userEvent.clear(input)
    await expect(canvas.getByRole("option", { name: "🇧🇪 Belgique (+32)" })).toBeInTheDocument()
    await userEvent.selectOptions(select, "DE")
    await expect(select).toHaveValue("DE")
    await userEvent.type(canvas.getByRole("textbox", { name: "Phone number" }), "015123456789")
    await expect(args.onChange).toHaveBeenLastCalledWith("+4915123456789")
  },
}
export const CallingCodeAlone: Story = {
  play: async ({ canvas, args, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    const value = canvas.getByRole("status", { name: "Phone value" })
    await userEvent.type(input, "0")
    await expect(args.onChange).toHaveBeenLastCalledWith("")
    await expect(value).toHaveTextContent("No number")
    await userEvent.type(input, "470123456")
    await expect(args.onChange).toHaveBeenLastCalledWith("+32470123456")
    await userEvent.clear(input)
    await userEvent.type(input, "04{Backspace}")
    await expect(input).toHaveValue("0")
    await expect(args.onChange).toHaveBeenLastCalledWith("")
    await expect(value).toHaveTextContent("No number")
    const country = canvas.getByRole("combobox", { name: "Country" })
    await userEvent.selectOptions(country, "FR")
    await expect(country).toHaveValue("FR")
    await expect(args.onChange).toHaveBeenLastCalledWith("")
    await userEvent.clear(input)
    await userEvent.type(input, "+32")
    await expect(args.onChange).toHaveBeenLastCalledWith("")
    await expect(value).toHaveTextContent("No number")
  },
}
export const CallingCodeAloneThenSavedNumber: Story = {
  render: (args) => <SavedNumberExample {...args} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    await userEvent.type(input, "04{Backspace}")
    await expect(input).toHaveValue("0")
    await userEvent.click(canvas.getByRole("button", { name: "Load saved number" }))
    await expect(input).toHaveValue("+33 6 12 34 56 78")
    await expect(canvas.getByRole("combobox", { name: "Country" })).toHaveValue("FR")
    await userEvent.click(canvas.getByRole("button", { name: "Clear" }))
    await expect(input).toHaveValue("")
  },
}
export const ClearKeepsCountry: Story = {
  play: async ({ canvas, args, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    const country = canvas.getByRole("combobox", { name: "Country" })
    await userEvent.selectOptions(country, "FR")
    await userEvent.type(input, "0612345678")
    await expect(args.onChange).toHaveBeenLastCalledWith("+33612345678")
    await userEvent.clear(input)
    await expect(args.onChange).toHaveBeenLastCalledWith("")
    await expect(country).toHaveValue("FR")
    await userEvent.type(input, "06{Backspace}{Backspace}")
    await expect(input).toHaveValue("")
    await expect(country).toHaveValue("FR")
  },
}
export const RequiredCallingCodeAlone: Story = {
  render: (args) => <RequiredFormExample {...args} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    const send = canvas.getByRole("button", { name: "Send" })
    await userEvent.type(input, "0")
    await userEvent.click(send)
    await expect(input).toBeInvalid()
    await expect(input).toHaveProperty("validationMessage", "Enter a phone number.")
    await expect(canvas.queryByText("Sent")).not.toBeInTheDocument()
    await userEvent.clear(input)
    await userEvent.type(input, "+4")
    await expect(input).toBeInvalid()
    await userEvent.clear(input)
    await userEvent.type(input, "+32")
    await userEvent.click(send)
    await expect(input).toBeInvalid()
    await expect(canvas.queryByText("Sent")).not.toBeInTheDocument()
    await userEvent.type(input, "470123456")
    await userEvent.click(send)
    await expect(input).toBeValid()
    await expect(canvas.getByText("Sent")).toBeVisible()
  },
}
export const CallingCodeAloneDeferred: Story = {
  render: (args) => <DeferredExample {...args} />,
  play: async ({ canvas, args, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    await userEvent.type(input, "04{Backspace}")
    await expect(args.onChange).toHaveBeenLastCalledWith("")
    await expect(input).toHaveValue("0")
  },
}
export const FormReset: Story = {
  render: (args) => <RequiredFormExample {...args} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Country" }), "FR")
    await userEvent.type(input, "0")
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }))
    await waitFor(() => expect(canvas.getByRole("combobox", { name: "Country" })).toHaveValue("BE"))
    const reset = canvas.getByRole("textbox", { name: "Phone number" })
    await expect(reset).toHaveValue("")
    await expect(reset).toBeInvalid()
    await expect(reset).toHaveProperty("validity.valueMissing", true)
    await userEvent.type(reset, "0470123456")
    await expect(reset).toHaveValue("0470 12 34 56")
  },
}
export const FormResetCancelled: Story = {
  render: (args) => <CancelledResetExample {...args} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Country" }), "FR")
    await userEvent.type(input, "0")
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }))
    await new Promise((resolve) => setTimeout(resolve, 50))
    await expect(canvas.getByRole("textbox", { name: "Phone number" })).toHaveValue("0")
    await expect(canvas.getByRole("combobox", { name: "Country" })).toHaveValue("FR")
  },
}
export const RefValidity: Story = {
  render: (args) => <RefValidityExample {...args} />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Phone number" })
    await expect(input).toHaveProperty("validationMessage", "Number already registered.")
  },
}
export const WithValue: Story = { args: { value: "+32470123456" } }
export const Disabled: Story = {
  args: { disabled: true, value: "+32470123456" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toBeDisabled()
    await expect(canvas.getByRole("combobox")).toBeDisabled()
  },
}
export const ReadOnly: Story = { args: { readOnly: true, value: "+32470123456" } }
export const Invalid: Story = { args: { "aria-invalid": true, value: "+32123" } }
export const Dark: Story = { globals: { theme: "dark" } }

import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"
import { Heading } from "@/registry/familis/blocks/heading/heading"
import { Badge } from "@/registry/familis/ui/badge"
import { Button } from "@/registry/familis/ui/button"
const meta = {
  title: "UI/Blocks/Heading",
  component: Heading,
  args: {
    title: "Families",
    description: "Manage the families you support.",
    className: "w-96 max-w-full",
  },
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof Heading>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Families" })).toBeVisible()
  },
}
export const Small: Story = {
  args: { variant: "small" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 2, name: "Families" })).toBeVisible()
  },
}
export const WithActions: Story = { args: { children: <Button>Add family</Button> } }
export const WithTitleAddon: Story = {
  args: {
    title: "Dupont family",
    titleAddon: <Badge variant="secondary">Tablet</Badge>,
    children: <Button>Edit</Button>,
  },
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1, name: "Dupont family" })
    const addon = canvas.getByText("Tablet")
    await expect(addon).toBeVisible()
    // The addon follows the title on its line, before the actions at the end of the row.
    const titleBox = title.getBoundingClientRect()
    const addonBox = addon.getBoundingClientRect()
    const actionBox = canvas.getByRole("button", { name: "Edit" }).getBoundingClientRect()
    await expect(addonBox.left).toBeGreaterThanOrEqual(titleBox.right)
    await expect(addonBox.left - titleBox.right).toBeLessThan(16)
    await expect(addonBox.right).toBeLessThan(actionBox.left)
  },
}
export const TitleOnly: Story = { args: { description: undefined } }
export const Dark: Story = { globals: { theme: "dark" } }

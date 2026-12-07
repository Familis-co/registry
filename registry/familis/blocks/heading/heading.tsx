import { cn } from "cn"
import type { ComponentProps, ReactNode } from "react"

export type HeadingProps = Omit<ComponentProps<"header">, "title" | "children"> & {
  title: string
  description?: string
  variant?: "default" | "small"
  /** Inline right after the title, such as a status badge. Actions go in `children`. */
  titleAddon?: ReactNode
  /** Actions at the end of the row. */
  children?: ReactNode
}

/** Default titles a page (h1); small titles a section (h2). Parent layout owns spacing. */
export function Heading({
  title,
  description,
  variant = "default",
  titleAddon,
  children,
  className,
  ...props
}: HeadingProps) {
  const Title = variant === "default" ? "h1" : "h2"
  const heading = (
    <Title
      className={cn(
        "min-w-0 truncate",
        variant === "small" ? "text-base font-medium" : "text-xl font-semibold tracking-tight",
      )}
    >
      {title}
    </Title>
  )
  return (
    <header
      {...props}
      className={cn("flex flex-wrap items-start justify-between gap-4", className)}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {titleAddon ? (
          <div className="flex min-w-0 items-center gap-2">
            {heading}
            <div className="flex shrink-0 items-center gap-2">{titleAddon}</div>
          </div>
        ) : (
          heading
        )}
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children ? <div className="flex shrink-0 items-center gap-2">{children}</div> : null}
    </header>
  )
}

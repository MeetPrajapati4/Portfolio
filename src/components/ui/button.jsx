import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import "./button.css"

const Button = React.forwardRef(
  ({ className, variant = "default", size = "default", asChild = false, children, ...props }, ref) => {
    const classes = cn("btn", `btn-${variant}`, `btn-size-${size}`, className)

    // Render the child element itself instead of an HTML <slot> wrapper.
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        ref,
        ...props,
        className: cn(classes, children.props.className),
      })
    }

    return (
      <motion.button
        ref={ref}
        className={classes}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        {...props}
      >
        {children}
      </motion.button>
    )
  }
)
Button.displayName = "Button"

export { Button }

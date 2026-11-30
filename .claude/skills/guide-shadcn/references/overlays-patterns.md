---
title: Overlay Patterns
description: "Universal composition pattern for all shadcn-vue overlays: Root > Trigger > Content. Covers v-model:open, as-child, forceMount. Nested overlay gotchas and correct/incorrect patterns."
tags: [overlay, pattern, as-child, v-model-open, forceMount, nested]
---

## Universal Composition Pattern

All shadcn-vue overlays follow the same structure:

```
Root → Trigger → Content → Header / Body / Footer
```

Key patterns shared across all overlay components:

| Pattern | Description |
|---|---|
| `v-model:open` | Two-way binding for programmatic open/close control |
| `as-child` prop | Merges trigger behavior onto your own element instead of wrapping in an extra `<button>` |
| `forceMount` prop | Forces content to stay in the DOM (useful for animations or measuring) |
| Composition-based | Each sub-component is a separate import; no monolithic prop API |

```vue
<!-- as-child pattern — the Button becomes the trigger element directly -->
<DialogTrigger as-child>
  <Button variant="outline">Open</Button>
</DialogTrigger>

<!-- Without as-child — renders an extra wrapping <button> around the text -->
<DialogTrigger>Open</DialogTrigger>
```

---


## Nested Overlay Gotchas

When combining overlays (e.g., a DropdownMenu inside a Dialog), keep these rules in mind:

1. **Set `modal={false}` on inner menus.** If a DropdownMenu is inside a Dialog, the Dialog already manages focus trapping. The DropdownMenu's default `modal={true}` will conflict with the Dialog's focus trap, causing scroll lock issues.

```vue
<!-- Correct: DropdownMenu inside a Dialog -->
<Dialog>
  <DialogContent>
    <DropdownMenu :modal="false">
      <DropdownMenuTrigger as-child>
        <Button variant="outline">Actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </DialogContent>
</Dialog>
```

```vue
<!-- Incorrect: modal DropdownMenu inside Dialog causes focus/scroll conflicts -->
<Dialog>
  <DialogContent>
    <DropdownMenu>
      <!-- This will fight with Dialog's focus trap -->
      <DropdownMenuTrigger as-child>
        <Button variant="outline">Actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Edit</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </DialogContent>
</Dialog>
```

2. **Avoid nesting Dialog inside Dialog.** If you need a confirmation after a form dialog, use AlertDialog inside Dialog — AlertDialog is designed for this use case.

3. **Popover inside Dialog works fine** as long as the Popover's content portals correctly (default behavior).

4. **Tooltip inside any overlay** works as expected since tooltips are non-modal and non-interactive.

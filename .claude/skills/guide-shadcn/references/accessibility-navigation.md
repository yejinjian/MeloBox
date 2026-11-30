---
title: "Accessibility Navigation & Keyboard"
description: "Navigation landmarks (7 types with HTML elements and ARIA roles). Keyboard navigation shortcuts for 13 component types (Dialog, DropdownMenu, Select, Accordion, Tabs, Command, etc.). Focus trap, tab order, as-child patterns."
tags: [accessibility, keyboard, landmarks, focus-trap, tab-order, aria-label, navigation]
---


### Landmark Patterns

| Landmark | HTML Element | ARIA Role | `aria-label` Required When |
|---|---|---|---|
| Main content | `<main>` | `role="main"` (implicit) | Multiple `<main>` on page (rare) |
| Navigation | `<nav>` | `role="navigation"` (implicit) | Multiple `<nav>` on page (common) |
| Search | `<search>` or `<form>` | `role="search"` | Always recommended |
| Banner | `<header>` | `role="banner"` (implicit) | Multiple `<header>` on page |
| Content info | `<footer>` | `role="contentinfo"` (implicit) | Multiple `<footer>` on page |
| Complementary | `<aside>` | `role="complementary"` (implicit) | Always recommended |
| Region | `<section>` | `role="region"` | Must have `aria-label` to be a landmark |

**Correct -- labeled navigation landmarks:**
```vue
<template>
  <div class="min-h-screen">
    <header class="border-b">
      <nav aria-label="Main navigation">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink href="/">Home</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="/about">About</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </nav>
    </header>

    <div class="flex">
      <aside aria-label="Sidebar navigation">
        <nav aria-label="Settings menu">
          <!-- sidebar navigation items -->
        </nav>
      </aside>

      <main>
        <nav aria-label="Breadcrumb">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Settings</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </nav>

        <section aria-label="User settings">
          <!-- content -->
        </section>
      </main>
    </div>

    <footer>
      <nav aria-label="Footer navigation">
        <!-- footer links -->
      </nav>
    </footer>
  </div>
</template>
```

**Incorrect -- missing landmark labels:**
```vue
<template>
  <!-- WRONG: Multiple nav elements without aria-label -->
  <nav>
    <NavigationMenu>...</NavigationMenu>
  </nav>
  <nav>
    <Breadcrumb>...</Breadcrumb>
  </nav>
  <!-- Screen reader cannot distinguish between these navigations -->

  <!-- WRONG: section without aria-label is not a landmark -->
  <section>
    <h2>Settings</h2>
  </section>
</template>
```

---

## 6. Keyboard Navigation

### Keyboard Shortcuts by Component Type

| Component | Key | Action |
|---|---|---|
| **Dialog / AlertDialog / Sheet** | | |
| | `Esc` | Close the dialog |
| | `Tab` | Cycle through focusable elements inside |
| | `Shift+Tab` | Cycle backwards |
| **DropdownMenu / ContextMenu** | | |
| | `Enter` / `Space` | Open menu / Select item |
| | `ArrowDown` | Move to next item |
| | `ArrowUp` | Move to previous item |
| | `Esc` | Close menu |
| | `ArrowRight` | Open submenu |
| | `ArrowLeft` | Close submenu |
| **Select** | | |
| | `Enter` / `Space` | Open dropdown / Select item |
| | `ArrowDown` | Move to next option |
| | `ArrowUp` | Move to previous option |
| | `Esc` | Close dropdown |
| | Type characters | Jump to matching option |
| **Accordion** | | |
| | `Enter` / `Space` | Toggle section |
| | `ArrowDown` | Move to next trigger |
| | `ArrowUp` | Move to previous trigger |
| | `Home` | Move to first trigger |
| | `End` | Move to last trigger |
| **Tabs** | | |
| | `ArrowRight` | Activate next tab |
| | `ArrowLeft` | Activate previous tab |
| | `Home` | Activate first tab |
| | `End` | Activate last tab |
| **Command (cmdk)** | | |
| | `ArrowDown` | Move to next item |
| | `ArrowUp` | Move to previous item |
| | `Enter` | Select item |
| | Type characters | Filter items |
| **Checkbox / Switch** | | |
| | `Space` | Toggle state |
| **RadioGroup** | | |
| | `ArrowDown` / `ArrowRight` | Select next option |
| | `ArrowUp` / `ArrowLeft` | Select previous option |
| **Slider** | | |
| | `ArrowRight` / `ArrowUp` | Increase value |
| | `ArrowLeft` / `ArrowDown` | Decrease value |
| | `Home` | Set to minimum |
| | `End` | Set to maximum |
| | `PageUp` | Increase by larger step |
| | `PageDown` | Decrease by larger step |
| **Tooltip** | | |
| | `Tab` (focus trigger) | Show tooltip |
| | `Esc` | Dismiss tooltip |

### Focus Trap in Modals

Dialog, AlertDialog, and Sheet components automatically trap focus. Do NOT manually implement focus trapping.

**Correct -- Reka UI handles focus trap automatically:**
```vue
<Dialog>
  <DialogTrigger as-child>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <!-- Focus is automatically trapped here -->
    <!-- Tab cycles through: close button, input, cancel, submit -->
    <DialogHeader>
      <DialogTitle>Edit Profile</DialogTitle>
      <DialogDescription>Make changes to your profile.</DialogDescription>
    </DialogHeader>
    <Input placeholder="Username" />
    <DialogFooter>
      <DialogClose as-child>
        <Button variant="secondary">Cancel</Button>
      </DialogClose>
      <Button type="submit">Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**Incorrect -- manual focus trap that conflicts with Reka UI:**
```vue
<!-- WRONG: Do not add manual focus management on top of Reka UI -->
<Dialog>
  <DialogContent @keydown.tab="handleTabTrap" ref="dialogRef" @vue:mounted="focusFirst">
    <!-- Reka UI already handles this -->
  </DialogContent>
</Dialog>
```

### Tab Order Considerations

| Rule | Description |
|---|---|
| Use natural DOM order | Reka UI components follow source order for tab navigation |
| Avoid `tabindex` > 0 | Positive tabindex breaks natural tab flow |
| Use `tabindex="-1"` for programmatic focus | Elements that receive focus programmatically but not via Tab |
| Use `as-child` on triggers | Ensures the trigger element itself is focusable, not a wrapper |

```vue
<!-- CORRECT: as-child makes the Button the actual trigger element -->
<DialogTrigger as-child>
  <Button>Open</Button>
</DialogTrigger>

<!-- INCORRECT: Without as-child, creates extra wrapper that disrupts tab order -->
<DialogTrigger>
  <Button>Open</Button>
</DialogTrigger>
```

---

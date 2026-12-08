This is the design system I would call **Surety Cyber Teal – Midnight Edition**. Out of all the concepts we've explored, this is the one I'd position as the **flagship dark mode**. It feels premium, modern, and immediately communicates security without becoming overly "hacker" themed.

---

# Surety Design System v3.0

## Cyber Teal – Midnight Edition

### Design Philosophy

**Apple Wallet**
+
**Linear**
+
**Arc Browser**
+
**Stripe Dashboard**
+
**Nothing OS**
+
**Tesla UI**

**Feeling**

> Premium • Secure • Calm • Modern • Executive • Futuristic (subtle)

---

# Brand Palette

## Primary

Cyber Teal

```text
#00C2D1
```

Hover

```text
#00AFC2
```

Pressed

```text
#0097A7
```

---

## Secondary

Electric Cyan

```text
#22D3EE
```

---

## Accent

Emerald

```text
#22C55E
```

---

## Glow

Neon Aqua

```text
#5EEAD4
```

---

## Highlight

Sky Cyan

```text
#38BDF8
```

---

# Background System

Main Background

```text
#050608
```

Surface

```text
#090B0F
```

Card

```text
#0D1117
```

Elevated Card

```text
#111827
```

Popup

```text
#151B23
```

Overlay

```text
rgba(0,0,0,.65)
```

---

# Text

Primary

```text
#F8FAFC
```

Secondary

```text
#CBD5E1
```

Muted

```text
#94A3B8
```

Disabled

```text
#64748B
```

Divider

```text
#1E293B
```

Border

```text
#243041
```

---

# Hero Card

Background

```css
linear-gradient(
135deg,

#0D1117,

#091E22,

#102D30
)
```

Border

```text
#1F4047
```

Glow

```css
rgba(0,194,209,.18)
```

Shadow

```css
0 24px 60px rgba(0,0,0,.55)
```

Radius

```text
32px
```

---

# Search Bar

Background

```text
#090B0F
```

Border

```text
#23313D
```

Icon

```text
#94A3B8
```

Placeholder

```text
#64748B
```

Focus Border

```text
#00C2D1
```

Glow

```css
0 0 18px rgba(0,194,209,.20)
```

---

# Cards

Background

```text
#0D1117
```

Border

```text
#1E293B
```

Radius

```text
24px
```

Shadow

```css
0 12px 35px rgba(0,0,0,.45)
```

Hover

```css
translateY(-3px)

+

0 20px 45px rgba(0,194,209,.08)
```

---

# Mini Cards

Background

```text
#0D1117
```

Border

```text
#23313D
```

Inner Highlight

```css
rgba(255,255,255,.03)
```

---

# Buttons

## Primary

Background

```text
#00C2D1
```

Text

```text
#041317
```

Hover

```text
#22D3EE
```

Glow

```css
0 10px 28px rgba(0,194,209,.35)
```

---

## Secondary

Background

```text
#101820
```

Border

```text
#23313D
```

Text

```text
#22D3EE
```

---

## Ghost

Transparent

---

# Privacy Score

Ring

```text
#00C2D1
```

Gradient

```text
#00C2D1

↓

#22D3EE
```

Track

```text
#23313D
```

---

# Charts

Line

```text
#22D3EE
```

Point

```text
#00C2D1
```

Fill

```css
rgba(34,211,238,.18)
```

Grid

```text
#1E293B
```

---

# Status Colors

## Success

Primary

```text
#22C55E
```

Background

```text
#052E16
```

Text

```text
#86EFAC
```

---

## Warning

Primary

```text
#FBBF24
```

Background

```text
#2B1B00
```

Text

```text
#FDE68A
```

---

## Danger

Primary

```text
#EF4444
```

Background

```text
#2B0B0B
```

Text

```text
#FCA5A5
```

---

## Info

Primary

```text
#38BDF8
```

Background

```text
#082F49
```

Text

```text
#7DD3FC
```

---

# Icon Colors

Documents

```text
#22D3EE
```

Consent

```text
#22C55E
```

Deletion

```text
#FBBF24
```

Share

```text
#38BDF8
```

Reminder

```text
#8B5CF6
```

Reports

```text
#22D3EE
```

---

# Notification Chips

New

```text
Background
#083344

Text
#67E8F9
```

Pending

```text
Background
#052E16

Text
#86EFAC
```

Warning

```text
Background
#2B1B00

Text
#FCD34D
```

Overdue

```text
Background
#2B0B0B

Text
#FCA5A5
```

Review

```text
Background
#082F49

Text
#7DD3FC
```

---

# Navigation

Background

```text
#090B0F
```

Border

```text
#1F2937
```

Active

```text
#00C2D1
```

Inactive

```text
#94A3B8
```

Center FAB

Background

```text
#00C2D1
```

Shadow

```css
0 0 35px rgba(0,194,209,.45)
```

---

# Typography

Display

```text
36 Bold
```

Heading

```text
28 Bold
```

Section

```text
22 SemiBold
```

Body

```text
16 Medium
```

Caption

```text
14 Regular
```

Small

```text
12 Regular
```

Font Family

```
SF Pro Display

Fallback

Inter
```

---

# Border Radius

Hero

```
32px
```

Cards

```
24px
```

Buttons

```
18px
```

Inputs

```
20px
```

FAB

```
28px
```

---

# Elevation

Level 1

```css
0 4px 10px rgba(0,0,0,.30)
```

Level 2

```css
0 10px 24px rgba(0,0,0,.40)
```

Level 3

```css
0 20px 50px rgba(0,0,0,.50)
```

Hero

```css
0 28px 80px rgba(0,0,0,.60)
```

---

# Motion Design

To make the interface feel alive without distracting the user:

* Hero shield floats gently (2–3 px vertical motion over ~6 seconds) with a soft breathing glow.
* Cards lift 2–4 px and slightly brighten on hover or touch, with a stronger shadow.
* The search bar gains a subtle cyan border glow when focused.
* Buttons scale to about 98% on press with a spring-back animation.
* Charts animate their lines over 600–800 ms when data loads.
* The compliance ring animates smoothly from 0% to its current value.
* New notification badges pulse very subtly until viewed.
* Screen transitions use a 250–300 ms fade and slight upward slide.



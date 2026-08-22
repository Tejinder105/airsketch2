# CanvasAI PRD

# Section 3 — Functional Requirements & User Stories

---

# 3.1 Purpose

This section defines **what the system must do**.

Each feature contains:

* Description
* Priority
* User stories
* Functional requirements
* Acceptance criteria

---

# Epic 1 — Canvas Engine

---

# Feature 1.1 Infinite Canvas

## Priority

⭐⭐⭐⭐⭐ Critical

---

## Description

The application provides an infinite drawing space where users can create and organize diagrams without predefined size limitations.

---

## User Stories

**As a developer**

I want an infinite canvas

So that I never run out of space while designing systems.

---

**As a student**

I want to zoom out and organize multiple diagrams

So I can compare them.

---

## Functional Requirements

The user can

* Pan infinitely.
* Zoom from 5% to 800%.
* Navigate using mouse, touchpad, or touch.
* Center the viewport.
* Reset zoom.

---

## Acceptance Criteria

✓ No visible canvas boundaries.

✓ Smooth panning at 60 FPS.

✓ Zoom remains centered around cursor.

✓ Canvas supports 100,000+ objects.

---

---

# Feature 1.2 Shape Library

## Priority

⭐⭐⭐⭐⭐

---

## Description

Users can create standard diagram shapes.

---

### Initial Shapes

Rectangle

Rounded Rectangle

Circle

Ellipse

Diamond

Triangle

Hexagon

Parallelogram

Cylinder (Database)

Document

Cloud

Actor

Sticky Note

Text

Image

Frame

---

### User Story

As a user

I want different shapes

So I can build architecture diagrams.

---

### Acceptance Criteria

Every shape

* Resizable
* Rotatable
* Color editable
* AI editable

---

---

# Feature 1.3 Selection Tool

Priority

⭐⭐⭐⭐⭐

---

### Functional Requirements

Support

Single selection

Multi-selection

Marquee selection

Ctrl selection

Shift selection

Group selection

---

Operations

Move

Resize

Rotate

Delete

Duplicate

Copy

Paste

Lock

Unlock

---

Acceptance Criteria

Selection box updates instantly.

---

---

# Feature 1.4 Connector System

Priority

⭐⭐⭐⭐⭐

---

## Description

Unlike Excalidraw, connectors remain attached to nodes.

---

### Connector Types

Straight

Orthogonal

Curved

Bezier

Smart Routing

---

### Connection Ports

Every node contains ports.

```text
      ○

○ Rectangle ○

      ○
```

Future

Custom ports

Input ports

Output ports

Database ports

API ports

---

### Functional Requirements

Dragging a node

↓

Connector automatically updates.

---

Dragging connector

↓

Snaps to nearest valid port.

---

Deleting node

↓

Associated connectors handled safely.

---

### Acceptance Criteria

Connectors never detach unexpectedly.

---

---

# Feature 1.5 Smart Routing

Priority

⭐⭐⭐⭐⭐

---

Uses

ELK.js

or

Custom routing engine.

---

Requirements

Avoid overlapping nodes.

Avoid crossing nodes.

Minimize bends.

Support

90°

45°

Bezier

Straight

---

Future

Obstacle avoidance.

---

---

# Feature 1.6 Layers

Priority

⭐⭐⭐⭐

---

Users can

Bring Forward

Bring to Front

Send Backward

Send to Back

Lock layer

Hide layer

Rename layer

---

Future

Layer folders.

---

---

# Feature 1.7 Grid System

Priority

⭐⭐⭐⭐

---

Features

Background grid

Dot grid

Line grid

No grid

Snap to grid

Adjustable spacing

---

Acceptance

Objects align correctly.

---

---

# Feature 1.8 Alignment Tools

Priority

⭐⭐⭐⭐

---

Support

Align Left

Align Right

Align Top

Align Bottom

Center Horizontal

Center Vertical

Distribute Horizontally

Distribute Vertically

---

---

# Feature 1.9 Grouping

Priority

⭐⭐⭐⭐

---

Support

Group

Ungroup

Nested groups

Collapse groups

Lock groups

---

---

# Feature 1.10 Clipboard

Priority

⭐⭐⭐⭐⭐

---

Support

Copy

Paste

Duplicate

Cut

Paste in place

Cross-board paste

---

---

# Feature 1.11 History System

Priority

⭐⭐⭐⭐⭐

---

Support

Undo

Redo

Unlimited history

Command batching

History persistence

---

Acceptance

Undo should complete in under 50 ms.

---

---

# Feature 1.12 Minimap

Priority

⭐⭐⭐

---

Displays

Current viewport

Entire canvas

Selection

Allows quick navigation.

---

---

# Feature 1.13 Search

Priority

⭐⭐⭐⭐

---

Users can search

Node name

Text

Comments

Frames

Components

AI-generated objects

---

---

# Feature 1.14 Frames

Priority

⭐⭐⭐⭐

---

Frames organize work into sections.

Examples

Frontend

Backend

Database

Authentication

---

Frames support

Resize

Collapse

Title

Export

Presentation mode

---

---

# Feature 1.15 Styling

Priority

⭐⭐⭐⭐⭐

---

Users can modify

Fill

Stroke

Opacity

Border

Shadow

Corner Radius

Fonts

Font Size

Line Width

Arrow Style

Roughness

Theme

---

---

# Feature 1.16 Keyboard Shortcuts

Examples

Ctrl+C

Ctrl+V

Ctrl+X

Ctrl+Z

Ctrl+Shift+Z

Delete

Ctrl+A

Ctrl+G

Ctrl+Shift+G

Space → Pan

Middle Mouse → Pan

Wheel → Zoom

Shift+Wheel → Horizontal Scroll

---

# Epic Completion Criteria

The Canvas Engine is considered complete when:

* The whiteboard supports at least **100,000 elements** while maintaining **60 FPS** on typical development hardware.
* Smart connectors remain attached during movement and support automatic rerouting.
* Undo/Redo, grouping, layering, alignment, clipboard, and search function reliably.
* The interaction model feels comparable in responsiveness to professional tools such as Excalidraw or tldraw, while adding semantic connectors and structured editing capabilities.

---

**Next Section:** **Epic 2 – AI Diagram Generation**, which will define the AI pipeline, JSON schema, prompt processing, supported diagram types, editing commands, and the fine-tuning strategy for the model.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

IGEVE (Instituto de Gestão e Valorização da Educação) Procurement Interface - a web-based procurement management system for educational institution purchasing workflows. This is a frontend specification project ready for implementation.

## Technology Stack

- **Framework:** Next.js with TypeScript
- **Styling:** Tailwind CSS (required)
- **UI Components:** Shadcn/UI (recommended)
- **Icons:** Lucide React
- **Backend Integration:** n8n webhooks (POST requests with JSON payloads)

## Architecture

### Three Core Modules

1. **Classificador de Compras** (`/compras`) - Classifies purchases by modality based on value in Salary Minimums (SM = R$ 1,518.00)
   - Endpoint: `POST /webhook/igeve-compras`
   - Modalities: Pequeno Valor (<2 SM), Simplificado (2-10 SM), Seletivo (10-100 SM), Grande Vulto (>100 SM)

2. **Validador de CNDs** (`/cnds`) - Validates supplier fiscal certifications
   - Endpoint: `POST /webhook/igeve-validar-cnds`
   - Checks Federal, State, Municipal CNDs

3. **Liberação de Pagamento** (`/pagamento`) - Final payment approval checklist
   - Endpoint: `POST /webhook/igeve-validar-pagamento`

### Planned Directory Structure

```
/src
  /app
    /actions          # Server Actions for secure n8n webhook calls
    /components
      /ui             # Shadcn UI components
      /dashboard      # Custom widgets (thermometer, CND list)
    /lib
      - types.ts      # TypeScript interfaces
    /compras/page.tsx
    /cnds/page.tsx
    /pagamento/page.tsx
```

## Design System

### Color Palette
- Primary: Slate-900
- Accent: Blue-600
- Success (Pequeno Valor/Approved): Emerald-600
- Warning (Seletivo/Pending): Amber-500
- Danger (Grande Vulto/Rejected): Rose-600

### Design Token Generator
Generate design system tokens from brand colors:
```bash
python .claude/skills/ui-design-system/scripts/design_token_generator.py [brand_color] [style] [format]
```
- Styles: modern, classic, playful
- Formats: json, css, scss

## Mock Data

Example API responses are in `igeve-frontend-context.md` - use these for development and testing.

## Available Claude Skills

- `/frontend-design` - Create distinctive UI components avoiding generic AI aesthetics
- `/ui-design-system` - Design token generation and component documentation
- `/ux-researcher-designer` - Persona generation and journey mapping

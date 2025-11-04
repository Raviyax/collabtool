# Team Collaboration Tool - Frontend

A fully standardized, production-ready React TypeScript frontend built with Next.js.

## 🎯 Project Standards

- **TypeScript** - 100% type-safe codebase
- **Component-Based** - Reusable, composable components
- **Clean Architecture** - Separation of concerns
- **DRY Principle** - No code duplication
- **Consistent Patterns** - Uniform code style

## 📁 Structure

```
src/
├── app/              # Next.js pages (13 pages)
├── components/       # Reusable components (24 components)
│   ├── auth/        # Authentication (3)
│   ├── common/      # Shared utilities (6)
│   ├── dashboard/   # Dashboard (1)
│   ├── layout/      # Layouts (1)
│   ├── projects/    # Projects (4)
│   ├── tasks/       # Tasks (2)
│   └── ui/          # Base UI (5)
├── hooks/           # Custom React hooks (6)
├── lib/             # Core utilities (2)
├── types/           # TypeScript definitions (1)
└── utils/           # Helper functions (1)
```

## 🧩 Component System

### UI Layer (Base Components)
- `Button` - Action buttons with variants
- `Card` - Content containers
- `Badge` - Status indicators
- `Input` - Form inputs
- `Select` - Dropdowns

### Common Layer (Shared Components)
- `Avatar` - User avatars
- `Breadcrumb` - Navigation breadcrumbs
- `EmptyState` - Empty data states
- `ErrorMessage` - Error displays
- `LoadingSpinner` - Loading indicators
- `PageHeader` - Page headers

### Feature Layer (Domain Components)
- Projects: Header, Details, Form, TeamMembers
- Tasks: Table, Form
- Dashboard: Card

## 🔧 Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📝 Code Standards

### Component Structure
```tsx
import { ComponentProps } from "@/types";
import { Button, Card } from "@/components/ui";

export default function MyComponent({ prop }: ComponentProps) {
  return (
    <Card>
      <Button>Action</Button>
    </Card>
  );
}
```

### Naming Conventions
- Components: `PascalCase`
- Functions: `camelCase`
- Files: Match component name
- Types: `PascalCase`

### Import Order
1. React/Next.js
2. Third-party libraries
3. Components
4. Hooks
5. Utils/Types

## 🎨 Design System

### Colors
- Primary: Blue (#2563eb)
- Success: Green (#16a34a)
- Warning: Yellow (#ca8a04)
- Danger: Red (#dc2626)
- Gray: Neutral tones

### Spacing
- Consistent padding: p-4, p-6
- Gap spacing: gap-2, gap-4, gap-6
- Margin: mb-4, mb-6

## 🔐 Authentication

JWT-based authentication with token storage in localStorage.

## 📡 API Integration

Centralized API client in `lib/api.ts` using Axios.

## 🚀 Features

- User authentication (login/register)
- Project management (CRUD)
- Task management (CRUD)
- Real-time meetings (Amazon Chime)
- Team collaboration
- Profile management

## 📚 Documentation

- `ARCHITECTURE.md` - Architecture patterns
- `CLEAN_ARCHITECTURE.md` - Clean code standards

## ✅ Quality Checklist

- [x] All components typed
- [x] No unused files
- [x] No code duplication
- [x] Consistent styling
- [x] Error handling
- [x] Loading states
- [x] Empty states
- [x] Responsive design
- [x] Production-ready

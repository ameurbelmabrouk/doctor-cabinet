# 🔧 Doctor Cabinet - Development Guide

## Architecture Overview

### Component Structure

The application uses a single-file architecture (`main.jsx`) with all components defined in one place. This approach:
- ✅ Simplifies state management
- ✅ Reduces import complexity
- ✅ Makes the codebase easy to understand
- ✅ Facilitates quick prototyping

For production, consider splitting into:
```
src/
├── components/
│   ├── common/
│   │   ├── Button.jsx
│   │   ├── Modal.jsx
│   │   └── Input.jsx
│   ├── dashboard/
│   │   ├── Dashboard.jsx
│   │   ├── StatCard.jsx
│   │   └── QuickActions.jsx
│   ├── calendar/
│   │   ├── Calendar.jsx
│   │   ├── DayView.jsx
│   │   ├── WeekView.jsx
│   │   └── AppointmentModal.jsx
│   ├── patients/
│   │   ├── Patients.jsx
│   │   ├── PatientCard.jsx
│   │   ├── PatientProfile.jsx
│   │   └── PatientModal.jsx
│   └── layout/
│       ├── Sidebar.jsx
│       └── Layout.jsx
├── context/
│   └── AppContext.jsx
├── hooks/
│   ├── useAuth.jsx
│   └── useLocalStorage.jsx
├── utils/
│   ├── dateHelpers.js
│   ├── validators.js
│   └── constants.js
└── services/
    ├── api.js
    └── storage.js
```

## State Management

### Context API Implementation

```javascript
// Current structure
AppContext provides:
- currentUser (authentication state)
- patients (array of patient objects)
- appointments (array of appointment objects)
- scheduleSettings (configuration object)
- Action methods (add, update, delete operations)
```

### Why Context API?

1. **No additional dependencies** - Uses built-in React features
2. **Simple for this scale** - Perfect for small to medium apps
3. **Easy to understand** - Clear data flow
4. **Performance adequate** - For the current feature set

### When to Consider Redux?

Consider migrating to Redux Toolkit when:
- User count grows significantly
- Real-time collaboration needed
- Complex state dependencies emerge
- Time-travel debugging required
- Team prefers Redux patterns

## Data Flow

### Read Operations
```
Component → useApp() → Context → localStorage → Display
```

### Write Operations
```
Component → Action (add/update/delete) → Context Update → localStorage → Re-render
```

### Example: Creating an Appointment

```javascript
// 1. User fills form in AppointmentModal
const [formData, setFormData] = useState({...});

// 2. Form submission calls context action
const { addAppointment } = useApp();
addAppointment(formData);

// 3. Context updates state and localStorage
const addAppointment = (appointment) => {
  const newAppointment = { ...appointment, id: Date.now().toString() };
  setAppointments([...appointments, newAppointment]);
  // Automatically saved to localStorage via useEffect
};

// 4. All components using appointments re-render
```

## Styling Strategy

### CSS Architecture

**Why custom CSS over Tailwind?**
- More control over animations
- Better for unique medical theme
- Easier to maintain consistent design system
- No build-time dependency
- Smaller bundle size for this use case

### CSS Variable System

```css
/* Theme can be changed by modifying root variables */
:root {
  /* Colors */
  --primary: #2563eb;
  --accent: #0891b2;
  
  /* Spacing */
  --space-sm: 0.5rem;
  --space-md: 1rem;
  
  /* Transitions */
  --transition-base: 250ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Animation Guidelines

All animations use CSS for performance:
```css
/* Smooth entry animations */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Applied to components */
.dashboard { animation: fadeIn 0.5s ease-out; }
```

## Form Handling

### Current Approach: Controlled Components

```javascript
// Local state management
const [formData, setFormData] = useState({
  name: '',
  phone: '',
  age: '',
  gender: 'Male',
  notes: ''
});

// Update handler
onChange={(e) => setFormData({...formData, name: e.target.value})}
```

### For Production: Consider React Hook Form

```javascript
import { useForm } from 'react-hook-form';

const { register, handleSubmit, formState: { errors } } = useForm();

<input {...register('name', { required: true })} />
{errors.name && <span>This field is required</span>}
```

## Date Handling

### Current Implementation

```javascript
// Simple date manipulation
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const getWeekDates = (date = new Date()) => {
  const week = [];
  const current = new Date(date);
  current.setDate(current.getDate() - current.getDay() + 1);
  for (let i = 0; i < 7; i++) {
    week.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return week;
};
```

### For Complex Scenarios: Consider date-fns

```javascript
import { format, addDays, startOfWeek, eachDayOfInterval } from 'date-fns';

// More robust and tested
const weekDates = eachDayOfInterval({
  start: startOfWeek(new Date(), { weekStartsOn: 1 }),
  end: addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), 6)
});
```

## Performance Optimization

### Current Performance Profile

✅ **Good for:**
- Up to 1000 patients
- Up to 5000 appointments
- Single doctor workflow

⚠️ **May need optimization for:**
- Multiple doctors/cabinets
- 10,000+ records
- Real-time updates

### Optimization Strategies

1. **Memoization**
```javascript
const filteredAppointments = useMemo(() => {
  return appointments.filter(apt => apt.date === selectedDate);
}, [appointments, selectedDate]);
```

2. **Virtualization** (for large lists)
```javascript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={patients.length}
  itemSize={100}
>
  {PatientRow}
</FixedSizeList>
```

3. **Code Splitting**
```javascript
const Calendar = lazy(() => import('./pages/Calendar'));
const Patients = lazy(() => import('./pages/Patients'));

<Suspense fallback={<Loading />}>
  <Calendar />
</Suspense>
```

## Security Considerations

### Current Security Level: Development

**⚠️ Not Production Ready:**
- Passwords stored in plain text
- No encryption for localStorage data
- No CSRF protection
- No rate limiting

### Production Security Checklist

1. **Authentication**
   - [ ] Implement JWT with secure httpOnly cookies
   - [ ] Add refresh token mechanism
   - [ ] Hash passwords with bcrypt (backend)
   - [ ] Add 2FA option

2. **Authorization**
   - [ ] Role-based access control (RBAC)
   - [ ] Permission checks on every action
   - [ ] API endpoint protection

3. **Data Protection**
   - [ ] Encrypt sensitive patient data
   - [ ] Use HTTPS only
   - [ ] Implement Content Security Policy
   - [ ] Add XSS protection headers

4. **Validation**
   - [ ] Backend validation for all inputs
   - [ ] Sanitize user input
   - [ ] Rate limit API endpoints
   - [ ] Add CAPTCHA for login

## Backend Integration Guide

### API Endpoints Structure

```javascript
// Patients
GET    /api/patients           // List all patients
GET    /api/patients/:id       // Get patient details
POST   /api/patients           // Create patient
PUT    /api/patients/:id       // Update patient
DELETE /api/patients/:id       // Delete patient

// Appointments
GET    /api/appointments        // List appointments (with filters)
GET    /api/appointments/:id   // Get appointment details
POST   /api/appointments        // Create appointment
PUT    /api/appointments/:id   // Update appointment
DELETE /api/appointments/:id   // Delete appointment

// Schedule
GET    /api/schedule           // Get schedule settings
PUT    /api/schedule           // Update schedule settings

// Auth
POST   /api/auth/login         // Login
POST   /api/auth/logout        // Logout
POST   /api/auth/refresh       // Refresh token
GET    /api/auth/me            // Get current user
```

### API Service Layer Example

```javascript
// src/services/api.js
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

class ApiService {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${API_BASE}${endpoint}`, config);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    
    return response.json();
  }

  // Patients
  getPatients() {
    return this.request('/patients');
  }

  createPatient(data) {
    return this.request('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Appointments
  getAppointments(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return this.request(`/appointments?${query}`);
  }

  createAppointment(data) {
    return this.request('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export default new ApiService();
```

### Updating Context for API

```javascript
// Before (localStorage)
const addPatient = (patient) => {
  const newPatient = { ...patient, id: Date.now().toString() };
  setPatients([...patients, newPatient]);
};

// After (API)
const addPatient = async (patient) => {
  try {
    const newPatient = await api.createPatient(patient);
    setPatients([...patients, newPatient]);
    return { success: true, patient: newPatient };
  } catch (error) {
    console.error('Failed to create patient:', error);
    return { success: false, error: error.message };
  }
};
```

## Testing Strategy

### Current Status
- ✅ Manual testing completed
- ⚠️ No automated tests

### Recommended Test Setup

```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest
```

### Example Tests

```javascript
// PatientCard.test.jsx
import { render, screen } from '@testing-library/react';
import { PatientCard } from './PatientCard';

describe('PatientCard', () => {
  const mockPatient = {
    id: '1',
    name: 'John Doe',
    phone: '1234567890',
    age: 35,
    gender: 'Male'
  };

  it('renders patient name', () => {
    render(<PatientCard patient={mockPatient} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('displays patient details', () => {
    render(<PatientCard patient={mockPatient} />);
    expect(screen.getByText(/35 years/)).toBeInTheDocument();
    expect(screen.getByText(/Male/)).toBeInTheDocument();
  });
});
```

## Accessibility (a11y)

### Current Accessibility Level: Basic

**✅ Implemented:**
- Semantic HTML elements
- Keyboard navigation for buttons
- Focus states
- Readable contrast ratios

**⚠️ Needs Improvement:**
- ARIA labels for complex widgets
- Screen reader announcements
- Keyboard shortcuts
- Focus trap in modals

### Accessibility Improvements

```javascript
// Add ARIA labels
<button
  aria-label="Create new appointment"
  onClick={handleAddAppointment}
>
  ➕ New Appointment
</button>

// Announce changes to screen readers
const [announcement, setAnnouncement] = useState('');

<div role="status" aria-live="polite" className="sr-only">
  {announcement}
</div>

// When action occurs
setAnnouncement('Appointment created successfully');
```

## Internationalization (i18n)

### For Multi-Language Support

```javascript
// Install react-i18next
npm install react-i18next i18next

// Setup translations
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: {
        'dashboard.title': 'Dashboard',
        'appointment.create': 'Create Appointment'
      }
    },
    fr: {
      translation: {
        'dashboard.title': 'Tableau de bord',
        'appointment.create': 'Créer un rendez-vous'
      }
    }
  },
  lng: 'en',
  fallbackLng: 'en'
});

// Use in components
import { useTranslation } from 'react-i18next';

function Dashboard() {
  const { t } = useTranslation();
  return <h1>{t('dashboard.title')}</h1>;
}
```

## Environment Configuration

### .env Setup

```bash
# Create .env file
VITE_APP_NAME="Doctor Cabinet"
VITE_API_URL=http://localhost:3001/api
VITE_ENABLE_ANALYTICS=false
VITE_MAX_FILE_SIZE=5242880
```

### Using Environment Variables

```javascript
const config = {
  apiUrl: import.meta.env.VITE_API_URL,
  appName: import.meta.env.VITE_APP_NAME,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD
};
```

## Deployment Guide

### Build Process

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Test production build locally
npm run preview
```

### Deployment Platforms

**Vercel:**
```bash
npm install -g vercel
vercel --prod
```

**Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod
```

**Docker:**
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Monitoring & Analytics

### Error Tracking

```javascript
// Install Sentry
npm install @sentry/react

// Initialize
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

### Usage Analytics

```javascript
// Google Analytics 4
import ReactGA from 'react-ga4';

ReactGA.initialize('G-XXXXXXXXXX');

// Track page views
useEffect(() => {
  ReactGA.send({ hitType: "pageview", page: currentPage });
}, [currentPage]);

// Track events
const handleCreateAppointment = () => {
  ReactGA.event({
    category: 'Appointment',
    action: 'Create',
    label: 'New Appointment'
  });
  addAppointment(formData);
};
```

## Best Practices Summary

### Do's ✅
- Use semantic HTML
- Keep components focused and small
- Validate all user inputs
- Handle errors gracefully
- Write descriptive variable names
- Add loading states
- Implement optimistic updates
- Use TypeScript for large projects
- Add comprehensive error boundaries

### Don'ts ❌
- Don't store sensitive data in localStorage (production)
- Don't skip input validation
- Don't ignore accessibility
- Don't commit secrets to git
- Don't ignore console warnings
- Don't over-optimize prematurely
- Don't skip code reviews
- Don't deploy without testing

## Next Steps for Production

1. **Week 1-2: Core Infrastructure**
   - [ ] Set up backend API
   - [ ] Implement authentication
   - [ ] Configure database
   - [ ] Set up CI/CD pipeline

2. **Week 3-4: Security & Validation**
   - [ ] Add input validation
   - [ ] Implement RBAC
   - [ ] Set up SSL/HTTPS
   - [ ] Add security headers

3. **Week 5-6: Features & Polish**
   - [ ] Add email notifications
   - [ ] Implement SMS reminders
   - [ ] Add file upload for documents
   - [ ] Create PDF reports

4. **Week 7-8: Testing & Launch**
   - [ ] Write automated tests
   - [ ] Perform security audit
   - [ ] Load testing
   - [ ] Deploy to production

## Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [MDN Web Docs](https://developer.mozilla.org)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [OWASP Security](https://owasp.org/www-project-top-ten/)

---

**This application is a solid foundation. With proper backend integration and security measures, it's ready for production use.**

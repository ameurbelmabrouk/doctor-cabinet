# 🏥 Doctor Cabinet Management System

A professional, desktop-first web application for managing doctor appointments, patients, schedules, and daily clinical workflow.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/react-18.3.1-blue.svg)
![Vite](https://img.shields.io/badge/vite-5.4-purple.svg)

## ✨ Features

### 📅 Appointment Management
- **Calendar Views**: Daily and weekly calendar displays
- **CRUD Operations**: Create, edit, and delete appointments
- **Status Tracking**: Scheduled, Completed, Cancelled, No-show
- **Time Slot Management**: Prevent double booking with intelligent scheduling
- **Color-Coded Status**: Visual distinction for appointment states
- **Search & Filter**: Quick search by patient name and status filtering

### 👥 Patient Management
- **Patient Profiles**: Comprehensive patient information storage
- **Quick Search**: Instant patient lookup by name or phone
- **Visit History**: Complete appointment history per patient
- **Medical Notes**: Store patient-specific medical information
- **Demographics**: Track age, gender, contact information

### 📊 Dashboard
- **Today's Overview**: Quick view of daily appointments
- **Key Metrics**: Total patients, upcoming appointments, missed visits
- **Quick Actions**: Rapid access to common tasks
- **Visual Statistics**: Color-coded stat cards for important metrics

### ⚙️ Schedule Settings
- **Working Days**: Configure which days you work
- **Working Hours**: Set daily start and end times
- **Break Times**: Define lunch breaks and rest periods
- **Holiday Blocking**: Block specific dates (UI ready)

### 📈 Reports & Analytics
- **Appointment Statistics**: Total, completed, cancelled, no-show rates
- **Monthly Summaries**: Track appointments per month
- **Export Options**: CSV and PDF export (UI ready)
- **Success Metrics**: Completion rates and patterns

## 🚀 Technology Stack

- **Frontend Framework**: React 18.3
- **Build Tool**: Vite 5.4
- **State Management**: React Context API
- **Styling**: Custom CSS with CSS Variables
- **Data Persistence**: localStorage
- **Fonts**: Manrope (body), Poppins (display)

## 📋 Prerequisites

- Node.js 16+ and npm/yarn
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🔧 Installation

1. **Clone or extract the project**
   ```bash
   cd doctor-cabinet
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000`

## 🔐 Authentication

### Demo Credentials

**Doctor Account:**
- Username: `doctor`
- Password: `doctor123`
- Access: Full system access

**Assistant Account:**
- Username: `assistant`
- Password: `assist123`
- Access: Limited to appointments and patients

## 📱 Application Structure

```
doctor-cabinet/
├── index.html              # Entry HTML file
├── package.json            # Dependencies and scripts
├── vite.config.js         # Vite configuration
├── src/
│   ├── main.jsx           # Main React application (all-in-one)
│   └── index.css          # Complete styling
└── README.md              # This file
```

## 🎨 Design System

### Color Palette
- **Primary Blue**: `#2563eb` - Main actions, links, active states
- **Accent Cyan**: `#0891b2` - Secondary highlights
- **Success Green**: `#10b981` - Completed appointments
- **Warning Orange**: `#f59e0b` - Alerts, notes
- **Danger Red**: `#ef4444` - Cancellations, errors
- **Gray Scale**: 50-900 range for backgrounds and text

### Typography
- **Headings**: Manrope (300-800 weight)
- **Body**: Manrope (400-600 weight)
- **Display**: Poppins (400-700 weight)

### Layout Principles
- Desktop-first responsive design
- Minimum screen width: 1024px optimal
- Sidebar navigation: 260px fixed width
- Content area: Fluid with max-width constraints
- Card-based component architecture

## 🗂️ Application Pages

### 1. Dashboard
- Today's appointments list
- Upcoming appointments preview
- Key statistics (4 stat cards)
- Quick action buttons

### 2. Calendar
- Day view with timeline
- Week view with 7-day grid
- Appointment creation modal
- Status update functionality
- Patient search integration

### 3. Patients
- Grid view of all patients
- Patient cards with avatars
- Search functionality
- Add new patient modal
- Click to view detailed profile

### 4. Patient Profile
- Large avatar with initials
- Complete patient information
- Editable fields
- Visit history timeline
- Delete patient option

### 5. Settings
- Working days selector (7-day grid)
- Working hours configuration
- Break time settings
- Save functionality with confirmation

### 6. Reports
- Total appointments count
- Completion rate statistics
- Cancellation and no-show metrics
- Monthly summary
- Export options (UI placeholders)

## 💾 Data Management

### Local Storage
All data is persisted in browser localStorage:
- `currentUser`: Logged-in user information
- `patients`: Array of patient records
- `appointments`: Array of appointment records
- `scheduleSettings`: Working hours and days configuration

### Data Models

**Patient:**
```javascript
{
  id: string,
  name: string,
  phone: string,
  age: number,
  gender: "Male" | "Female" | "Other",
  notes: string
}
```

**Appointment:**
```javascript
{
  id: string,
  patientId: string,
  date: string (YYYY-MM-DD),
  time: string (HH:mm),
  reason: string,
  notes: string,
  status: "Scheduled" | "Completed" | "Cancelled" | "No-show"
}
```

## 🎯 Key Features Implementation

### Appointment Status Flow
1. **Scheduled** (default) - Blue border, upcoming appointment
2. **Completed** - Green border, finished visit
3. **Cancelled** - Red border, appointment cancelled
4. **No-show** - Gray border, patient didn't arrive

### Double Booking Prevention
- Time slot validation (UI ready for backend integration)
- Visual indicators in calendar views
- Conflict detection in appointment modal

### Search & Filter
- Real-time patient name search
- Phone number search support
- Date range filtering
- Status-based filtering

## 🚀 Future Backend Integration

The application is structured for easy backend integration:

1. **Replace localStorage with API calls**:
   - `addPatient()` → `POST /api/patients`
   - `updateAppointment()` → `PUT /api/appointments/:id`
   - `deletePatient()` → `DELETE /api/patients/:id`

2. **Add authentication**:
   - Replace local auth with JWT tokens
   - Implement refresh token mechanism
   - Add role-based access control

3. **Real-time updates**:
   - WebSocket integration for live updates
   - Notification system for appointment reminders
   - Multi-user concurrency handling

## 📦 Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

Build output will be in the `dist/` folder.

## 🎨 Customization

### Changing Colors
Edit CSS variables in `src/index.css`:
```css
:root {
  --primary: #2563eb;        /* Main brand color */
  --accent: #0891b2;         /* Secondary color */
  --success: #10b981;        /* Success states */
  /* ... */
}
```

### Modifying Layout
- Sidebar width: `.sidebar { width: 260px; }`
- Content padding: `.main-content { padding: 2rem; }`
- Card spacing: `gap` properties in grid layouts

## 🐛 Troubleshooting

**Issue**: Appointments not showing
- Check localStorage in browser DevTools
- Verify date format (YYYY-MM-DD)
- Ensure patient exists before creating appointment

**Issue**: Styling not loading
- Clear browser cache
- Check that `index.css` is imported in `main.jsx`
- Verify font CDN links in `index.html`

**Issue**: Data lost after refresh
- Check browser localStorage quota
- Verify localStorage is enabled in browser
- Look for JavaScript errors in console

## 📄 License

This project is licensed under the MIT License.

## 👨‍⚕️ Created For

Professional medical practitioners and clinic administrators who need a reliable, efficient system for managing their daily workflow.

## 🤝 Contributing

This is a demonstration project. For production use, consider:
- Adding comprehensive error handling
- Implementing data validation
- Adding unit and integration tests
- Setting up CI/CD pipeline
- Implementing proper backend API
- Adding accessibility features (WCAG compliance)
- Implementing i18n for multiple languages

## 📞 Support

For issues, questions, or suggestions, please refer to the documentation or create an issue in the project repository.

---

**Built with ❤️ for Healthcare Professionals**

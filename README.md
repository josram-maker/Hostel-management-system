# 🏨 Hostel Booking System

### Find. Reserve. Stay.
Project by;

SAMUEL KILONZO

FELIX MUTUA

ALBERT JOSHUA

EMMANUEL MAMBO

A modern, responsive, web-based **Student Hostel Booking System** developed using HTML5, CSS3, JavaScript and JSON.

The system provides an interactive platform for students to explore hostel accommodation, check room availability, make reservations, manage bookings and view booking receipts.

---

## 📌 Project Overview

The Hostel Booking System is designed to simplify student accommodation discovery and reservation.

It organizes hostel accommodation into four blocks, each containing five floors, with 50 rooms on every floor.

Students can explore available rooms, filter accommodation options, submit booking details, view their reservations and cancel existing bookings.

The application also includes a dashboard for displaying hostel and booking statistics.

## 🎯 Project Objectives

- Digitize the hostel room booking process.
- Provide an organized room catalogue.
- Display room availability and accommodation details.
- Allow students to make room reservations.
- Prevent duplicate active bookings within the application's stored records.
- Enable students to view and cancel bookings.
- Generate booking confirmation receipts.
- Display hostel occupancy statistics.
- Provide a responsive and user-friendly interface.

## 🏢 Hostel Structure

| Component | Quantity |
|---|---:|
| Hostel blocks | 4 |
| Floors per block | 5 |
| Rooms per floor | 50 |
| Total rooms | 1,000 |
| Students per room | 4 |
| Study areas per room | 4 |
| Total student capacity | 4,000 |
| Room price | KSh 10,000 |

### Hostel Blocks

- Block A
- Block B
- Block C
- Block D

Each room accommodates four students and provides four individual study areas.

All rooms have a uniform price of KSh 10,000.

## ✨ Main Features

### 1. Homepage
- Modern landing page.
- Navigation to all application sections.
- Introduction to the hostel facilities.
- Responsive layout.

### 2. Room Catalogue
- Displays hostel room information.
- Dynamically generates room cards.
- Search functionality.
- Filter by hostel block and floor.
- Room availability indicators.
- Room pricing and capacity information.

### 3. Room Booking
- Student information form.
- Room selection.
- Form validation.
- Booking reference generation.
- Availability validation.
- Automatic receipt redirection.

### 4. My Bookings
- View saved reservations.
- Search booking records.
- View booking status.
- Access booking receipts.
- Cancel active bookings.

### 5. Dashboard
- Total room statistics.
- Available room statistics.
- Occupied room statistics.
- Booking statistics.
- Occupancy percentage.
- Hostel block distribution.
- Recent booking records.

### 6. Booking Receipt
- Displays booking reference.
- Displays student details.
- Displays selected room information.
- Shows booking price and status.
- Supports browser printing.

### 7. Responsive Design
- Desktop compatibility.
- Tablet compatibility.
- Mobile-friendly navigation.
- Responsive room catalogue and forms.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| JSON | Initial room data |
| Local Storage | Browser-based booking storage |
| Visual Studio Code | Development environment |
| Git and GitHub | Version control and project hosting |

## 📂 Project Structure

```text
HOSTEL-BOOKING-SYSTEM/
│
├── index.html
├── rooms.html
├── booking.html
├── my-bookings.html
├── about.html
├── dashboard.html
├── receipt.html
│
├── style.css
├── script.js
├── rooms.json
│
└── README.md
```

### File Descriptions

| File | Description |
|---|---|
| `index.html` | Main homepage |
| `rooms.html` | Hostel room catalogue |
| `booking.html` | Student booking form |
| `my-bookings.html` | Booking management page |
| `about.html` | Project information |
| `dashboard.html` | Hostel statistics dashboard |
| `receipt.html` | Booking confirmation receipt |
| `style.css` | Main stylesheet |
| `script.js` | Main JavaScript application logic |
| `rooms.json` | Hostel room data |
| `README.md` | Project documentation |

## 🚀 Getting Started

### Prerequisites

To run this project locally, you need:

- A computer.
- Visual Studio Code.
- A modern web browser.
- Visual Studio Code Live Server extension.

### Installation

**Step 1: Clone the repository**

```bash
git clone https://github.com/YOUR-USERNAME/HOSTEL-BOOKING-SYSTEM.git
```

**Step 2: Open the project folder**

```bash
cd HOSTEL-BOOKING-SYSTEM
```

**Step 3: Open the folder in Visual Studio Code**

```bash
code .
```

Alternatively, open Visual Studio Code and select the project folder manually.

**Step 4: Run the application**

Open `index.html` using the Live Server extension.

The application will open in your default browser.

**Important:** Use Live Server rather than opening the HTML file directly through a `file://` address. The application retrieves its room data from `rooms.json` using JavaScript fetch.

## 🔄 How the Booking Process Works

1. A student opens the homepage.
2. The student navigates to the room catalogue.
3. Available rooms are displayed.
4. The student selects a suitable room.
5. The student enters the required booking details.
6. JavaScript validates the information and room availability.
7. A booking reference is generated.
8. The booking is saved in browser Local Storage.
9. The student is redirected to the receipt page.
10. The student can later view or cancel the booking through My Bookings.

## 💾 Data Management

The application uses two primary data sources.

### Room Data

Initial room information is stored in `rooms.json`.

JavaScript retrieves this information and dynamically generates the room catalogue.

### Booking Data

Booking records are stored using browser Local Storage.

The application uses these storage keys:

```javascript
hostelBookings
hostelBookedRooms
```

Local Storage allows demonstration booking information to remain available after refreshing the browser.

**Storage limitation:** Booking records are stored locally on the user's browser and are not automatically shared with other devices or users.

## 🧪 Testing

The following functionality should be tested:

- Homepage navigation.
- Loading of the 1,000 room records.
- Room searching and filtering.
- Booking form validation.
- Room availability updates.
- Booking receipt generation.
- Viewing saved bookings.
- Booking cancellation.
- Dashboard statistics.
- Receipt printing.
- Responsive display on different devices.

## ⚠️ Current Limitations

This version is a front-end prototype.

- It does not use a centralized database.
- Booking records are stored in browser Local Storage.
- It does not provide real multi-user synchronization.
- It does not include a production authentication system.
- It does not process actual online payments.
- Client-side validation is not a replacement for server-side validation.
- External room images require access to their hosting services.

## 🔮 Future Improvements

Possible future development includes:

- Node.js and Express backend integration.
- PostgreSQL or MySQL database integration.
- Secure student registration and login.
- Administrator authentication and management.
- Centralized real-time room availability.
- Online payment integration.
- Email and SMS booking notifications.
- Booking reports and analytics.
- Enhanced security and server-side validation.

## 🎓 Learning Outcomes

This project demonstrates practical application of:

- HTML document structure.
- CSS styling and responsive design.
- JavaScript functions and event handling.
- DOM manipulation.
- Form validation.
- JSON data processing.
- Browser Local Storage.
- Dynamic content rendering.
- Search and filtering.
- Git and GitHub project management.

## 👨‍💻 Development

Developed as a student web development project to demonstrate how digital technology can simplify hostel accommodation management.

## 📄 License

This project is intended for educational and demonstration purposes. No open-source license is granted unless one is added to the repository.

---

### HOSTEL BOOKING SYSTEM

**Find. Reserve. Stay.**

A digital approach to student hostel accommodation management.

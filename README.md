# Festron: Your Campus Event Hub

Festron is a modern, full-stack web application designed to be the central hub for all college events. It provides a seamless experience for students to discover, register for, and manage their event participation, while offering a powerful and intuitive dashboard for administrators to create, manage, and analyze events.

Built with a cutting-edge tech stack, Festron leverages the power of Next.js, ShadCN UI, and Genkit to deliver a responsive, performant, and intelligent user experience.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **UI:** [React](https://react.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Component Library:** [ShadCN UI](https://ui.shadcn.com/)
- **Generative AI:** [Genkit (Google AI)](https://firebase.google.com/docs/genkit)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Charts & Analytics:** [Recharts](https://recharts.org/)

## Getting Started

Follow these instructions to get the project up and running on your local machine for development and testing purposes.

### Prerequisites

- [Node.js](https://nodejs.org/) (v20 or later recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    ```

2.  **Navigate to the project directory:**
    ```bash
    cd festron-project
    ```

3.  **Install dependencies:**
    This command will download and install all the necessary packages defined in `package.json`.
    ```bash
    npm install
    ```

### Running the Application

Once the installation is complete, you can start the development server:

```bash
npm run dev
```

This will start the application on a local development server, typically at `http://localhost:9002`.

## Key Features

### For Students

- **Event Discovery:** Browse a comprehensive list of all campus events, with filtering options for categories like "Free," "Paid," "Cultural," "Technical," and "Spiritual."
- **Event Details:** View detailed information for each event, including description, date, location, and price.
- **Seamless Registration:** Register for free and paid events with a single click. For paid events, a QR code is displayed for easy payment.
- **My Registrations:** Keep track of all upcoming and past registered events in a dedicated dashboard.
- **AI Assistant:** A friendly chatbot powered by Google's Generative AI to answer any questions about campus events.
- **Profile Management:** View your user profile details.
- **Announcements:** Stay updated with the latest announcements from event organizers via a carousel on the dashboard.
- **Add to Calendar:** Download an `.ics` file for any registered event to easily add it to your personal calendar.

### For Admins & Organizers

- **Admin Dashboard:** Get an at-a-glance overview of key metrics, including total events, total registrations, and total revenue.
- **Event Management:** A full suite of CRUD (Create, Read, Update, Delete) operations for events.
  - **Create New Events:** A user-friendly form to add new events with details like title, description, date, location, images, and payment information.
  - **Edit Events:** Easily update details for existing events.
  - **Delete Events:** Remove events from the platform.
- **Registration Tracking:** View a detailed list of all users registered for a specific event.
- **Attendance Marking:** Mark whether a registered user attended an event using a simple toggle.
- **Status Management:** Approve or reject registrations for events that require manual verification.
- **Analytics:** Visualize event data with interactive charts for:
  - Revenue over time
  - Event popularity by category
  - Registrations per event
- **Post Announcements:** Broadcast important messages to all users, which appear prominently on their dashboards.

## Project Structure

The project follows a standard Next.js App Router structure.

```
src
├── ai/                 # Genkit flows and AI logic
├── app/                # Next.js App Router pages and layouts
│   ├── admin/          # Admin-specific pages
│   ├── dashboard/      # User-facing dashboard pages
│   ├── login/          # Login pages for different user roles
│   ├── globals.css     # Global styles and ShadCN theme variables
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Landing page
├── components/         # Reusable React components
│   ├── charts/         # Recharts components for analytics
│   └── ui/             # ShadCN UI components
├── hooks/              # Custom React hooks
└── lib/                # Shared utilities, data, and type definitions
    ├── data.ts         # Initial seed data for events
    └── utils.ts        # Utility functions like cn()
```

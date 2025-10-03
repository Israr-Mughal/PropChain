# PropChain

A modern, responsive property listing application built with React, TypeScript, and Tailwind CSS.

## Features

- 🏠 **Property Listings**: Browse and search through property listings
- ❤️ **Favorites System**: Save properties to your favorites list
- 🔍 **Advanced Search**: Filter properties by location, price, and type
- 💼 **Dashboard**: Manage your property portfolio
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🎨 **Modern UI**: Built with Tailwind CSS for a clean, professional look

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Linting**: ESLint

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd propchain
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the project for production
- `npm run preview` - Preview the production build
- `npm run lint` - Run ESLint to check for code issues

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout/         # Layout components (Navbar, etc.)
│   ├── PropertyCard/   # Property card component
│   └── SearchFilters/  # Search and filter components
├── pages/              # Page components
│   ├── HomePage.tsx
│   ├── ListingsPage.tsx
│   ├── PropertyDetailPage.tsx
│   ├── FavoritesPage.tsx
│   └── DashboardPage.tsx
├── data/               # Mock data and API calls
├── types/              # TypeScript type definitions
└── App.tsx             # Main application component
```

## Features Overview

### Home Page
- Hero section with property showcase
- Featured properties
- Quick search functionality

### Listings Page
- Complete property listings with filters
- Search and sort functionality
- Property cards with key details

### Property Details
- Detailed property information
- Image gallery
- Contact and booking options

### Favorites
- Save and manage favorite properties
- Easy access to saved listings

### Dashboard
- Property portfolio management
- Wallet integration (mock)
- User statistics and analytics

## Development

The project uses modern React patterns including:
- Functional components with hooks
- TypeScript for type safety
- React Router for navigation
- Context API for state management (where needed)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

If you have any questions or need help, please open an issue on GitHub.

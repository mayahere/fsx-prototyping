# Financial Spreading Prototype

A modern, responsive web application designed for financial analysts to manage company portfolios, analyze financial documents, and perform logical financial spreading and risk assessment.

## Key Features

- **Portfolio Dashboard**: A comprehensive overview of portfolios with filtering by sector and risk level. Displays key financial metrics such as Revenue, YoY Growth, EBITDA, Leverage, and Liquidity.
- **Document Management**: Upload, manage, and seamlessly process financial documents.
- **Financial Spreading Interface**: Advanced mapping and spreading tools to efficiently process and analyze financial data.
- **Validation & Review**: Built-in validation dashboards and review workflows to ensure data accuracy and compliance.
- **Spreading Rules**: Configurable rules engine allowing custom financial spreading logic.
- **Analysis Results**: Deep-dive analytics, mock data visualizations, and result tracking for individual companies.
- **Modern UI/UX**: Sleek, data-dense interfaces crafted with Tailwind CSS for optimal user experience.

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Data Visualization**: Recharts
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Install dependencies:

   ```bash
   npm install
   ```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or your configured Vite port).

### Production Build

To build the application for production:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Docker Support

The project includes pre-configured Docker support using an Nginx alpine image to serve the production build.

To build and start the containerized application:

```bash
docker-compose up --build -d
```

The application will be mapped to port `8080` by default and available at `http://localhost:8080`.

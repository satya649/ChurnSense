# React ChurnSense Frontend

Interactive React frontend for ChurnSense - Customer Churn Prediction System.

## Features

- ⚡ Fast, responsive UI built with React 18 + Vite
- 📊 Interactive charts and visualizations
- 👤 Single customer prediction
- 📤 Bulk CSV upload
- 📈 Real-time analytics dashboard
- 🎨 Modern UI with Tailwind CSS

## Setup

### Install Dependencies

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at http://localhost:5173

### Production Build

```bash
npm run build
```

## Project Structure

```
src/
├── api/
│   └── client.js           # API client for backend
├── components/
│   ├── CommonComponents.jsx # Shared UI components
│   └── Layout.jsx          # Header & Footer
├── pages/
│   ├── Home.jsx            # Landing page
│   ├── Predict.jsx         # Single prediction page
│   ├── Upload.jsx          # CSV upload page
│   └── Dashboard.jsx       # Analytics dashboard
├── App.jsx                 # Main app component
├── main.jsx                # Entry point
└── index.css               # Tailwind + custom styles
```

## Configuration

- Backend API: http://localhost:8000
- Frontend Port: 5173

Make sure the backend is running before using the frontend.

## Technologies

- React 18
- Vite
- React Router v6
- Tailwind CSS
- Axios
- Chart.js & React-ChartJS-2
- Lucide Icons

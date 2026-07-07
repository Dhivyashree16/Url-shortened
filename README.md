# LinkBeacon - URL Shortener with Analytics

A full-stack URL shortening platform with comprehensive analytics tracking, built for the Katomaran Technologies Hackathon.

## Features

### Mandatory Features
- **Authentication**: User signup and login with JWT-based authentication
- **URL Shortening**: Convert long URLs into short, unique codes with custom alias support
- **User Dashboard**: View all created URLs with click counts and management options
- **Analytics**: Track clicks, visit timestamps, device/browser information
- **QR Code Generation**: Automatic QR code generation for each shortened URL

### Bonus Features Implemented
- Custom aliases for short URLs
- QR code generation for easy sharing
- Expiry date support for links
- Device and browser analytics
- Interactive charts for daily click trends
- Responsive and modern UI

## Tech Stack

### Frontend
- React 18
- React Router DOM for routing
- Axios for API calls
- Recharts for analytics visualization
- Vite for build tooling

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- QRCode library for QR generation
- nanoid for unique short code generation

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Login   │  │  Signup  │  │Dashboard │  │Analytics │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                              │                                │
│                              ▼                                │
│                    AuthContext (State Management)            │
└──────────────────────────────┼───────────────────────────────┘
                               │ HTTP/REST API
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                      Backend (Express)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth Routes  │  │  URL Routes  │  │  Middleware  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                              │                                │
│                              ▼                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth Controller│ │ URL Controller│ │  JWT Auth    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────────────┼───────────────────────────────┘
                               │ Mongoose ODM
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                      MongoDB Database                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │   User   │  │    URL   │  │  Visits  │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└──────────────────────────────────────────────────────────────┘
```

## Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date
}
```

### URL Model
```javascript
{
  originalUrl: String,
  shortCode: String (unique),
  customAlias: String (optional, unique),
  userId: ObjectId (ref: User),
  clicks: Number,
  visits: [{
    timestamp: Date,
    userAgent: String,
    device: String,
    browser: String,
    ip: String
  }],
  lastVisited: Date,
  qrCode: String,
  expiryDate: Date (optional),
  createdAt: Date
}
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/linkbeacon
JWT_SECRET=your_jwt_secret_key_change_this_in_production
NODE_ENV=development
```

4. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Running the Application

1. Make sure MongoDB is running
2. Start the backend server (in one terminal)
3. Start the frontend server (in another terminal)
4. Open `http://localhost:3000` in your browser

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### URL Management
- `POST /api/url/shorten` - Create a short URL (protected)
- `GET /api/url/myurls` - Get user's URLs (protected)
- `GET /api/url/analytics/:id` - Get URL analytics (protected)
- `DELETE /api/url/:id` - Delete a URL (protected)
- `GET /:shortCode` - Redirect to original URL (public)

## Assumptions Made

1. MongoDB is running locally on the default port (27017)
2. JWT secret is stored in environment variables for security
3. User passwords are hashed using bcryptjs before storage
4. Short codes are 8-character random strings using nanoid
5. Custom aliases are optional and must be unique
6. QR codes are generated as base64 data URLs
7. Device and browser detection is based on user-agent strings
8. Analytics data is stored as an embedded array within the URL document
9. Frontend uses Vite's proxy to handle CORS during development
10. The application is designed for single-user URL management per account

## AI Planning Document

### Development Approach

1. **Backend Development**
   - Set up Express server with MongoDB connection
   - Create database models for User and URL with embedded analytics
   - Implement JWT-based authentication with password hashing
   - Build REST API endpoints for authentication and URL management
   - Add analytics tracking on URL redirects
   - Implement QR code generation

2. **Frontend Development**
   - Initialize React with Vite for fast development
   - Set up React Router for navigation
   - Create AuthContext for state management
   - Build authentication pages (Login/Signup)
   - Create Dashboard with URL creation and listing
   - Implement Analytics page with charts using Recharts
   - Add responsive design with Tailwind-like CSS

3. **Integration**
   - Configure CORS between frontend and backend
   - Set up API proxy in Vite config
   - Test all user flows end-to-end
   - Verify analytics tracking works correctly

### Key Design Decisions

- Used MongoDB for flexible schema and embedded analytics data
- Chose JWT for stateless authentication
- Implemented device/browser detection on the server side
- Used Recharts for beautiful, responsive analytics charts
- Embedded visits array in URL document for efficient queries
- Generated QR codes as base64 strings to avoid file storage

## Architecture Diagram

The application follows a classic three-tier architecture:

1. **Presentation Layer**: React frontend with component-based architecture
2. **Application Layer**: Express.js REST API with controller pattern
3. **Data Layer**: MongoDB with Mongoose ODM

Data flow:
- User actions in React trigger API calls via Axios
- Express routes handle requests and delegate to controllers
- Controllers interact with MongoDB through Mongoose models
- Responses are sent back to frontend and update React state

## Security Considerations

- Passwords are hashed using bcryptjs (10 rounds)
- JWT tokens are used for authentication with 7-day expiry
- Environment variables store sensitive configuration
- Input validation on both frontend and backend
- Protected routes require valid JWT tokens
- CORS is configured to allow frontend origin

## Future Enhancements

- Add bulk URL shortening via CSV upload
- Implement public stats page for shared URLs
- Add ability to edit destination URLs
- Implement geolocation tracking
- Add email notifications for link expiry
- Implement URL grouping/folders
- Add team/collaboration features
- Implement rate limiting for API endpoints

## Demo Video

[Add your Loom or YouTube video link here demonstrating the application]

## Submission Details

This project is a part of a hackathon run by https://katomaran.com

## License

ISC
#   U p t i m e - p l u s e  
 #   U r l - s h o r t e n e d  
 
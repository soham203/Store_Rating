# Store Rating Application

A comprehensive web application that allows users to submit ratings for stores registered on the platform. Built with Express.js backend, PostgreSQL database, and React.js frontend.

## Features

### User Roles & Functionality

#### System Administrator
- Add new stores, normal users, and admin users
- Dashboard with total counts (users, stores, ratings)
- View and manage all users with filtering and sorting
- View and manage all stores with filtering and sorting
- Full CRUD operations on users and stores

#### Normal User
- Sign up and log in to the platform
- Update password and profile information
- View list of all registered stores
- Search stores by name and address
- Submit ratings (1-5 stars) for individual stores
- Modify submitted ratings

#### Store Owner
- Log in to the platform
- Update password and profile information
- View list of users who rated their stores
- See average rating of their stores
- Dashboard with store performance metrics

### Technical Features
- JWT-based authentication
- Role-based access control
- Form validation (client and server-side)
- Responsive design with Tailwind CSS
- Real-time search and filtering
- Pagination for large datasets
- Sorting capabilities
- Secure password requirements

## Tech Stack

- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL
- **Frontend**: React.js, Tailwind CSS
- **Authentication**: JWT, bcryptjs
- **Validation**: express-validator, react-hook-form
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd store-rating-app
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (backend + frontend)
npm run install-all
```

### 3. Database Setup

#### Create PostgreSQL Database
```sql
CREATE DATABASE store_rating_db;
```

#### Configure Environment Variables
Copy the environment template and update with your database credentials:

```bash
cd backend
cp env.example .env
```

Edit `.env` file:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_db
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password

# JWT Configuration
JWT_SECRET=your_secure_jwt_secret_key_here
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5000
NODE_ENV=development
```

#### Run Database Setup Script
```bash
npm run setup-db
```

This will:
- Create all necessary tables
- Set up indexes for performance
- Create a default admin user

**Default Admin Credentials:**
- Email: `admin@storeapp.com`
- Password: `Admin@123`

### 4. Start the Application

#### Development Mode (Both Backend & Frontend)
```bash
npm run dev
```

#### Individual Services
```bash
# Backend only
npm run server

# Frontend only
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `PUT /api/auth/change-password` - Change password
- `GET /api/auth/profile` - Get user profile

### Users
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/store-owner-dashboard` - Store owner dashboard
- `GET /api/users/my-stores` - Get user's stores

### Stores
- `GET /api/stores` - Get all stores with search/filtering
- `GET /api/stores/:id` - Get store details (authenticated)
- `GET /api/stores/:id/public` - Get store details (public)

### Ratings
- `POST /api/ratings/:storeId` - Submit/update rating
- `GET /api/ratings/my-ratings` - Get user's ratings
- `GET /api/ratings/store/:storeId` - Get store ratings (store owners)
- `DELETE /api/ratings/:storeId` - Delete rating

### Admin (System Administrator Only)
- `GET /api/admin/dashboard` - Admin dashboard
- `POST /api/admin/users` - Create new user
- `GET /api/admin/users` - Get all users with filtering
- `GET /api/admin/users/:id` - Get user details
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `POST /api/admin/stores` - Create new store
- `GET /api/admin/stores` - Get all stores with filtering

## Database Schema

### Users Table
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR(60), min 20 chars)
- `email` (VARCHAR(255), UNIQUE)
- `password` (VARCHAR(255), hashed)
- `address` (VARCHAR(400))
- `role` (ENUM: system_admin, normal_user, store_owner)
- `created_at`, `updated_at` (TIMESTAMP)

### Stores Table
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR(100))
- `email` (VARCHAR(255), UNIQUE)
- `address` (VARCHAR(400))
- `owner_id` (FOREIGN KEY to users.id)
- `created_at`, `updated_at` (TIMESTAMP)

### Ratings Table
- `id` (SERIAL PRIMARY KEY)
- `user_id` (FOREIGN KEY to users.id)
- `store_id` (FOREIGN KEY to stores.id)
- `rating` (INTEGER, 1-5)
- `created_at`, `updated_at` (TIMESTAMP)
- UNIQUE constraint on (user_id, store_id)

## Form Validation Rules

### Name
- Minimum: 20 characters
- Maximum: 60 characters

### Address
- Maximum: 400 characters

### Password
- Length: 8-16 characters
- Must contain: At least one uppercase letter and one special character

### Email
- Standard email validation format

## Usage Examples

### Creating a Store Owner
1. Login as admin
2. Go to Admin Panel
3. Create new user with role "store_owner"
4. Create store and assign to the store owner

### Rating a Store
1. Login as normal user
2. Browse stores
3. Click on a store
4. Submit rating (1-5 stars)

### Managing Store Ratings
1. Login as store owner
2. Go to "My Stores" dashboard
3. View ratings and feedback

## Development

### Project Structure
```
store-rating-app/
├── backend/                 # Express.js backend
│   ├── config/             # Database configuration
│   ├── middleware/         # Auth and validation middleware
│   ├── routes/             # API routes
│   ├── scripts/            # Database setup scripts
│   └── server.js           # Main server file
├── frontend/               # React.js frontend
│   ├── public/             # Static files
│   ├── src/                # Source code
│   │   ├── components/     # React components
│   │   ├── context/        # React context
│   │   └── ...
│   └── package.json
└── package.json            # Root package.json
```

### Available Scripts
- `npm run dev` - Start both backend and frontend in development mode
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run build` - Build frontend for production
- `npm run setup-db` - Setup database tables and initial data

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- CORS configuration
- Rate limiting
- Helmet security headers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository. 
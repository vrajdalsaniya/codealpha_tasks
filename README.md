# CodeAlpha Tasks

## Task 1 - ShopWave Full-Stack E-commerce Platform

## Overview
ShopWave is a robust, full-stack e-commerce application built using Node.js, Express.js, and MongoDB for the backend, paired with an interactive frontend powered by Vanilla JavaScript, HTML, and CSS. It features a fully functional RESTful API and a seamless shopping experience.

## Features
- **User Authentication:** Secure user registration and login functionality using JSON Web Tokens (JWT) and `bcryptjs` for password hashing.
- **Product Catalog:** Browse a rich variety of products organized by categories such as Electronics, Fashion, Home & Living, Sports, Beauty, and Books.
- **Shopping Cart:** Dynamically add, remove, and update quantities of items in the shopping cart.
- **Order Management:** Place new orders and view order history securely.
- **Responsive Design:** A modern, aesthetic user interface that works seamlessly on desktop and mobile devices.
- **Database Seeding:** Included script to pre-populate the database with sample products for immediate testing.

## Tech Stack
### Backend
- **Node.js & Express.js:** Server framework and API routing.
- **MongoDB & Mongoose:** NoSQL Database and Object Data Modeling (ODM).
- **JWT (jsonwebtoken):** Secure token-based authentication mechanism.
- **bcryptjs:** Password encryption and verification.

### Frontend
- **HTML5 & CSS3:** Structural layout and responsive styling.
- **Vanilla JavaScript:** DOM manipulation, API integration, cart management, and dynamic page updates.

## Project Structure
```text
Ecommerce/
├── config/         # Database connection configuration
├── controllers/    # API route handler functions
├── middleware/     # Custom Express middleware (auth, error handling)
├── models/         # Mongoose schema definitions (User, Product, Order, etc.)
├── public/         # Static frontend assets
│   ├── css/        # Stylesheets
│   └── js/         # Frontend JavaScript modules (auth, cart, products, etc.)
├── routes/         # Express API route definitions
├── views/          # HTML views (Single Page Application entry point)
├── .env            # Environment variables configuration
├── seed.js         # Database seeding script for initial data
└── server.js       # Main Express application entry point
```

## Getting Started

### Prerequisites
- Node.js installed on your machine.
- MongoDB installed and running locally, or a MongoDB Atlas connection URI.

### Installation
1. Clone the repository to your local machine.
2. Navigate into the project directory:
   ```bash
   cd p:\CodeAlpha\Ecommerce
   ```
3. Install the required backend dependencies:
   ```bash
   npm install
   ```

### Configuration
1. Ensure there is a `.env` file in the root directory.
2. Add the following environment variables (modify as needed):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
   JWT_SECRET=your_super_secret_jwt_key
   NODE_ENV=development
   ```

### Database Seeding
To populate the database with sample products, run the seeding script:
```bash
node seed.js
```
*Note: Running this command will clear existing products and insert the default sample products.*

### Running the Application
Start the server:
```bash
node server.js
```
The server will start on `http://localhost:5000` (or the port specified in your `.env` file). The frontend application can be accessed by visiting this URL in your web browser.

## API Endpoints Overview
- **Authentication:** `/api/auth` - Register, login, and verify users.
- **Products:** `/api/products` - Fetch all products, filter by category, or view single product details.
- **Cart:** `/api/cart` - View cart, add items, and update quantities.
- **Orders:** `/api/orders` - Place new orders and retrieve user-specific order history.

## License
This project is licensed under the ISC License.
=======
# codealpha_tasks
>>>>>>> b63efdc04db67c19ce0c47a3d82b5712ec258780

SK Auto Care
SK Auto Care is a full-stack e-commerce platform for buying and browsing automotive parts online. It provides a seamless experience for users to search, filter, and purchase auto parts, while also supporting order tracking and user account management.

Features
Browse Auto Parts: View a catalog of auto parts by category and brand.
Search & Filter: Search by part name, brand, or apply advanced filters like price, category, and specifications.
Add to Cart & Checkout: Select parts, manage cart, and proceed to secure checkout.
Order Management: Track order status and view purchase history.
Responsive Design: Works on both desktop and mobile devices.
User Authentication: Secure login and registration system for customers.

Technologies Used
Frontend: React (with Tailwind CSS), React Router
Backend: Node.js, Express
Database: MongoDB
API Communication: Axios
Authentication: JWT-based login system
Deployment: Vercel (Frontend), Render (Backend)

Installation
Clone the repository:
git clone https://github.com/yourusername/skautocare.git
cd skautocare

Install frontend dependencies:
cd frontend
npm install

Install backend dependencies:
cd ../backend
npm install


Set up environment variables:
Create .env files in both frontend and backend with necessary variables like API URLs, database URI, and JWT secret.

Run the application locally:
Backend:
npm run dev

Frontend:
npm start

Usage
Navigate to http://localhost:3000 to browse auto parts.

Add desired parts to the cart and complete the purchase via checkout.

Registered users can track orders and view order history.

Contributing
Contributions are welcome!

Fork the repository
Create a new branch (git checkout -b feature-name)
Commit your changes (git commit -m 'Add some feature')
Push to the branch (git push origin feature-name)
Open a Pull Request

License

This project is licensed under the MIT License.

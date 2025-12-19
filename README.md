# 🧑‍💻 MyPortfolio - Production-Grade Developer Portfolio

A production-ready, full-stack web application built with Node.js and Express.js. Features a developer portfolio showcase, interactive resume builder with PDF export, and contact form with email notifications.

## 🚀 Features

### Core Features
- **Developer Profile Page** - Showcase skills, projects, and career timeline
- **Interactive Resume Builder** - Generate professional PDF resumes
- **Contact Form** - Email notifications for contact submissions
- **Responsive Design** - Modern UI with animations and dark theme
- **Security First** - Comprehensive security middleware and input validation
- **Error Handling** - Global error handling with user-friendly error pages
- **Logging** - Structured logging with Winston
- **Database** - SQLite database for contact submissions and analytics

### Security Features
- Helmet.js for HTTP security headers
- Rate limiting (general and PDF-specific)
- Input sanitization and validation
- CSRF protection ready
- XSS prevention
- SQL injection prevention
- HTTP Parameter Pollution prevention

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js (ES6 Modules) |
| **Framework** | Express.js 5.x |
| **Templating** | EJS |
| **Database** | SQLite (better-sqlite3) |
| **PDF Generation** | Puppeteer |
| **Email** | Nodemailer (SMTP) |
| **Security** | Helmet, express-rate-limit, express-validator |
| **Logging** | Winston, Morgan |
| **Styling** | Bootstrap 4, Custom CSS, AOS |

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- SMTP email account (Gmail, SendGrid, etc.) for contact form

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Portfolio_Express_Project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure:
   - `PORT` - Server port (default: 3000)
   - `NODE_ENV` - Environment (development/production)
   - `DATABASE_PATH` - SQLite database path
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` - Email configuration
   - `SESSION_SECRET` - Secret key for sessions (change in production!)

4. **Initialize database**
   ```bash
   npm run migrate
   ```
   (Database will be created automatically on first run)

5. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Home: http://localhost:3000
   - About: http://localhost:3000/about
   - Resume Builder: http://localhost:3000/resume-form
   - Health Check: http://localhost:3000/health

## 📁 Project Structure

```
Portfolio_Express_Project/
├── src/
│   ├── config/          # Configuration files
│   │   ├── index.js     # Main config
│   │   ├── database.js  # Database setup
│   │   ├── email.js     # Email configuration
│   │   └── logger.js    # Winston logger
│   ├── controllers/     # Route controllers
│   │   ├── homeController.js
│   │   ├── contactController.js
│   │   └── resumeController.js
│   ├── middleware/      # Custom middleware
│   │   ├── security.js
│   │   ├── errorHandler.js
│   │   ├── asyncHandler.js
│   │   └── requestLogger.js
│   ├── models/          # Database models
│   │   ├── Contact.js
│   │   └── Resume.js
│   ├── routes/          # Route definitions
│   │   ├── index.js
│   │   ├── contact.js
│   │   └── resume.js
│   ├── services/        # Business logic
│   │   ├── contactService.js
│   │   ├── emailService.js
│   │   ├── pdfService.js
│   │   └── resumeService.js
│   ├── utils/           # Utility functions
│   │   ├── errors.js
│   │   └── sanitize.js
│   └── validators/      # Input validation
│       ├── contactValidator.js
│       └── resumeValidator.js
├── views/                # EJS templates
│   ├── errors/          # Error pages
│   └── partials/        # Reusable components
├── public/              # Static assets
├── database/            # Database files and migrations
├── tests/               # Test files
├── index.js             # Application entry point
└── package.json
```

## 🔐 Security

The application implements multiple security layers:

1. **Helmet.js** - Sets secure HTTP headers
2. **Rate Limiting** - Prevents abuse (100 req/15min general, 10 req/15min PDF)
3. **Input Validation** - Server-side validation with express-validator
4. **Input Sanitization** - HTML sanitization and XSS prevention
5. **SQL Injection Prevention** - Parameterized queries
6. **CSP Headers** - Content Security Policy
7. **Error Handling** - No sensitive data leakage

## 📧 Email Configuration

### Gmail Setup
1. Enable 2-Factor Authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use the app password in `SMTP_PASS`

### Environment Variables
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@portfolio.com
EMAIL_TO=admin@portfolio.com
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration
```

## 📝 API Endpoints

### Public Routes
- `GET /` - Home page
- `GET /about` - About page
- `GET /resume-form` - Resume builder form
- `GET /health` - Health check endpoint

### API Routes
- `POST /contact` - Submit contact form
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "message": "Hello!"
  }
  ```

- `POST /submit-resume` - Generate resume PDF
  ```json
  {
    "fullName": "John Doe",
    "title": "Software Engineer",
    "email": "john@example.com",
    "summary": "Experienced developer...",
    ...
  }
  ```

## 🚀 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Change `SESSION_SECRET` to a strong random string
- [ ] Configure proper SMTP credentials
- [ ] Set up reverse proxy (nginx/Apache)
- [ ] Enable HTTPS
- [ ] Set up log rotation
- [ ] Configure database backups
- [ ] Set up monitoring/alerting

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3000
SESSION_SECRET=<strong-random-secret>
DATABASE_PATH=/var/lib/portfolio/database.sqlite
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
```

## 🐛 Troubleshooting

### Database Issues
- Ensure database directory exists and is writable
- Check file permissions on database file

### Email Not Sending
- Verify SMTP credentials
- Check firewall/network settings
- Review application logs

### PDF Generation Fails
- Ensure Puppeteer dependencies are installed
- Check available system memory
- Review Puppeteer launch options

## 📄 License

MIT License - see LICENSE file for details

## 👤 Author

**Mohammed Aslam P**
- GitHub: [@aslm404](https://github.com/aslm404)
- LinkedIn: [aslm404](https://www.linkedin.com/in/aslm404)

## 🙏 Acknowledgments

- Express.js community
- Bootstrap team
- AOS (Animate On Scroll) library
- All open-source contributors

---

**Note**: This is a production-grade application with comprehensive security, error handling, and best practices. Always review and customize security settings for your specific use case.

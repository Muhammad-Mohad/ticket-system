# Environment Variables Quick Reference

## Backend (.env in skydesk-backend/)

| Variable | Description | Example |
|----------|-------------|---------|
| `DB_URL` | PostgreSQL database connection URL | `jdbc:postgresql://host:5432/dbname` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `your_secure_password` |
| `MAIL_USERNAME` | Gmail address for sending emails | `your-email@gmail.com` |
| `MAIL_PASSWORD` | Gmail App Password (16 characters) | `abcd efgh ijkl mnop` |

## Frontend (.env in skydesk-frontend/)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:8080/api` |

## Setup Commands

### Backend
```bash
cd skydesk-backend
cp .env.example .env
# Edit .env with your credentials
./mvnw spring-boot:run
```

### Frontend
```bash
cd skydesk-frontend
cp .env.example .env
# Edit .env if needed (usually default is fine for local dev)
npm install
npm run dev
```

## Important Notes

- ⚠️ Never commit `.env` files to git
- ✅ Always use `.env.example` as a template
- 🔄 Restart servers after changing `.env`
- 🔒 Use App Passwords for Gmail, not regular passwords
- 📝 Keep production credentials separate from development

## Quick Links

- [Full Setup Guide](ENV_SETUP.md)
- [Migration Summary](ENV_MIGRATION_SUMMARY.md)
- [Main README](README.md)

# Password Generator

A secure password generator using the Web Crypto API for cryptographically random passwords.

**Live:** https://password-generator-henna-xi.vercel.app

## Features

- Cryptographically secure random generation using Web Crypto API
- Adjustable password length (4-64 characters)
- Character type toggles (lowercase, uppercase, numbers, symbols)
- Password strength indicator with entropy calculation
- Option to exclude visually similar characters (l, I, 1, O, 0)
- Password history list with individual copy/delete
- One-click copy to clipboard
- Educational info about password entropy and security

## Tech Stack

- Next.js 16
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React icons

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Security

All password generation happens locally in your browser. No passwords are transmitted to any server or stored anywhere except temporarily in your browser's memory.

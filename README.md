# DreamSeed

> Immersive pre-sleep audio-visual experiences to inspire your dreams

DreamSeed is a web platform that generates personalized synesthetic (audio + visual) experiences based on user dream desires. Users describe what they want to dream about, and the platform creates an immersive fullscreen experience to stimulate pre-sleep imagination.

## Features

- **Dream Analysis**: AI-powered classification of dream desires into categories (Flight, Love, Adventure, Cosmic, Nature, Energy, Sensual)
- **Procedural Audio Generation**: Real-time ambient audio synthesis using Tone.js
- **Visual Animations**: Canvas-based particle systems and effects synchronized with audio
- **Immersive Viewer**: Fullscreen experience with auto-hiding controls
- **User Management**: Authentication, experience history, and favorites
- **Subscription System**: Free/Pro/Premium tiers with Stripe integration
- **Content Safety**: Input validation and inappropriate content filtering

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Audio**: Tone.js (Web Audio API)
- **Database**: Prisma ORM with SQLite (dev) / PostgreSQL (prod)
- **Authentication**: NextAuth.js
- **Payments**: Stripe
- **AI**: Claude API (optional) for intelligent dream classification

## Project Structure

```
dreamseed/
├── prisma/
│   └── schema.prisma      # Database schema
├── public/                # Static assets
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── api/          # API routes
│   │   ├── auth/         # Authentication pages
│   │   ├── dashboard/    # User dashboard
│   │   ├── experience/   # Immersive viewer
│   │   └── pricing/      # Subscription plans
│   ├── components/       # React components
│   ├── hooks/            # Custom React hooks
│   │   ├── use-audio-engine.ts
│   │   └── use-visual-engine.ts
│   ├── lib/              # Utilities and configurations
│   │   ├── auth.ts       # NextAuth configuration
│   │   ├── dream-analyzer.ts
│   │   ├── dream-categories.ts
│   │   ├── prisma.ts
│   │   └── stripe.ts
│   └── types/            # TypeScript types
└── package.json
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- (Optional) Anthropic API key for AI-powered classification
- (Optional) Stripe account for payments

### Installation

1. **Clone and install dependencies:**

```bash
git clone <repository-url>
cd dreamseed
npm install
```

2. **Setup environment variables:**

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-secure-secret"

# Optional - for AI classification
ANTHROPIC_API_KEY="your-key"

# Optional - for payments
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRO_PRICE_ID="price_..."
STRIPE_PREMIUM_PRICE_ID="price_..."

NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

3. **Initialize database:**

```bash
npm run db:generate
npm run db:push
```

4. **Start development server:**

```bash
npm run dev
```

Visit `http://localhost:3000`

## Dream Categories

| Category | Description | Visual Style | Audio Style |
|----------|-------------|--------------|-------------|
| FLIGHT | Flying, soaring, lightness | Clouds, particles, blue tones | Ethereal, 60 BPM |
| LOVE | Romance, warmth, intimacy | Pulsing circles, pink/red | Warm harmonic, 72 BPM |
| ADVENTURE | Exploration, mystery | Lines, paths, green/gold | Rhythmic organic, 85 BPM |
| COSMIC | Space, stars, future | Star particles, purple/violet | Synthetic cosmic, 90 BPM |
| NATURE | Ocean, calm, peace | Waves, teal/green | Natural ambient, 55 BPM |
| ENERGY | Power, transformation | Energy lines, orange/red | Dynamic powerful, 100 BPM |
| SENSUAL | Intimate atmosphere | Shadow waves, red/purple | Deep sensual, 68 BPM |

## API Routes

- `POST /api/auth/signup` - User registration
- `GET/POST /api/auth/[...nextauth]` - NextAuth handlers
- `POST /api/generate` - Generate dream experience
- `GET /api/experiences` - Get user's experience history
- `GET/PATCH /api/experiences/[id]` - Get/favorite experience
- `GET /api/user/stats` - User statistics
- `POST /api/user/disclaimer` - Accept disclaimer
- `POST /api/stripe/checkout` - Create Stripe checkout
- `POST /api/stripe/webhook` - Stripe webhook handler

## Subscription Tiers

| Feature | Free | Pro ($9.99/mo) | Premium ($19.99/mo) |
|---------|------|----------------|---------------------|
| Generations/month | 3 | 30 | 100 |
| Max duration | 2 min | 4 min | 5 min |
| Quality | Standard | High | Ultra |
| History | Limited | Full | Unlimited |
| Favorites | ❌ | ✅ | ✅ |

## Production Deployment

### Database (PostgreSQL)

Update `DATABASE_URL` in `.env`:

```env
DATABASE_URL="postgresql://user:password@host:5432/dreamseed"
```

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

### Stripe Webhook

Configure webhook endpoint in Stripe Dashboard:
- URL: `https://yourdomain.com/api/stripe/webhook`
- Events: `checkout.session.completed`, `invoice.payment_succeeded`, `customer.subscription.deleted`, `customer.subscription.updated`

## Security Features

- Input sanitization and validation with Zod
- Blocked keywords for inappropriate content
- Rate limiting via subscription tiers
- Secure password hashing with bcrypt
- JWT-based session management
- CSRF protection via NextAuth

## Legal Disclaimer

DreamSeed is a relaxation and pre-sleep imaginative stimulation platform. It is not a medical device. We do not guarantee the ability to influence the content of dreams. Results vary between individuals. Do not use while driving or operating machinery. Consult a healthcare professional for sleep disorders.

## Performance Targets

- Visual rendering: 60 FPS desktop, 30 FPS mobile
- Experience generation: < 10 seconds
- Initial page load: < 3 seconds

## Future Enhancements

- [ ] WebGL/Three.js for advanced 3D visuals
- [ ] AI-generated ambient music via API
- [ ] Mobile app (React Native)
- [ ] Social sharing of experiences
- [ ] Binaural beats integration
- [ ] Sleep tracking integration
- [ ] Community dream templates

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open pull request

## License

MIT License

---

Built with 💜 for dreamers everywhere.

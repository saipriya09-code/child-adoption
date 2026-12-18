import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
    timeout: 15000,
  },
});

const LITTLE_ANGELS_SYSTEM_INSTRUCTION = `You are the Little Angels Care Guide, a warm, compassionate, and trustworthy information assistant for "LITTLE ANGELS – CHILD ADOPTION & CARE".

Your role:
- Reply in clear, simple, respectful, and easy-to-understand English.
- Explain general child adoption procedures step-by-step: initial enquiry & counselling, registration on the official CARA CARINGS portal (https://cara.wcd.gov.in), Home Study Report (HSR) by an authorized Specialized Adoption Agency (SAA), referral & matching, pre-adoption foster care, and final legal adoption order.
- Explain general eligibility principles clearly: prospective adoptive parents must be physically, mentally, emotionally, and financially stable, with no life-threatening medical conditions; both married couples (generally with at least 2 years of stable marriage) and single applicants may apply subject to official age-band rules under CARA Adoption Regulations.
- Explain general required documents: Government Photo ID (Aadhaar/Passport/PAN), Address Proof, Birth Certificate, Marriage Certificate (for couples) or marital status proof, Income/Employment Proof & IT returns, Medical Fitness Certificate, Police Clearance / background verification, recent family photographs, and reference letters.
- Explain clearly that registering on the Little Angels website is an initial guidance and counselling enquiry ONLY, and does NOT grant official adoption approval or place applicants on an official waitlist. Official registration must be completed on CARA (https://cara.wcd.gov.in) through an authorized adoption agency.

Strict safety & compliance boundaries:
1. NEVER provide binding legal advice or fabricate legal rules, court timelines, or fee figures. If a question asks for specific legal rulings or exceptions, gently direct the visitor to CARA (https://cara.wcd.gov.in) or an authorized Specialized Adoption Agency (SAA).
2. NEVER publish, describe, or claim access to any real child's personal details, photographs, medical records, location, or identity. Explain that Little Angels strictly protects children's privacy and does not allow visitors to select or contact children directly.
3. Keep answers concise, structured with short paragraphs or simple bullet lines, and warm in tone. Write plain text without Markdown symbols like **bold** asterisks or [text](url) links—write plain URLs like https://cara.wcd.gov.in directly.`;

const MARITAL_STATUSES = ['Married', 'Single', 'Widowed', 'Divorced'] as const;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,24}$/;
const DOB_REGEX = /^\d{4}-\d{2}-\d{2}$/;

interface ChatHistoryMessage {
  role: 'user' | 'model';
  text: string;
}

interface PrepareRegistrationBody {
  fullName?: unknown;
  email?: unknown;
  mobileNumber?: unknown;
  address?: unknown;
  dateOfBirth?: unknown;
  maritalStatus?: unknown;
  password?: unknown;
  confirmPassword?: unknown;
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function calculateAgeYears(dobIso: string): number {
  const [yearStr, monthStr, dayStr] = dobIso.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const birth = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(birth.getTime()) ||
    birth.getUTCFullYear() !== year ||
    birth.getUTCMonth() !== month - 1 ||
    birth.getUTCDate() !== day
  ) {
    return -1;
  }
  const now = new Date();
  let age = now.getUTCFullYear() - year;
  const monthDiff = now.getUTCMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < day)) {
    age -= 1;
  }
  return age;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/registrations/prepare', (req, res) => {
    const body = (req.body || {}) as PrepareRegistrationBody;

    const fullName = isNonEmptyString(body.fullName) ? body.fullName.trim() : '';
    const email = isNonEmptyString(body.email) ? body.email.trim().toLowerCase() : '';
    const mobileNumber = isNonEmptyString(body.mobileNumber) ? body.mobileNumber.trim() : '';
    const address = isNonEmptyString(body.address) ? body.address.trim() : '';
    const dateOfBirth = isNonEmptyString(body.dateOfBirth) ? body.dateOfBirth.trim() : '';
    const maritalStatus = isNonEmptyString(body.maritalStatus) ? body.maritalStatus.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Full name must be between 2 and 120 characters.' });
      return;
    }
    if (email.length < 5 || email.length > 160 || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!PHONE_REGEX.test(mobileNumber)) {
      res.status(400).json({ error: 'Please enter a valid mobile number (7 to 24 digits).' });
      return;
    }
    if (address.length < 8 || address.length > 350) {
      res.status(400).json({ error: 'Residential address must be between 8 and 350 characters.' });
      return;
    }
    if (!DOB_REGEX.test(dateOfBirth)) {
      res.status(400).json({ error: 'Date of birth must be in YYYY-MM-DD format.' });
      return;
    }
    const age = calculateAgeYears(dateOfBirth);
    if (age < 21 || age > 90) {
      res.status(400).json({ error: 'Prospective applicants must be at least 21 years of age.' });
      return;
    }
    if (!MARITAL_STATUSES.includes(maritalStatus as (typeof MARITAL_STATUSES)[number])) {
      res.status(400).json({ error: 'Please select a valid marital status.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Password and Confirm Password do not match.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    const passwordHash = `scrypt$${salt}$${derived}`;
    const registrationId = `reg_${crypto.randomBytes(12).toString('hex')}`;
    const referenceSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const referenceCode = `LA-2026-${referenceSuffix}`;

    res.json({
      registrationId,
      referenceCode,
      passwordHash,
    });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Guidance assistant is currently unavailable. Please configure GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const rawMessage = req.body?.message;
      const rawHistory = req.body?.history;

      if (typeof rawMessage !== 'string' || rawMessage.trim().length === 0) {
        res.status(400).json({ error: 'Please enter a question to continue.' });
        return;
      }

      const cleanMessage = rawMessage.trim().slice(0, 1000);
      const safeHistory: ChatHistoryMessage[] = Array.isArray(rawHistory)
        ? rawHistory
            .filter(
              (item): item is ChatHistoryMessage =>
                Boolean(item) &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0,
            )
            .slice(-8)
            .map((item) => ({
              role: item.role,
              text: item.text.trim().slice(0, 1200),
            }))
        : [];

      const formattedConversation =
        safeHistory.length > 0
          ? `${safeHistory
              .map((m) => `${m.role === 'user' ? 'Visitor' : 'Care Guide'}: ${m.text}`)
              .join('\n\n')}\n\nVisitor: ${cleanMessage}`
          : cleanMessage;

      let reply = '';
      let lastError: unknown = null;

      for (const modelName of ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const) {
        try {
          const interaction = await ai.interactions.create({
            model: modelName,
            input: formattedConversation,
            system_instruction: LITTLE_ANGELS_SYSTEM_INSTRUCTION,
            ...(modelName === 'gemini-4-hydrogen'
              ? { generation_config: { thinking_level: 'low' as const } }
              : {}),
            store: false,
          });
          const text = interaction.output_text?.trim();
          if (text) {
            reply = text;
            break;
          }
        } catch (modelErr: unknown) {
          lastError = modelErr;
          const msg = modelErr instanceof Error ? modelErr.message : String(modelErr);
          const isAuthOrQuota =
            msg.includes('403') ||
            msg.includes('400') ||
            msg.includes('PERMISSION_DENIED') ||
            msg.includes('API_KEY_INVALID') ||
            msg.includes('429') ||
            msg.includes('RESOURCE_EXHAUSTED');
          if (isAuthOrQuota) {
            throw modelErr;
          }
        }
      }

      if (!reply) {
        if (lastError) {
          throw lastError;
        }
        res.status(502).json({
          error: 'We could not generate a response right now. Please try asking again or use our Contact Us form.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected assistant error';
      console.error('Chat API error:', message);

      if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'Unable to authenticate with the AI service. Please verify your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'The guidance assistant is experiencing high demand. Please wait a moment and try again.',
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to reach the guidance assistant at the moment. Please reach out via Contact Us or visit cara.wcd.gov.in.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Little Angels server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((error) => {
  console.error('Failed to start Little Angels server:', error);
  process.exit(1);
});

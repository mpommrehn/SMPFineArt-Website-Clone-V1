import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import { rateLimit } from './rate-limit';

// Pre-computed dummy hash for constant-time comparison when user doesn't exist.
// This prevents timing-based user enumeration attacks.
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing-safety', 12);

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Rate limit login attempts per email (10 attempts per 15 minutes)
        const emailKey = `login:${credentials.email.toLowerCase()}`;
        const { limited } = rateLimit(emailKey, 10, 15 * 60 * 1000);
        if (limited) {
          throw new Error('Too many login attempts. Please try again in 15 minutes.');
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          // Perform a dummy bcrypt comparison to prevent timing-based user enumeration.
          // Without this, attackers can distinguish valid from invalid emails by
          // measuring response time (bcrypt is deliberately slow).
          await bcrypt.compare(credentials.password, DUMMY_HASH);
          return null;
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
};
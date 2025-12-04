
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { prisma } from '../index';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'your_client_id';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || 'your_client_secret';

passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0].value;
            const name = profile.displayName;
            const googleId = profile.id;

            if (!email) {
                return done(new Error('No email found in Google profile'));
            }

            // Find or create user
            let user = await prisma.user.findUnique({
                where: { email }
            });

            if (!user) {
                // Create new user
                user = await prisma.user.create({
                    data: {
                        email,
                        name,
                        passwordHash: '', // No password for Google users
                        // You might want to store googleId if you add a field for it
                    }
                });
            }

            return done(null, user);
        } catch (error) {
            return done(error as any, undefined);
        }
    }
));

// Serialize user for session (if using sessions, but we use JWT so this might be minimal)
passport.serializeUser((user: any, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
    try {
        const user = await prisma.user.findUnique({ where: { id } });
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

export default passport;

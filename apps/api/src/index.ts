import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

import passport from './config/passport';
app.use(passport.initialize());

import authRoutes from './routes/auth.routes';
import householdRoutes from './routes/household.routes';
import orderRoutes from './routes/order.routes';
import billRoutes from './routes/bill.routes';
import expenseRoutes from './routes/expense.routes';
import subscriptionRoutes from './routes/subscription.routes';
import passwordRoutes from './routes/password.routes';
import galleryRoutes from './routes/gallery.routes';
import eventRoutes from './routes/event.routes';
import alertRoutes from './routes/alert.routes';

app.use('/api/auth', authRoutes);
app.use('/api/households', householdRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/passwords', passwordRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/alerts', alertRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Household HQ API is running' });
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

export { app, prisma };

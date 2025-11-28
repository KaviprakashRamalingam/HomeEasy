import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 1. Create Household
    const household = await prisma.household.create({
        data: {
            name: 'The Smith Family',
            address: '123 Maple Street, Springfield',
        },
    });
    console.log('Created household:', household.name);

    // 2. Create Users
    const passwordHash = await bcrypt.hash('password123', 10);

    const admin = await prisma.user.create({
        data: {
            email: 'admin@example.com',
            name: 'John Smith',
            passwordHash,
            householdId: household.id,
        },
    });

    const member = await prisma.user.create({
        data: {
            email: 'jane@example.com',
            name: 'Jane Smith',
            passwordHash,
            householdId: household.id,
        },
    });
    console.log('Created users:', admin.name, member.name);

    // 3. Create Orders
    await prisma.order.createMany({
        data: [
            {
                householdId: household.id,
                service: 'Instacart',
                url: 'https://instacart.com/orders/123',
                total: 154.20,
                status: 'completed',
                createdBy: admin.id,
            },
            {
                householdId: household.id,
                service: 'Amazon',
                url: 'https://amazon.com/orders/456',
                total: 45.99,
                status: 'pending',
                createdBy: member.id,
            },
        ],
    });
    console.log('Created orders');

    // 4. Create Bills
    await prisma.bill.createMany({
        data: [
            {
                householdId: household.id,
                title: 'Electric Bill',
                type: 'utility',
                amount: 120.50,
                dueDate: new Date('2023-12-15'),
                status: 'unpaid',
                uploadedBy: admin.id,
            },
            {
                householdId: household.id,
                title: 'Internet',
                type: 'internet',
                amount: 80.00,
                dueDate: new Date('2023-12-01'),
                status: 'paid',
                uploadedBy: admin.id,
            },
        ],
    });
    console.log('Created bills');

    // 5. Create Expenses
    const expense = await prisma.expense.create({
        data: {
            householdId: household.id,
            description: 'Grocery Run',
            amount: 200.00,
            payerId: admin.id,
        },
    });

    await prisma.expenseShare.createMany({
        data: [
            { expenseId: expense.id, memberId: admin.id, amount: 100.00 },
            { expenseId: expense.id, memberId: member.id, amount: 100.00 },
        ],
    });
    console.log('Created expenses');

    // 6. Create Subscriptions
    await prisma.subscription.createMany({
        data: [
            {
                householdId: household.id,
                serviceName: 'Netflix',
                category: 'Entertainment',
                cost: 15.99,
                billingPeriod: 'monthly',
                nextBillingDate: new Date('2023-12-20'),
                active: true,
                source: 'manual',
            },
            {
                householdId: household.id,
                serviceName: 'Spotify Family',
                category: 'Entertainment',
                cost: 16.99,
                billingPeriod: 'monthly',
                nextBillingDate: new Date('2023-12-25'),
                active: true,
                source: 'emailScan',
            },
        ],
    });
    console.log('Created subscriptions');

    // 7. Create Passwords
    await prisma.passwordEntry.create({
        data: {
            householdId: household.id,
            serviceName: 'Netflix',
            username: 'smithfamily@gmail.com',
            encryptedPassword: 'encrypted_password123', // Stubbed encryption
            notes: 'Main profile is Dad',
        },
    });
    console.log('Created passwords');

    // 8. Create Events
    await prisma.event.create({
        data: {
            householdId: household.id,
            title: 'Family Dinner',
            description: 'Dinner at Grandma\'s house',
            startDate: new Date('2023-12-24T18:00:00'),
            endDate: new Date('2023-12-24T21:00:00'),
            location: '123 Grandma Lane',
            createdBy: admin.id,
        },
    });
    console.log('Created events');

    // 9. Create Alerts
    await prisma.alert.create({
        data: {
            householdId: household.id,
            title: 'Rent Due Soon',
            message: 'Please transfer your share by Friday.',
            category: 'urgent',
            createdBy: admin.id,
        },
    });
    console.log('Created alerts');

    console.log('Seeding completed.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

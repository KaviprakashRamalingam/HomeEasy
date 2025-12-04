import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 0. Cleanup
    await prisma.householdMember.deleteMany();
    await prisma.expenseShare.deleteMany();
    await prisma.expense.deleteMany();
    await prisma.bill.deleteMany();
    await prisma.order.deleteMany();
    await prisma.subscription.deleteMany();
    await prisma.passwordEntry.deleteMany();
    await prisma.photo.deleteMany();
    await prisma.album.deleteMany();
    await prisma.event.deleteMany();
    await prisma.alert.deleteMany();
    await prisma.user.deleteMany();
    await prisma.household.deleteMany();

    console.log('Database cleaned');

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
        },
    });

    const member = await prisma.user.create({
        data: {
            email: 'jane@example.com',
            name: 'Jane Smith',
            passwordHash,
        },
    });

    // 2.1 Link Users to Household
    await prisma.householdMember.create({
        data: {
            userId: admin.id,
            householdId: household.id,
            role: 'ADMIN',
        },
    });

    await prisma.householdMember.create({
        data: {
            userId: member.id,
            householdId: household.id,
            role: 'MEMBER',
        },
    });
    console.log('Created users:', admin.name, member.name);

    // 3. Create Orders
    await Promise.all([
        prisma.order.create({
            data: {
                householdId: household.id,
                service: 'Instacart',
                url: 'https://instacart.com/orders/123',
                total: 154.20,
                status: 'completed',
                createdBy: admin.id,
            },
        }),
        prisma.order.create({
            data: {
                householdId: household.id,
                service: 'Amazon',
                url: 'https://amazon.com/orders/456',
                total: 45.99,
                status: 'pending',
                createdBy: member.id,
            },
        }),
    ]);
    console.log('Created orders');

    // 4. Create Bills
    await Promise.all([
        prisma.bill.create({
            data: {
                householdId: household.id,
                title: 'Electric Bill',
                type: 'utility',
                amount: 120.50,
                dueDate: new Date('2023-12-15'),
                status: 'unpaid',
                uploadedBy: admin.id,
            },
        }),
        prisma.bill.create({
            data: {
                householdId: household.id,
                title: 'Internet',
                type: 'internet',
                amount: 80.00,
                dueDate: new Date('2023-12-01'),
                status: 'paid',
                uploadedBy: admin.id,
            },
        }),
    ]);
    console.log('Created bills');

    // 5. Create Expenses
    // 5. Create Expenses
    await prisma.expense.create({
        data: {
            householdId: household.id,
            description: 'Grocery Run',
            amount: 200.00,
            currency: 'USD',
            category: 'Food',
            splitType: 'EQUAL',
            shares: {
                create: [
                    {
                        userId: admin.id,
                        paidAmount: 200.00,
                        owedAmount: 100.00,
                        isPaid: true
                    },
                    {
                        userId: member.id,
                        paidAmount: 0,
                        owedAmount: 100.00,
                        isPaid: false
                    }
                ]
            }
        },
    });
    console.log('Created expenses');

    // 6. Create Subscriptions
    await Promise.all([
        prisma.subscription.create({
            data: {
                householdId: household.id,
                serviceName: 'Netflix',
                category: 'Entertainment',
                cost: 15.99,
                billingPeriod: 'monthly',
                nextBillingDate: new Date('2023-12-20'),
                active: true,
                source: 'manual',
            },
        }),
        prisma.subscription.create({
            data: {
                householdId: household.id,
                serviceName: 'Spotify Family',
                category: 'Entertainment',
                cost: 16.99,
                billingPeriod: 'monthly',
                nextBillingDate: new Date('2023-12-25'),
                active: true,
                source: 'emailScan',
            },
        }),
    ]);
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

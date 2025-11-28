import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ShoppingCart, Receipt, Bell, Calendar } from 'lucide-react';

export default function Dashboard() {
    const [stats, setStats] = useState({
        orders: 0,
        bills: 0,
        alerts: 0,
        events: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // In a real app, we might have a dedicated dashboard endpoint.
                // Here we'll fetch lists and count them.
                const [ordersRes, billsRes, alertsRes, eventsRes] = await Promise.all([
                    axios.get('http://localhost:3001/api/orders'),
                    axios.get('http://localhost:3001/api/bills'),
                    axios.get('http://localhost:3001/api/alerts'),
                    axios.get('http://localhost:3001/api/events'),
                ]);

                setStats({
                    orders: ordersRes.data.length,
                    bills: billsRes.data.filter((b: any) => b.status === 'unpaid').length,
                    alerts: alertsRes.data.length,
                    events: eventsRes.data.length,
                });
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const cards = [
        { title: 'Total Orders', value: stats.orders, icon: ShoppingCart, color: 'bg-blue-500' },
        { title: 'Unpaid Bills', value: stats.bills, icon: Receipt, color: 'bg-red-500' },
        { title: 'Active Alerts', value: stats.alerts, icon: Bell, color: 'bg-yellow-500' },
        { title: 'Upcoming Events', value: stats.events, icon: Calendar, color: 'bg-green-500' },
    ];

    if (loading) return <div>Loading dashboard...</div>;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.title} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-gray-500 text-sm font-medium">{card.title}</h3>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                            </div>
                            <div className={`p-3 rounded-lg ${card.color} bg-opacity-10 text-${card.color.replace('bg-', '')}`}>
                                <Icon size={24} className={`text-${card.color.replace('bg-', '')}`} />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="h-64 flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-100 rounded-lg">
                    Activity Feed Coming Soon
                </div>
            </div>
        </div>
    );
}

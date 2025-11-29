import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingBag, Package, Clock, CheckCircle, Truck, XCircle, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

const statusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    paid: { label: 'Paid', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
    shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800', icon: Truck },
    delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircle },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle },
};

export default function CustomerDashboard() {
    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const { data: orders = [], isLoading } = useQuery({
        queryKey: ['customerOrders', user?.email],
        queryFn: () => base44.entities.Order.filter({ user_email: user?.email }, '-created_date'),
        enabled: !!user?.email,
    });

    const totalSpent = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
    const totalPaintings = orders.reduce((sum, order) => sum + (order.items?.length || 0), 0);

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
                    <p className="text-gray-500 mt-1">Welcome back, {user?.full_name}</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-blue-100">
                                        <ShoppingBag className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Total Orders</p>
                                        <p className="text-2xl font-bold">{orders.length}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-purple-100">
                                        <Package className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Artworks Purchased</p>
                                        <p className="text-2xl font-bold">{totalPaintings}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-green-100">
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Total Spent</p>
                                        <p className="text-2xl font-bold">${totalSpent.toLocaleString()}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Orders */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>My Orders</CardTitle>
                        <Link to={createPageUrl("Home")}>
                            <Button variant="outline" className="rounded-full">
                                Browse Gallery
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="text-center py-8">Loading...</div>
                        ) : orders.length === 0 ? (
                            <div className="text-center py-12">
                                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No orders yet</p>
                                <Link to={createPageUrl("Home")}>
                                    <Button className="mt-4 rounded-full">Start Shopping</Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {orders.map((order) => {
                                    const status = statusConfig[order.status] || statusConfig.pending;
                                    const StatusIcon = status.icon;
                                    
                                    return (
                                        <div key={order.id} className="border rounded-xl p-4 hover:shadow-md transition-shadow">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                                                <div>
                                                    <p className="text-sm text-gray-500">
                                                        Order #{order.id.slice(0, 8)} • {format(new Date(order.created_date), 'MMM d, yyyy')}
                                                    </p>
                                                    <p className="text-lg font-bold">${order.total_amount?.toLocaleString()}</p>
                                                </div>
                                                <Badge className={`${status.color} flex items-center gap-1 w-fit`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {status.label}
                                                </Badge>
                                            </div>
                                            
                                            <div className="flex gap-3 overflow-x-auto pb-2">
                                                {order.items?.map((item, idx) => (
                                                    <div key={idx} className="flex-shrink-0">
                                                        <img 
                                                            src={item.painting_image} 
                                                            alt={item.painting_title}
                                                            className="w-16 h-16 object-cover rounded-lg"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
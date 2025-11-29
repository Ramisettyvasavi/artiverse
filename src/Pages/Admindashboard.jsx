import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { 
    Users, 
    Image, 
    DollarSign, 
    ShoppingBag,
    Trash2,
    UserCheck,
    UserX,
    Package
} from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function AdminDashboard() {
    const queryClient = useQueryClient();

    const { data: users = [] } = useQuery({
        queryKey: ['allUsers'],
        queryFn: () => base44.entities.User.list(),
    });

    const { data: paintings = [] } = useQuery({
        queryKey: ['allPaintings'],
        queryFn: () => base44.entities.Painting.list('-created_date'),
    });

    const { data: orders = [] } = useQuery({
        queryKey: ['allOrders'],
        queryFn: () => base44.entities.Order.list('-created_date'),
    });

    const totalRevenue = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
    const artistCount = users.filter(u => u.user_type === 'artist').length;
    const customerCount = users.filter(u => u.user_type === 'customer' || !u.user_type).length;

    const updateUserMutation = useMutation({
        mutationFn: ({ userId, data }) => base44.entities.User.update(userId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['allUsers'] });
            toast.success('User updated');
        },
    });

    const updateOrderMutation = useMutation({
        mutationFn: ({ orderId, data }) => base44.entities.Order.update(orderId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['allOrders'] });
            toast.success('Order updated');
        },
    });

    const deletePaintingMutation = useMutation({
        mutationFn: (paintingId) => base44.entities.Painting.delete(paintingId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['allPaintings'] });
            toast.success('Painting deleted');
        },
    });

    const handleUserTypeChange = (userId, userType) => {
        updateUserMutation.mutate({ userId, data: { user_type: userType } });
    };

    const handleOrderStatusChange = (orderId, status) => {
        updateOrderMutation.mutate({ orderId, data: { status } });
    };

    const handleDeletePainting = (paintingId) => {
        if (confirm('Are you sure you want to delete this painting?')) {
            deletePaintingMutation.mutate(paintingId);
        }
    };

    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800',
        paid: 'bg-blue-100 text-blue-800',
        shipped: 'bg-purple-100 text-purple-800',
        delivered: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800',
    };

    const userTypeColors = {
        admin: 'bg-red-100 text-red-800',
        artist: 'bg-purple-100 text-purple-800',
        customer: 'bg-blue-100 text-blue-800',
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage your gallery platform</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-blue-100">
                                        <Users className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Total Users</p>
                                        <p className="text-2xl font-bold">{users.length}</p>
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
                                        <Image className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Artworks</p>
                                        <p className="text-2xl font-bold">{paintings.length}</p>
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
                                        <DollarSign className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Total Revenue</p>
                                        <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-amber-100">
                                        <ShoppingBag className="w-6 h-6 text-amber-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Orders</p>
                                        <p className="text-2xl font-bold">{orders.length}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="users" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="users">Users</TabsTrigger>
                        <TabsTrigger value="paintings">Artworks</TabsTrigger>
                        <TabsTrigger value="orders">Orders</TabsTrigger>
                    </TabsList>

                    {/* Users Tab */}
                    <TabsContent value="users">
                        <Card>
                            <CardHeader>
                                <CardTitle>All Users ({users.length})</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Joined</TableHead>
                                                <TableHead>Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {users.map((user) => (
                                                <TableRow key={user.id}>
                                                    <TableCell className="font-medium">{user.full_name}</TableCell>
                                                    <TableCell>{user.email}</TableCell>
                                                    <TableCell>
                                                        <Badge className={userTypeColors[user.user_type || 'customer']}>
                                                            {user.user_type || 'customer'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {format(new Date(user.created_date), 'MMM d, yyyy')}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Select 
                                                            value={user.user_type || 'customer'}
                                                            onValueChange={(value) => handleUserTypeChange(user.id, value)}
                                                        >
                                                            <SelectTrigger className="w-32">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="customer">Customer</SelectItem>
                                                                <SelectItem value="artist">Artist</SelectItem>
                                                                <SelectItem value="admin">Admin</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Paintings Tab */}
                    <TabsContent value="paintings">
                        <Card>
                            <CardHeader>
                                <CardTitle>All Artworks ({paintings.length})</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Image</TableHead>
                                                <TableHead>Title</TableHead>
                                                <TableHead>Artist</TableHead>
                                                <TableHead>Price</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {paintings.map((painting) => (
                                                <TableRow key={painting.id}>
                                                    <TableCell>
                                                        <img 
                                                            src={painting.image_url} 
                                                            alt={painting.title}
                                                            className="w-12 h-12 object-cover rounded"
                                                        />
                                                    </TableCell>
                                                    <TableCell className="font-medium">{painting.title}</TableCell>
                                                    <TableCell>{painting.artist_name}</TableCell>
                                                    <TableCell>${painting.price?.toLocaleString()}</TableCell>
                                                    <TableCell>
                                                        <Badge className={painting.status === 'sold' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                                                            {painting.status || 'available'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm"
                                                            className="text-red-600"
                                                            onClick={() => handleDeletePainting(painting.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Orders Tab */}
                    <TabsContent value="orders">
                        <Card>
                            <CardHeader>
                                <CardTitle>All Orders ({orders.length})</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {orders.length === 0 ? (
                                        <div className="text-center py-12 text-gray-500">No orders yet</div>
                                    ) : (
                                        orders.map((order) => (
                                            <div key={order.id} className="border rounded-xl p-4">
                                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                                                    <div>
                                                        <p className="text-sm text-gray-500">
                                                            Order #{order.id.slice(0, 8)} • {format(new Date(order.created_date), 'MMM d, yyyy')}
                                                        </p>
                                                        <p className="font-medium">{order.user_name || order.user_email}</p>
                                                        <p className="text-lg font-bold">${order.total_amount?.toLocaleString()}</p>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <Select 
                                                            value={order.status || 'pending'}
                                                            onValueChange={(value) => handleOrderStatusChange(order.id, value)}
                                                        >
                                                            <SelectTrigger className="w-32">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="pending">Pending</SelectItem>
                                                                <SelectItem value="paid">Paid</SelectItem>
                                                                <SelectItem value="shipped">Shipped</SelectItem>
                                                                <SelectItem value="delivered">Delivered</SelectItem>
                                                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>
                                                <div className="flex gap-3 overflow-x-auto pb-2">
                                                    {order.items?.map((item, idx) => (
                                                        <div key={idx} className="flex items-center gap-2 flex-shrink-0">
                                                            <img 
                                                                src={item.painting_image} 
                                                                alt={item.painting_title}
                                                                className="w-12 h-12 object-cover rounded"
                                                            />
                                                            <div className="text-sm">
                                                                <p className="font-medium">{item.painting_title}</p>
                                                                <p className="text-gray-500">${item.price?.toLocaleString()}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
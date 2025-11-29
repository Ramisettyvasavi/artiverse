import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
    Plus, 
    Image, 
    DollarSign, 
    Eye, 
    Trash2, 
    Edit, 
    CheckCircle,
    Package
} from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { toast } from "sonner";
import AddPaintingDialog from "@/components/artist/AddPaintingDialog";

export default function ArtistDashboard() {
    const [showAddDialog, setShowAddDialog] = useState(false);
    const queryClient = useQueryClient();

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const { data: paintings = [], isLoading } = useQuery({
        queryKey: ['myPaintings', user?.email],
        queryFn: () => base44.entities.Painting.filter({ artist_email: user?.email }, '-created_date'),
        enabled: !!user?.email,
    });

    const { data: allOrders = [] } = useQuery({
        queryKey: ['allOrders'],
        queryFn: () => base44.entities.Order.list('-created_date'),
    });

    // Find orders containing my paintings
    const myPaintingIds = paintings.map(p => p.id);
    const mySales = allOrders.filter(order => 
        order.items?.some(item => myPaintingIds.includes(item.painting_id))
    );

    const totalEarnings = paintings
        .filter(p => p.status === 'sold')
        .reduce((sum, p) => sum + (p.price || 0), 0);

    const handleDelete = async (paintingId) => {
        if (confirm('Are you sure you want to delete this artwork?')) {
            await base44.entities.Painting.delete(paintingId);
            queryClient.invalidateQueries({ queryKey: ['myPaintings'] });
            toast.success('Artwork deleted');
        }
    };

    const handleToggleFeatured = async (painting) => {
        await base44.entities.Painting.update(painting.id, { featured: !painting.featured });
        queryClient.invalidateQueries({ queryKey: ['myPaintings'] });
        toast.success(painting.featured ? 'Removed from featured' : 'Marked as featured');
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Artist Dashboard</h1>
                        <p className="text-gray-500 mt-1">Manage your artworks and sales</p>
                    </div>
                    <Button onClick={() => setShowAddDialog(true)} className="bg-gray-900 hover:bg-gray-800 rounded-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Artwork
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-blue-100">
                                        <Image className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Total Artworks</p>
                                        <p className="text-2xl font-bold">{paintings.length}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-green-100">
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Sold</p>
                                        <p className="text-2xl font-bold">{paintings.filter(p => p.status === 'sold').length}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <Card>
                            <CardContent className="p-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-purple-100">
                                        <DollarSign className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Total Earnings</p>
                                        <p className="text-2xl font-bold">${totalEarnings.toLocaleString()}</p>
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
                                        <Package className="w-6 h-6 text-amber-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Orders</p>
                                        <p className="text-2xl font-bold">{mySales.length}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="artworks" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="artworks">My Artworks</TabsTrigger>
                        <TabsTrigger value="sales">Sales</TabsTrigger>
                    </TabsList>

                    <TabsContent value="artworks">
                        <Card>
                            <CardHeader>
                                <CardTitle>My Artworks</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {isLoading ? (
                                    <div className="text-center py-8">Loading...</div>
                                ) : paintings.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Image className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-500">No artworks yet</p>
                                        <Button onClick={() => setShowAddDialog(true)} className="mt-4 rounded-full">
                                            Add Your First Artwork
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {paintings.map((painting) => (
                                            <motion.div
                                                key={painting.id}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="border rounded-xl overflow-hidden group"
                                            >
                                                <div className="relative aspect-[4/3]">
                                                    <img 
                                                        src={painting.image_url} 
                                                        alt={painting.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute top-2 right-2 flex gap-1">
                                                        <Badge className={painting.status === 'sold' ? 'bg-red-600' : 'bg-green-600'}>
                                                            {painting.status || 'available'}
                                                        </Badge>
                                                        {painting.featured && (
                                                            <Badge className="bg-amber-500">Featured</Badge>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="p-4">
                                                    <h3 className="font-semibold truncate">{painting.title}</h3>
                                                    <p className="text-xl font-bold mt-1">${painting.price?.toLocaleString()}</p>
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        Added {format(new Date(painting.created_date), 'MMM d, yyyy')}
                                                    </p>
                                                    <div className="flex gap-2 mt-4">
                                                        <Button 
                                                            variant="outline" 
                                                            size="sm"
                                                            onClick={() => handleToggleFeatured(painting)}
                                                        >
                                                            {painting.featured ? 'Unfeature' : 'Feature'}
                                                        </Button>
                                                        <Button 
                                                            variant="outline" 
                                                            size="sm"
                                                            className="text-red-600 hover:text-red-700"
                                                            onClick={() => handleDelete(painting.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="sales">
                        <Card>
                            <CardHeader>
                                <CardTitle>Sales History</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {mySales.length === 0 ? (
                                    <div className="text-center py-12">
                                        <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-500">No sales yet</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {mySales.map((order) => {
                                            const myItems = order.items?.filter(item => 
                                                myPaintingIds.includes(item.painting_id)
                                            ) || [];
                                            const myTotal = myItems.reduce((sum, item) => sum + (item.price || 0), 0);
                                            
                                            return (
                                                <div key={order.id} className="border rounded-xl p-4">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <p className="text-sm text-gray-500">
                                                                {format(new Date(order.created_date), 'MMM d, yyyy')}
                                                            </p>
                                                            <p className="font-medium">Buyer: {order.user_name || order.user_email}</p>
                                                        </div>
                                                        <p className="text-lg font-bold text-green-600">+${myTotal.toLocaleString()}</p>
                                                    </div>
                                                    <div className="flex gap-3">
                                                        {myItems.map((item, idx) => (
                                                            <div key={idx} className="flex items-center gap-2">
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
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            <AddPaintingDialog 
                open={showAddDialog}
                onClose={() => setShowAddDialog(false)}
                user={user}
                onSuccess={() => queryClient.invalidateQueries({ queryKey: ['myPaintings'] })}
            />
        </div>
    );
}
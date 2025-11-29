import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, ArrowLeft, Share2, Heart, Shield, Truck, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function PaintingDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const paintingId = urlParams.get('id');
    const queryClient = useQueryClient();

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const { data: painting, isLoading } = useQuery({
        queryKey: ['painting', paintingId],
        queryFn: async () => {
            const paintings = await base44.entities.Painting.filter({ id: paintingId });
            return paintings[0];
        },
        enabled: !!paintingId,
    });

    const { data: artistPaintings = [] } = useQuery({
        queryKey: ['artistPaintings', painting?.artist_email],
        queryFn: () => base44.entities.Painting.filter({ artist_email: painting.artist_email }),
        enabled: !!painting?.artist_email,
    });

    const addToCartMutation = useMutation({
        mutationFn: () => base44.entities.CartItem.create({
            user_email: user.email,
            painting_id: painting.id,
            painting_title: painting.title,
            painting_image: painting.image_url,
            painting_price: painting.price,
            artist_name: painting.artist_name
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cartItems'] });
            toast.success('Added to cart!');
        },
    });

    const handleAddToCart = async () => {
        if (!user) {
            base44.auth.redirectToLogin();
            return;
        }
        addToCartMutation.mutate();
    };

    const otherWorks = artistPaintings.filter(p => p.id !== paintingId).slice(0, 4);

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <Skeleton className="aspect-square rounded-2xl" />
                    <div className="space-y-4">
                        <Skeleton className="h-8 w-3/4" />
                        <Skeleton className="h-6 w-1/4" />
                        <Skeleton className="h-12 w-1/3" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    if (!painting) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-16 text-center">
                <p className="text-gray-500">Painting not found</p>
                <Link to={createPageUrl("Home")}>
                    <Button className="mt-4">Back to Gallery</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back Button */}
                <Link to={createPageUrl("Home")}>
                    <Button variant="ghost" className="mb-6 -ml-2">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Gallery
                    </Button>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Image */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="relative"
                    >
                        <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 sticky top-24">
                            <img 
                                src={painting.image_url} 
                                alt={painting.title}
                                className="w-full h-full object-cover"
                            />
                            {painting.status === 'sold' && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <Badge className="bg-red-600 text-white text-2xl px-8 py-3">SOLD</Badge>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Details */}
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <div>
                            {painting.category && (
                                <Badge variant="secondary" className="mb-3 capitalize">
                                    {painting.category}
                                </Badge>
                            )}
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                                {painting.title}
                            </h1>
                            <p className="text-lg text-gray-500">by {painting.artist_name}</p>
                        </div>

                        <div className="text-4xl font-bold text-gray-900">
                            ${painting.price?.toLocaleString()}
                        </div>

                        {painting.description && (
                            <p className="text-gray-600 leading-relaxed">
                                {painting.description}
                            </p>
                        )}

                        <Separator />

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            {painting.medium && (
                                <div>
                                    <p className="text-gray-400 uppercase tracking-wider mb-1">Medium</p>
                                    <p className="font-medium">{painting.medium}</p>
                                </div>
                            )}
                            {painting.dimensions && (
                                <div>
                                    <p className="text-gray-400 uppercase tracking-wider mb-1">Dimensions</p>
                                    <p className="font-medium">{painting.dimensions}</p>
                                </div>
                            )}
                            {painting.year && (
                                <div>
                                    <p className="text-gray-400 uppercase tracking-wider mb-1">Year</p>
                                    <p className="font-medium">{painting.year}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-gray-400 uppercase tracking-wider mb-1">Status</p>
                                <p className="font-medium capitalize">{painting.status || 'available'}</p>
                            </div>
                        </div>

                        <Separator />

                        {/* Actions */}
                        <div className="flex gap-4">
                            {painting.status === 'available' && (
                                <Button 
                                    onClick={handleAddToCart}
                                    disabled={addToCartMutation.isPending}
                                    className="flex-1 bg-gray-900 hover:bg-gray-800 text-white h-14 rounded-full text-lg"
                                >
                                    <ShoppingCart className="w-5 h-5 mr-2" />
                                    Add to Cart
                                </Button>
                            )}
                            <Button variant="outline" size="icon" className="h-14 w-14 rounded-full">
                                <Heart className="w-5 h-5" />
                            </Button>
                            <Button variant="outline" size="icon" className="h-14 w-14 rounded-full">
                                <Share2 className="w-5 h-5" />
                            </Button>
                        </div>

                        {/* Trust Badges */}
                        <div className="grid grid-cols-3 gap-4 pt-4">
                            <div className="text-center p-4 rounded-xl bg-gray-50">
                                <Shield className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                                <p className="text-xs text-gray-500">Authenticity Guaranteed</p>
                            </div>
                            <div className="text-center p-4 rounded-xl bg-gray-50">
                                <Truck className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                                <p className="text-xs text-gray-500">Secure Shipping</p>
                            </div>
                            <div className="text-center p-4 rounded-xl bg-gray-50">
                                <RotateCcw className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                                <p className="text-xs text-gray-500">14-Day Returns</p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* More from Artist */}
                {otherWorks.length > 0 && (
                    <section className="mt-20">
                        <h2 className="text-2xl font-bold text-gray-900 mb-8">
                            More from {painting.artist_name}
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {otherWorks.map((p) => (
                                <Link key={p.id} to={createPageUrl("PaintingDetails") + `?id=${p.id}`}>
                                    <div className="group cursor-pointer">
                                        <div className="aspect-square rounded-xl overflow-hidden mb-3">
                                            <img 
                                                src={p.image_url} 
                                                alt={p.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        </div>
                                        <h3 className="font-medium truncate">{p.title}</h3>
                                        <p className="text-gray-500">${p.price?.toLocaleString()}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
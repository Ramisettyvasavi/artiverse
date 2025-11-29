import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, User, Mail } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import PaintingCard from "@/components/gallery/PaintingCard";

export default function ArtistProfile() {
    const urlParams = new URLSearchParams(window.location.search);
    const artistEmail = urlParams.get('email');
    const queryClient = useQueryClient();

    const { data: currentUser } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const { data: artists = [], isLoading: loadingArtist } = useQuery({
        queryKey: ['artist', artistEmail],
        queryFn: () => base44.entities.User.filter({ email: artistEmail }),
        enabled: !!artistEmail,
    });

    const artist = artists[0];

    const { data: paintings = [], isLoading: loadingPaintings } = useQuery({
        queryKey: ['artistPaintings', artistEmail],
        queryFn: () => base44.entities.Painting.filter({ artist_email: artistEmail }),
        enabled: !!artistEmail,
    });

    const addToCartMutation = useMutation({
        mutationFn: (painting) => base44.entities.CartItem.create({
            user_email: currentUser.email,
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

    const handleAddToCart = async (painting) => {
        if (!currentUser) {
            base44.auth.redirectToLogin();
            return;
        }
        addToCartMutation.mutate(painting);
    };

    const isLoading = loadingArtist || loadingPaintings;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <Skeleton className="h-64 rounded-2xl mb-8" />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="aspect-[4/5] rounded-xl" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!artist) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-500 mb-4">Artist not found</p>
                    <Link to={createPageUrl("Artists")}>
                        <Button>View All Artists</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Hero */}
            <section className="relative bg-gray-900 text-white overflow-hidden">
                <div className="absolute inset-0">
                    {paintings[0]?.image_url && (
                        <img 
                            src={paintings[0].image_url} 
                            alt=""
                            className="w-full h-full object-cover opacity-30"
                        />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-gray-900/60" />
                </div>
                
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <Link to={createPageUrl("Artists")}>
                        <Button variant="ghost" className="text-white mb-8">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            All Artists
                        </Button>
                    </Link>
                    
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col md:flex-row items-start gap-8"
                    >
                        <div className="w-32 h-32 rounded-2xl overflow-hidden bg-gray-700 flex-shrink-0">
                            {artist.profile_image ? (
                                <img src={artist.profile_image} alt={artist.full_name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <User className="w-16 h-16 text-gray-500" />
                                </div>
                            )}
                        </div>
                        
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold mb-2">{artist.full_name}</h1>
                            <div className="flex items-center gap-2 text-gray-300 mb-4">
                                <Mail className="w-4 h-4" />
                                {artist.email}
                            </div>
                            {artist.bio && (
                                <p className="text-gray-300 max-w-2xl leading-relaxed">{artist.bio}</p>
                            )}
                            <div className="mt-4 text-sm text-gray-400">
                                {paintings.length} Artworks • {paintings.filter(p => p.status === 'sold').length} Sold
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Artworks */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <h2 className="text-2xl font-bold text-gray-900 mb-8">Artworks</h2>
                
                {paintings.length === 0 ? (
                    <div className="text-center py-16 text-gray-500">
                        No artworks yet
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {paintings.map((painting) => (
                            <PaintingCard 
                                key={painting.id}
                                painting={painting}
                                onAddToCart={() => handleAddToCart(painting)}
                                onViewDetails={() => window.location.href = createPageUrl("PaintingDetails") + `?id=${painting.id}`}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
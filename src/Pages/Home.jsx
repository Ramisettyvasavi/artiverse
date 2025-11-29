import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import PaintingCard from "@/components/gallery/PaintingCard";
import CategoryFilter from "@/components/gallery/CategoryFilter";

export default function Home() {
    const [category, setCategory] = useState('all');
    const [search, setSearch] = useState('');
    const queryClient = useQueryClient();

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const { data: paintings = [], isLoading } = useQuery({
        queryKey: ['paintings'],
        queryFn: () => base44.entities.Painting.list('-created_date'),
    });

    const addToCartMutation = useMutation({
        mutationFn: (painting) => base44.entities.CartItem.create({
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

    const handleAddToCart = async (painting) => {
        if (!user) {
            base44.auth.redirectToLogin();
            return;
        }
        addToCartMutation.mutate(painting);
    };

    const filteredPaintings = paintings.filter(p => {
        const matchesCategory = category === 'all' || p.category === category;
        const matchesSearch = !search || 
            p.title?.toLowerCase().includes(search.toLowerCase()) ||
            p.artist_name?.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const featuredPaintings = paintings.filter(p => p.featured && p.status === 'available').slice(0, 3);

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative bg-gray-900 text-white overflow-hidden">
                <div className="absolute inset-0">
                    <img 
                        src="https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1920" 
                        alt="Gallery"
                        className="w-full h-full object-cover opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/80 to-transparent" />
                </div>
                
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-2xl"
                    >
                        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
                            Discover Extraordinary
                            <span className="block text-amber-400">Artworks</span>
                        </h1>
                        <p className="text-lg md:text-xl text-gray-300 mb-8">
                            Explore a curated collection of original paintings from emerging and established artists worldwide.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link to={createPageUrl("Home") + "#gallery"}>
                                <Button className="bg-white text-gray-900 hover:bg-gray-100 rounded-full px-8 h-12 text-lg">
                                    Explore Gallery
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </Link>
                            <Link to={createPageUrl("Artists")}>
                                <Button variant="outline" className="border-white text-white hover:bg-white/10 rounded-full px-8 h-12 text-lg">
                                    Meet Artists
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Featured Section */}
            {featuredPaintings.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Featured Works</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {featuredPaintings.map((painting) => (
                            <PaintingCard 
                                key={painting.id}
                                painting={painting}
                                onAddToCart={() => handleAddToCart(painting)}
                                onViewDetails={() => window.location.href = createPageUrl("PaintingDetails") + `?id=${painting.id}`}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Gallery Section */}
            <section id="gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Collection</h2>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Browse through our diverse collection of original artworks
                    </p>
                </div>

                {/* Search & Filter */}
                <div className="space-y-6 mb-12">
                    <div className="max-w-md mx-auto relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input 
                            placeholder="Search artworks or artists..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-12 h-12 rounded-full border-gray-200"
                        />
                    </div>
                    <CategoryFilter selected={category} onSelect={setCategory} />
                </div>

                {/* Paintings Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="space-y-3">
                                <Skeleton className="aspect-[4/5] rounded-xl" />
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        ))}
                    </div>
                ) : filteredPaintings.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-gray-500 text-lg">No artworks found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredPaintings.map((painting) => (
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
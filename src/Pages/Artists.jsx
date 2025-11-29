import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Image } from "lucide-react";
import { motion } from "framer-motion";

export default function Artists() {
    const { data: users = [], isLoading: loadingUsers } = useQuery({
        queryKey: ['artists'],
        queryFn: () => base44.entities.User.filter({ user_type: 'artist' }),
    });

    const { data: paintings = [], isLoading: loadingPaintings } = useQuery({
        queryKey: ['allPaintings'],
        queryFn: () => base44.entities.Painting.list(),
    });

    const getArtistPaintings = (email) => {
        return paintings.filter(p => p.artist_email === email);
    };

    const isLoading = loadingUsers || loadingPaintings;

    return (
        <div className="min-h-screen bg-white">
            {/* Hero */}
            <section className="bg-gray-900 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Artists</h1>
                        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                            Meet the talented creators behind our extraordinary collection
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Artists Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="space-y-4">
                                <Skeleton className="aspect-square rounded-2xl" />
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        ))}
                    </div>
                ) : users.length === 0 ? (
                    <div className="text-center py-16">
                        <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No artists found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {users.map((artist, index) => {
                            const artistPaintings = getArtistPaintings(artist.email);
                            const coverImage = artistPaintings[0]?.image_url || artist.profile_image;
                            
                            return (
                                <motion.div
                                    key={artist.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Link to={createPageUrl("ArtistProfile") + `?email=${artist.email}`}>
                                        <Card className="group overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-500">
                                            <div className="relative aspect-square overflow-hidden bg-gray-100">
                                                {coverImage ? (
                                                    <img 
                                                        src={coverImage} 
                                                        alt={artist.full_name}
                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <User className="w-24 h-24 text-gray-300" />
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                                                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                                                    <h3 className="text-2xl font-bold mb-1">{artist.full_name}</h3>
                                                    <div className="flex items-center gap-2">
                                                        <Image className="w-4 h-4" />
                                                        <span className="text-sm text-gray-200">
                                                            {artistPaintings.length} Artworks
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            {artist.bio && (
                                                <CardContent className="p-4">
                                                    <p className="text-gray-600 text-sm line-clamp-2">{artist.bio}</p>
                                                </CardContent>
                                            )}
                                        </Card>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
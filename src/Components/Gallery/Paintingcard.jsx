import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function PaintingCard({ painting, onAddToCart, onViewDetails }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -8 }}
            transition={{ duration: 0.3 }}
        >
            <Card className="group overflow-hidden bg-white border-0 shadow-sm hover:shadow-2xl transition-all duration-500 cursor-pointer">
                <div className="relative aspect-[4/5] overflow-hidden" onClick={onViewDetails}>
                    <img 
                        src={painting.image_url} 
                        alt={painting.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {painting.featured && (
                        <Badge className="absolute top-4 left-4 bg-amber-500 text-white border-0">
                            Featured
                        </Badge>
                    )}
                    
                    {painting.status === 'sold' && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Badge className="bg-red-600 text-white text-lg px-6 py-2">SOLD</Badge>
                        </div>
                    )}
                    
                    <button className="absolute top-4 right-4 p-2 rounded-full bg-white/90 opacity-0 group-hover:opacity-100 transition-all hover:bg-white hover:scale-110">
                        <Heart className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
                
                <CardContent className="p-5">
                    <div className="space-y-3">
                        <div>
                            <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">{painting.title}</h3>
                            <p className="text-sm text-gray-500 mt-1">by {painting.artist_name}</p>
                        </div>
                        
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold text-gray-900">${painting.price?.toLocaleString()}</p>
                                {painting.medium && (
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">{painting.medium}</p>
                                )}
                            </div>
                            
                            {painting.status === 'available' && (
                                <Button 
                                    onClick={(e) => { e.stopPropagation(); onAddToCart(); }}
                                    size="sm"
                                    className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-4"
                                >
                                    <ShoppingCart className="w-4 h-4 mr-2" />
                                    Add
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
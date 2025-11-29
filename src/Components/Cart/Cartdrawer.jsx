import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function CartDrawer({ open, onClose, items, onRemove }) {
    const total = items.reduce((sum, item) => sum + (item.painting_price || 0), 0);

    return (
        <Sheet open={open} onOpenChange={onClose}>
            <SheetContent className="w-full sm:max-w-md flex flex-col">
                <SheetHeader className="pb-4">
                    <SheetTitle className="flex items-center gap-2 text-xl">
                        <ShoppingBag className="w-5 h-5" />
                        Your Cart ({items.length})
                    </SheetTitle>
                </SheetHeader>
                
                <Separator />
                
                <div className="flex-1 overflow-y-auto py-4">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
                            <p className="text-gray-500 text-lg">Your cart is empty</p>
                            <p className="text-gray-400 text-sm mt-1">Discover our curated artworks</p>
                        </div>
                    ) : (
                        <AnimatePresence>
                            <div className="space-y-4">
                                {items.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex gap-4 p-3 rounded-xl bg-gray-50"
                                    >
                                        <img 
                                            src={item.painting_image} 
                                            alt={item.painting_title}
                                            className="w-20 h-20 object-cover rounded-lg"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium text-gray-900 truncate">{item.painting_title}</h4>
                                            <p className="text-sm text-gray-500">{item.artist_name}</p>
                                            <p className="text-lg font-bold mt-1">${item.painting_price?.toLocaleString()}</p>
                                        </div>
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            onClick={() => onRemove(item.id)}
                                            className="text-gray-400 hover:text-red-500"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </motion.div>
                                ))}
                            </div>
                        </AnimatePresence>
                    )}
                </div>
                
                {items.length > 0 && (
                    <div className="border-t pt-4 space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Subtotal</span>
                            <span className="text-2xl font-bold">${total.toLocaleString()}</span>
                        </div>
                        <Link to={createPageUrl("Checkout")} onClick={onClose}>
                            <Button className="w-full bg-gray-900 hover:bg-gray-800 text-white h-12 rounded-full text-lg">
                                Checkout
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                        </Link>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
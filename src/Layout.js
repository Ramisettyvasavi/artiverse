import React, { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
    ShoppingCart, 
    User, 
    Menu, 
    X, 
    Palette, 
    LogOut,
    LayoutDashboard,
    Image,
    Settings
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import CartDrawer from "@/components/cart/CartDrawer";

export default function Layout({ children, currentPageName }) {
    const [cartOpen, setCartOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const { data: cartItems = [] } = useQuery({
        queryKey: ['cartItems', user?.email],
        queryFn: () => base44.entities.CartItem.filter({ user_email: user?.email }),
        enabled: !!user?.email,
    });

    const handleRemoveFromCart = async (itemId) => {
        await base44.entities.CartItem.delete(itemId);
        queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    };

    const handleLogout = () => {
        base44.auth.logout();
    };

    const navLinks = [
        { name: 'Gallery', page: 'Home', icon: Image },
        { name: 'Artists', page: 'Artists', icon: Palette },
    ];

    const getUserDashboard = () => {
        if (!user?.user_type || user?.user_type === 'customer') return 'CustomerDashboard';
        if (user?.user_type === 'artist') return 'ArtistDashboard';
        if (user?.user_type === 'admin' || user?.role === 'admin') return 'AdminDashboard';
        return 'CustomerDashboard';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 md:h-20">
                        {/* Logo */}
                        <Link to={createPageUrl("Home")} className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-xl bg-gray-900 flex items-center justify-center">
                                <Palette className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900 hidden sm:block">Artistry</span>
                        </Link>

                        {/* Desktop Nav */}
                        <nav className="hidden md:flex items-center gap-8">
                            {navLinks.map((link) => (
                                <Link 
                                    key={link.page}
                                    to={createPageUrl(link.page)}
                                    className={`text-sm font-medium transition-colors ${
                                        currentPageName === link.page 
                                            ? 'text-gray-900' 
                                            : 'text-gray-500 hover:text-gray-900'
                                    }`}
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </nav>

                        {/* Actions */}
                        <div className="flex items-center gap-2 md:gap-4">
                            {user && (
                                <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => setCartOpen(true)}
                                    className="relative"
                                >
                                    <ShoppingCart className="w-5 h-5" />
                                    {cartItems.length > 0 && (
                                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-gray-900 text-white text-xs rounded-full flex items-center justify-center">
                                            {cartItems.length}
                                        </span>
                                    )}
                                </Button>
                            )}

                            {user ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="gap-2">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                                                {user.profile_image ? (
                                                    <img src={user.profile_image} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <User className="w-4 h-4 text-gray-600" />
                                                )}
                                            </div>
                                            <span className="hidden md:inline text-sm font-medium">{user.full_name}</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-48">
                                        <Link to={createPageUrl(getUserDashboard())}>
                                            <DropdownMenuItem>
                                                <LayoutDashboard className="w-4 h-4 mr-2" />
                                                Dashboard
                                            </DropdownMenuItem>
                                        </Link>
                                        <Link to={createPageUrl("Profile")}>
                                            <DropdownMenuItem>
                                                <Settings className="w-4 h-4 mr-2" />
                                                Profile
                                            </DropdownMenuItem>
                                        </Link>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={handleLogout}>
                                            <LogOut className="w-4 h-4 mr-2" />
                                            Sign Out
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <Button 
                                    onClick={() => base44.auth.redirectToLogin()}
                                    className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-6"
                                >
                                    Sign In
                                </Button>
                            )}

                            {/* Mobile Menu */}
                            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                                <SheetTrigger asChild className="md:hidden">
                                    <Button variant="ghost" size="icon">
                                        <Menu className="w-5 h-5" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="right" className="w-64">
                                    <nav className="flex flex-col gap-4 mt-8">
                                        {navLinks.map((link) => (
                                            <Link 
                                                key={link.page}
                                                to={createPageUrl(link.page)}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100"
                                            >
                                                <link.icon className="w-5 h-5" />
                                                {link.name}
                                            </Link>
                                        ))}
                                    </nav>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>
                </div>
            </header>

            <main className="pt-16 md:pt-20">
                {children}
            </main>

            <CartDrawer 
                open={cartOpen} 
                onClose={() => setCartOpen(false)} 
                items={cartItems}
                onRemove={handleRemoveFromCart}
            />

            {/* Footer */}
            <footer className="bg-gray-900 text-white mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                    <Palette className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-xl font-bold">Artistry</span>
                            </div>
                            <p className="text-gray-400 text-sm">
                                Discover and collect extraordinary artworks from talented artists worldwide.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Quick Links</h4>
                            <div className="space-y-2 text-sm text-gray-400">
                                <Link to={createPageUrl("Home")} className="block hover:text-white">Gallery</Link>
                                <Link to={createPageUrl("Artists")} className="block hover:text-white">Artists</Link>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Support</h4>
                            <div className="space-y-2 text-sm text-gray-400">
                                <p className="hover:text-white cursor-pointer">FAQs</p>
                                <p className="hover:text-white cursor-pointer">Shipping Info</p>
                                <p className="hover:text-white cursor-pointer">Returns</p>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Contact</h4>
                            <div className="space-y-2 text-sm text-gray-400">
                                <p>hello@artistry.com</p>
                                <p>+1 (555) 123-4567</p>
                            </div>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm text-gray-500">
                        © 2024 Artistry. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, Camera, Loader2, Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Profile() {
    const queryClient = useQueryClient();
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);

    const { data: user, isLoading } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const [formData, setFormData] = useState({
        bio: '',
        phone: '',
        profile_image: '',
        address: {
            street: '',
            city: '',
            state: '',
            zip: '',
            country: ''
        }
    });

    useEffect(() => {
        if (user) {
            setFormData({
                bio: user.bio || '',
                phone: user.phone || '',
                profile_image: user.profile_image || '',
                address: user.address || {
                    street: '',
                    city: '',
                    state: '',
                    zip: '',
                    country: ''
                }
            });
        }
    }, [user]);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        setUploading(true);
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setFormData({ ...formData, profile_image: file_url });
        setUploading(false);
    };

    const handleSave = async () => {
        setSaving(true);
        await base44.auth.updateMe(formData);
        queryClient.invalidateQueries({ queryKey: ['currentUser'] });
        toast.success('Profile updated successfully!');
        setSaving(false);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
                        <p className="text-gray-500 mt-1">Manage your account settings</p>
                    </div>

                    {/* Profile Card */}
                    <Card className="mb-6">
                        <CardContent className="p-6">
                            <div className="flex flex-col sm:flex-row items-center gap-6">
                                {/* Avatar */}
                                <div className="relative">
                                    <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                                        {formData.profile_image ? (
                                            <img 
                                                src={formData.profile_image} 
                                                alt={user?.full_name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <User className="w-12 h-12 text-gray-400" />
                                        )}
                                    </div>
                                    <label className="absolute bottom-0 right-0 p-2 bg-gray-900 rounded-full cursor-pointer hover:bg-gray-800 transition-colors">
                                        {uploading ? (
                                            <Loader2 className="w-4 h-4 text-white animate-spin" />
                                        ) : (
                                            <Camera className="w-4 h-4 text-white" />
                                        )}
                                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                    </label>
                                </div>

                                {/* Basic Info */}
                                <div className="text-center sm:text-left">
                                    <h2 className="text-xl font-bold text-gray-900">{user?.full_name}</h2>
                                    <div className="flex items-center gap-2 text-gray-500 mt-1">
                                        <Mail className="w-4 h-4" />
                                        {user?.email}
                                    </div>
                                    <div className="mt-2">
                                        <Badge className={
                                            user?.user_type === 'artist' ? 'bg-purple-100 text-purple-800' :
                                            user?.user_type === 'admin' || user?.role === 'admin' ? 'bg-red-100 text-red-800' :
                                            'bg-blue-100 text-blue-800'
                                        }>
                                            {user?.user_type || (user?.role === 'admin' ? 'Admin' : 'Customer')}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Bio */}
                    {(user?.user_type === 'artist') && (
                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle>Bio</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Textarea 
                                    placeholder="Tell us about yourself and your art..."
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    className="min-h-[120px]"
                                />
                            </CardContent>
                        </Card>
                    )}

                    {/* Contact Info */}
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input 
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+1 (555) 123-4567"
                                    className="mt-1"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Address */}
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                Address
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <Label>Street Address</Label>
                                    <Input 
                                        value={formData.address.street}
                                        onChange={(e) => setFormData({ 
                                            ...formData, 
                                            address: { ...formData.address, street: e.target.value }
                                        })}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>City</Label>
                                    <Input 
                                        value={formData.address.city}
                                        onChange={(e) => setFormData({ 
                                            ...formData, 
                                            address: { ...formData.address, city: e.target.value }
                                        })}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>State</Label>
                                    <Input 
                                        value={formData.address.state}
                                        onChange={(e) => setFormData({ 
                                            ...formData, 
                                            address: { ...formData.address, state: e.target.value }
                                        })}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>ZIP Code</Label>
                                    <Input 
                                        value={formData.address.zip}
                                        onChange={(e) => setFormData({ 
                                            ...formData, 
                                            address: { ...formData.address, zip: e.target.value }
                                        })}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label>Country</Label>
                                    <Input 
                                        value={formData.address.country}
                                        onChange={(e) => setFormData({ 
                                            ...formData, 
                                            address: { ...formData.address, country: e.target.value }
                                        })}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Save Button */}
                    <Button 
                        onClick={handleSave}
                        disabled={saving}
                        className="w-full bg-gray-900 hover:bg-gray-800 h-12 rounded-full"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Save Changes'
                        )}
                    </Button>
                </motion.div>
            </div>
        </div>
    );
}
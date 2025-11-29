import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from '@/api/base44Client';
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

const categories = [
    'abstract', 'landscape', 'portrait', 'modern', 
    'classical', 'digital', 'sculpture', 'photography'
];

export default function AddPaintingDialog({ open, onClose, user, onSuccess }) {
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        category: '',
        medium: '',
        dimensions: '',
        year: new Date().getFullYear(),
        image_url: ''
    });

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        setUploading(true);
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setFormData({ ...formData, image_url: file_url });
        setUploading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        await base44.entities.Painting.create({
            ...formData,
            price: parseFloat(formData.price),
            year: parseInt(formData.year),
            artist_email: user.email,
            artist_name: user.full_name,
            status: 'available'
        });
        
        toast.success('Painting added successfully!');
        setLoading(false);
        onSuccess();
        onClose();
        setFormData({
            title: '',
            description: '',
            price: '',
            category: '',
            medium: '',
            dimensions: '',
            year: new Date().getFullYear(),
            image_url: ''
        });
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl">Add New Artwork</DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <Label>Artwork Image</Label>
                            <div className="mt-2">
                                {formData.image_url ? (
                                    <div className="relative aspect-video rounded-xl overflow-hidden">
                                        <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                                        <Button 
                                            type="button"
                                            variant="secondary" 
                                            size="sm"
                                            onClick={() => setFormData({ ...formData, image_url: '' })}
                                            className="absolute top-2 right-2"
                                        >
                                            Change
                                        </Button>
                                    </div>
                                ) : (
                                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                                        {uploading ? (
                                            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
                                        ) : (
                                            <>
                                                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                                <span className="text-sm text-gray-500">Click to upload image</span>
                                            </>
                                        )}
                                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                    </label>
                                )}
                            </div>
                        </div>
                        
                        <div className="md:col-span-2">
                            <Label htmlFor="title">Title *</Label>
                            <Input 
                                id="title"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                className="mt-1"
                            />
                        </div>
                        
                        <div className="md:col-span-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea 
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="mt-1 min-h-[100px]"
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="price">Price ($) *</Label>
                            <Input 
                                id="price"
                                type="number"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                required
                                className="mt-1"
                            />
                        </div>
                        
                        <div>
                            <Label>Category</Label>
                            <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map(cat => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <div>
                            <Label htmlFor="medium">Medium</Label>
                            <Input 
                                id="medium"
                                value={formData.medium}
                                onChange={(e) => setFormData({ ...formData, medium: e.target.value })}
                                placeholder="e.g., Oil on canvas"
                                className="mt-1"
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="dimensions">Dimensions</Label>
                            <Input 
                                id="dimensions"
                                value={formData.dimensions}
                                onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                                placeholder="e.g., 24 x 36 inches"
                                className="mt-1"
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="year">Year Created</Label>
                            <Input 
                                id="year"
                                type="number"
                                value={formData.year}
                                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                className="mt-1"
                            />
                        </div>
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            disabled={loading || !formData.title || !formData.price || !formData.image_url}
                            className="flex-1 bg-gray-900 hover:bg-gray-800"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Artwork'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
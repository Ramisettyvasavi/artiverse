import React from 'react';
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const categories = [
    { value: 'all', label: 'All Works' },
    { value: 'abstract', label: 'Abstract' },
    { value: 'landscape', label: 'Landscape' },
    { value: 'portrait', label: 'Portrait' },
    { value: 'modern', label: 'Modern' },
    { value: 'classical', label: 'Classical' },
    { value: 'digital', label: 'Digital' },
    { value: 'sculpture', label: 'Sculpture' },
    { value: 'photography', label: 'Photography' },
];

export default function CategoryFilter({ selected, onSelect }) {
    return (
        <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((cat) => (
                <motion.div key={cat.value} whileTap={{ scale: 0.95 }}>
                    <Button
                        variant={selected === cat.value ? "default" : "outline"}
                        onClick={() => onSelect(cat.value)}
                        className={`rounded-full px-6 transition-all ${
                            selected === cat.value 
                                ? 'bg-gray-900 text-white shadow-lg' 
                                : 'bg-white hover:bg-gray-100 text-gray-700 border-gray-200'
                        }`}
                    >
                        {cat.label}
                    </Button>
                </motion.div>
            ))}
        </div>
    );
}
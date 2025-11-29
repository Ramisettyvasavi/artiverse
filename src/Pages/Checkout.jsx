import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, CreditCard, Landmark, Wallet, Loader2, CheckCircle, Lock } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Checkout() {
    const queryClient = useQueryClient();
    const [step, setStep] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState('credit_card');
    const [sameAsBilling, setSameAsBilling] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);

    const [shippingAddress, setShippingAddress] = useState({
        street: '', city: '', state: '', zip: '', country: ''
    });
    const [billingAddress, setBillingAddress] = useState({
        street: '', city: '', state: '', zip: '', country: ''
    });
    const [cardDetails, setCardDetails] = useState({
        number: '', expiry: '', cvv: '', name: ''
    });

    const { data: user } = useQuery({
        queryKey: ['currentUser'],
        queryFn: () => base44.auth.me(),
    });

    const { data: cartItems = [] } = useQuery({
        queryKey: ['cartItems', user?.email],
        queryFn: () => base44.entities.CartItem.filter({ user_email: user?.email }),
        enabled: !!user?.email,
    });

    const total = cartItems.reduce((sum, item) => sum + (item.painting_price || 0), 0);
    const shipping = total > 5000 ? 0 : 150;
    const tax = total * 0.08;
    const grandTotal = total + shipping + tax;

    const handlePlaceOrder = async () => {
        setProcessing(true);
        
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Create order
        await base44.entities.Order.create({
            user_email: user.email,
            user_name: user.full_name,
            items: cartItems.map(item => ({
                painting_id: item.painting_id,
                painting_title: item.painting_title,
                painting_image: item.painting_image,
                price: item.painting_price,
                artist_name: item.artist_name
            })),
            total_amount: grandTotal,
            status: 'paid',
            payment_method: paymentMethod,
            shipping_address: shippingAddress,
            billing_address: sameAsBilling ? shippingAddress : billingAddress
        });

        // Mark paintings as sold
        for (const item of cartItems) {
            await base44.entities.Painting.update(item.painting_id, { status: 'sold' });
        }

        // Clear cart
        for (const item of cartItems) {
            await base44.entities.CartItem.delete(item.id);
        }

        queryClient.invalidateQueries({ queryKey: ['cartItems'] });
        queryClient.invalidateQueries({ queryKey: ['paintings'] });
        
        setProcessing(false);
        setOrderComplete(true);
    };

    if (orderComplete) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
                    <p className="text-gray-500 mb-8">Thank you for your purchase. We'll send you a confirmation email shortly.</p>
                    <Link to={createPageUrl("CustomerDashboard")}>
                        <Button className="bg-gray-900 hover:bg-gray-800 rounded-full px-8">
                            View My Orders
                        </Button>
                    </Link>
                </motion.div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
                    <Link to={createPageUrl("Home")}>
                        <Button className="rounded-full">Continue Shopping</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link to={createPageUrl("Home")}>
                    <Button variant="ghost" className="mb-6 -ml-2">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Continue Shopping
                    </Button>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left - Form */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Step 1: Shipping */}
                        <Card>
                            <CardHeader className="flex flex-row items-center gap-4">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                    step >= 1 ? 'bg-gray-900 text-white' : 'bg-gray-200 text-gray-500'
                                }`}>1</div>
                                <CardTitle>Shipping Address</CardTitle>
                            </CardHeader>
                            {step === 1 && (
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="md:col-span-2">
                                            <Label>Street Address</Label>
                                            <Input 
                                                value={shippingAddress.street}
                                                onChange={(e) => setShippingAddress({...shippingAddress, street: e.target.value})}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label>City</Label>
                                            <Input 
                                                value={shippingAddress.city}
                                                onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label>State</Label>
                                            <Input 
                                                value={shippingAddress.state}
                                                onChange={(e) => setShippingAddress({...shippingAddress, state: e.target.value})}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label>ZIP Code</Label>
                                            <Input 
                                                value={shippingAddress.zip}
                                                onChange={(e) => setShippingAddress({...shippingAddress, zip: e.target.value})}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label>Country</Label>
                                            <Input 
                                                value={shippingAddress.country}
                                                onChange={(e) => setShippingAddress({...shippingAddress, country: e.target.value})}
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>
                                    <Button onClick={() => setStep(2)} className="w-full bg-gray-900 hover:bg-gray-800 mt-4">
                                        Continue to Payment
                                    </Button>
                                </CardContent>
                            )}
                        </Card>

                        {/* Step 2: Payment */}
                        <Card>
                            <CardHeader className="flex flex-row items-center gap-4">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                    step >= 2 ? 'bg-gray-900 text-white' : 'bg-gray-200 text-gray-500'
                                }`}>2</div>
                                <CardTitle>Payment Method</CardTitle>
                            </CardHeader>
                            {step === 2 && (
                                <CardContent className="space-y-6">
                                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                                        <div className="flex items-center space-x-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50">
                                            <RadioGroupItem value="credit_card" id="credit_card" />
                                            <Label htmlFor="credit_card" className="flex items-center gap-3 cursor-pointer">
                                                <CreditCard className="w-5 h-5" />
                                                Credit / Debit Card
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50">
                                            <RadioGroupItem value="paypal" id="paypal" />
                                            <Label htmlFor="paypal" className="flex items-center gap-3 cursor-pointer">
                                                <Wallet className="w-5 h-5" />
                                                PayPal
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50">
                                            <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                                            <Label htmlFor="bank_transfer" className="flex items-center gap-3 cursor-pointer">
                                                <Landmark className="w-5 h-5" />
                                                Bank Transfer
                                            </Label>
                                        </div>
                                    </RadioGroup>

                                    {paymentMethod === 'credit_card' && (
                                        <div className="space-y-4 pt-4 border-t">
                                            <div>
                                                <Label>Card Number</Label>
                                                <Input 
                                                    placeholder="1234 5678 9012 3456"
                                                    value={cardDetails.number}
                                                    onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label>Name on Card</Label>
                                                <Input 
                                                    value={cardDetails.name}
                                                    onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label>Expiry Date</Label>
                                                    <Input 
                                                        placeholder="MM/YY"
                                                        value={cardDetails.expiry}
                                                        onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>CVV</Label>
                                                    <Input 
                                                        type="password"
                                                        placeholder="123"
                                                        value={cardDetails.cvv}
                                                        onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center space-x-2">
                                        <Checkbox 
                                            id="same-billing" 
                                            checked={sameAsBilling}
                                            onCheckedChange={setSameAsBilling}
                                        />
                                        <label htmlFor="same-billing" className="text-sm text-gray-600">
                                            Billing address same as shipping
                                        </label>
                                    </div>

                                    {!sameAsBilling && (
                                        <div className="space-y-4 pt-4 border-t">
                                            <h4 className="font-medium">Billing Address</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="md:col-span-2">
                                                    <Label>Street Address</Label>
                                                    <Input 
                                                        value={billingAddress.street}
                                                        onChange={(e) => setBillingAddress({...billingAddress, street: e.target.value})}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>City</Label>
                                                    <Input 
                                                        value={billingAddress.city}
                                                        onChange={(e) => setBillingAddress({...billingAddress, city: e.target.value})}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>State</Label>
                                                    <Input 
                                                        value={billingAddress.state}
                                                        onChange={(e) => setBillingAddress({...billingAddress, state: e.target.value})}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>ZIP Code</Label>
                                                    <Input 
                                                        value={billingAddress.zip}
                                                        onChange={(e) => setBillingAddress({...billingAddress, zip: e.target.value})}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label>Country</Label>
                                                    <Input 
                                                        value={billingAddress.country}
                                                        onChange={(e) => setBillingAddress({...billingAddress, country: e.target.value})}
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex gap-3">
                                        <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                                            Back
                                        </Button>
                                        <Button 
                                            onClick={handlePlaceOrder}
                                            disabled={processing}
                                            className="flex-1 bg-gray-900 hover:bg-gray-800"
                                        >
                                            {processing ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Processing...
                                                </>
                                            ) : (
                                                <>
                                                    <Lock className="w-4 h-4 mr-2" />
                                                    Place Order (${grandTotal.toLocaleString()})
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    </div>

                    {/* Right - Order Summary */}
                    <div>
                        <Card className="sticky top-24">
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="flex gap-3">
                                        <img 
                                            src={item.painting_image} 
                                            alt={item.painting_title}
                                            className="w-16 h-16 object-cover rounded-lg"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium truncate">{item.painting_title}</h4>
                                            <p className="text-sm text-gray-500">{item.artist_name}</p>
                                            <p className="font-bold">${item.painting_price?.toLocaleString()}</p>
                                        </div>
                                    </div>
                                ))}

                                <Separator className="my-4" />

                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Subtotal</span>
                                        <span>${total.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Shipping</span>
                                        <span>{shipping === 0 ? 'FREE' : `$${shipping}`}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Tax</span>
                                        <span>${tax.toFixed(2)}</span>
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span>${grandTotal.toLocaleString()}</span>
                                </div>

                                <p className="text-xs text-gray-400 text-center pt-2">
                                    <Lock className="w-3 h-3 inline mr-1" />
                                    Secure checkout powered by Stripe
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
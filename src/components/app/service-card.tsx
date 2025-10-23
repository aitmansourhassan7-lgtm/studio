"use client";

import { useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Heart, Users, Eye, Share2, Link as LinkIcon, ShoppingCart, TrendingUp } from 'lucide-react';
import InstagramIcon from '../icons/instagram-icon';
import TikTokIcon from '../icons/tiktok-icon';
import FacebookIcon from '../icons/facebook-icon';
import YouTubeIcon from '../icons/youtube-icon';
import { useUser, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';


type Platform = 'instagram' | 'tiktok' | 'facebook' | 'youtube';
type ServiceType = 'followers' | 'likes' | 'views' | 'shares';

const serviceConfig = {
  instagram: { services: ['followers', 'likes', 'views'], icon: InstagramIcon, name: 'Instagram' },
  tiktok: { services: ['followers', 'likes', 'views', 'shares'], icon: TikTokIcon, name: 'TikTok' },
  facebook: { services: ['followers', 'likes', 'shares'], icon: FacebookIcon, name: 'Facebook' },
  youtube: { services: ['followers', 'likes', 'views'], icon: YouTubeIcon, name: 'YouTube' },
};

const serviceDetails = {
  followers: { id: 'price_1PJI9cRw4J2468jG4dZjSmnq', icon: Users, price: 0.05, min: 100, max: 10000, step: 100, label: 'Followers' },
  likes: { id: 'price_1PJI9yRw4J2468jGqfL2S5n4', icon: Heart, price: 0.01, min: 100, max: 50000, step: 100, label: 'Likes' },
  views: { id: 'price_1PJIAARw4J2468jGPXZ8dD6x', icon: Eye, price: 0.001, min: 1000, max: 1000000, step: 1000, label: 'Views' },
  shares: { id: 'price_1PJIAdRw4J2468jGV8nZ5rJG', icon: Share2, price: 0.08, min: 50, max: 5000, step: 50, label: 'Shares' },
};

export function ServiceCard() {
  const [platform, setPlatform] = useState<Platform>('instagram');
  const [serviceType, setServiceType] = useState<ServiceType>('followers');
  const [quantity, setQuantity] = useState(serviceDetails.followers.min);
  const [link, setLink] = useState('');
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();


  const currentService = serviceDetails[serviceType];
  const totalCost = useMemo(() => quantity * currentService.price, [quantity, serviceType, platform]);
  
  const handlePlatformChange = (value: string) => {
    const newPlatform = value as Platform;
    setPlatform(newPlatform);
    const firstService = serviceConfig[newPlatform].services[0] as ServiceType;
    setServiceType(firstService);
    setQuantity(serviceDetails[firstService].min);
    setLink('');
  };
  
  const handleServiceTypeChange = (value: string) => {
    const newServiceType = value as ServiceType;
    setServiceType(newServiceType);
    setQuantity(serviceDetails[newServiceType].min);
  }

  const handleOrder = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'Please sign up or log in to place an order.',
      });
      router.push('/login');
      return;
    }

    if (!link || !link.toLowerCase().includes(platform)) {
      toast({
        variant: 'destructive',
        title: 'Invalid Link',
        description: `Please enter a valid ${serviceConfig[platform].name} link.`,
      });
      return;
    }
    
    const orderData = {
      customerId: user.uid,
      serviceId: currentService.id,
      serviceName: `${platform} ${serviceType}`,
      quantity,
      link,
      totalCost,
      status: 'pending',
      orderDate: new Date().toISOString(),
    };

    const ordersRef = collection(firestore, 'customers', user.uid, 'orders');
    
    addDocumentNonBlocking(ordersRef, orderData)
      .then(() => {
        toast({
          title: 'Order Placed!',
          description: `Your order for ${quantity.toLocaleString()} ${serviceDetails[serviceType].label} has been received.`,
          action: <CheckCircle className="text-green-500" />,
        });
        setLink('');
      })
      .catch((error) => {
        // The permission error will be handled globally, but you might want to
        // show a generic error to the user in the toast.
        if (error.name !== 'FirebaseError') {
           toast({
            variant: 'destructive',
            title: 'Order Failed',
            description: 'Could not place your order. Please try again.',
          });
        }
      });
  }

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden shadow-2xl shadow-accent/10 border-accent/20">
      <CardHeader className="bg-card/50 text-center">
        <div className="inline-block mx-auto p-2 bg-accent/10 rounded-md border border-accent/20">
            <TrendingUp className="w-6 h-6 text-accent" />
        </div>
        <CardTitle className="font-headline text-3xl">Boost Your Profile</CardTitle>
        <CardDescription>Select a service to get started</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Tabs value={platform} onValueChange={handlePlatformChange} className="w-full">
          <TabsList className="grid w-full grid-cols-4 rounded-none h-auto bg-primary/20 p-1">
            {Object.entries(serviceConfig).map(([key, { icon: Icon, name }]) => (
              <TabsTrigger key={key} value={key} className="flex-col gap-2 h-16 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground transition-all duration-200">
                <Icon className="w-6 h-6" />
                <span className="text-xs font-semibold">{name}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.keys(serviceConfig).map(p => (
            <TabsContent key={p} value={p} className="p-6 space-y-6 m-0">
              <div className="space-y-3">
                <Label className="text-base font-medium">1. Choose Service</Label>
                <RadioGroup value={serviceType} onValueChange={handleServiceTypeChange} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {serviceConfig[platform as Platform].services.map((type) => {
                        const service = serviceDetails[type as ServiceType];
                        return (
                        <div key={type}>
                            <RadioGroupItem value={type} id={`${platform}-${type}`} className="sr-only" />
                            <Label htmlFor={`${platform}-${type}`} className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 h-full hover:bg-accent/20 hover:text-accent-foreground [&:has([data-state=checked])]:border-accent [&:has([data-state=checked])]:shadow-inner [&:has([data-state=checked])]:bg-accent/10 cursor-pointer transition-all duration-200">
                            <service.icon className="mb-3 h-6 w-6" />
                            <span className="font-semibold capitalize">{service.label}</span>
                            </Label>
                        </div>
                        )
                    })}
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label htmlFor="link" className="text-base font-medium">2. Add Link</Label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input id="link" value={link} onChange={(e) => setLink(e.target.value)} placeholder={`https://www.${platform}.com/your-profile`} className="pl-10 bg-background/50 focus:bg-background" />
                </div>
              </div>
              
              <div className="space-y-3">
                <Label className="text-base font-medium">3. Select Quantity</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[quantity]}
                    onValueChange={(value) => setQuantity(value[0])}
                    min={currentService.min}
                    max={currentService.max}
                    step={currentService.step}
                  />
                  <Input
                    type="number"
                    value={quantity.toLocaleString()}
                    onChange={(e) => setQuantity(Math.max(currentService.min, Number(e.target.value.replace(/,/g, ''))))}
                    min={currentService.min}
                    max={currentService.max}
                    className="w-32 text-center font-bold bg-background/50 focus:bg-background"
                  />
                </div>
                <div className="text-xs text-muted-foreground flex justify-between">
                    <span>Min: {currentService.min.toLocaleString()}</span>
                    <span>Max: {currentService.max.toLocaleString()}</span>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
      <CardFooter className="bg-card/50 p-6 flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="text-center sm:text-left">
            <p className="text-sm text-muted-foreground">Total Cost</p>
            <p className="text-3xl font-bold font-headline text-accent">${totalCost.toFixed(2)}</p>
        </div>
        <Button size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90" onClick={handleOrder}>
          <ShoppingCart className="mr-2 h-5 w-5" />
          Place Order
        </Button>
      </CardFooter>
    </Card>
  );
}

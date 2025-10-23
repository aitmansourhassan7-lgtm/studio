"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { useAuth, useUser, useFirestore } from "@/firebase"
import { updateProfile, updateEmail, reauthenticateWithCredential, EmailAuthProvider, updatePassword } from "firebase/auth"
import { doc } from 'firebase/firestore'
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates"
import { Skeleton } from "../ui/skeleton"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"


const profileFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

const passwordFormSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(6, "New password must be at least 6 characters."),
});

type PasswordFormValues = z.infer<typeof passwordFormSchema>;


export function AccountForm({ userData, isLoading }: { userData: any, isLoading: boolean }) {
  const { toast } = useToast()
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const [isSaving, setIsSaving] = useState(false);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    values: {
        name: userData?.name || '',
        email: userData?.email || '',
    },
    mode: "onChange",
  })

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    mode: "onChange"
  });

  async function onSubmit(data: ProfileFormValues) {
    if (!user) return;
    setIsSaving(true);
    
    const userDocRef = doc(firestore, 'customers', user.uid);
    updateDocumentNonBlocking(userDocRef, { name: data.name, email: data.email })
        .then(async () => {
            if (data.name !== user.displayName) {
                await updateProfile(user, { displayName: data.name });
            }
            if (data.email !== user.email) {
                // This is a sensitive operation, handle with care and specific error messages
                try {
                    await updateEmail(user, data.email);
                } catch (emailError: any) {
                     toast({
                        variant: "destructive",
                        title: "Email Update Failed",
                        description: "Changing your email requires you to recently log in. Please log out and log back in to change your email.",
                    });
                    // Revert email in form if update fails
                    form.setValue('email', user.email || '');
                    return; // Stop execution
                }
            }
            toast({
                title: "Profile updated",
                description: "Your profile has been updated successfully.",
            });
        })
        .catch((error) => {
            // Firestore permission error is handled globally
             toast({
                variant: "destructive",
                title: "Update Failed",
                description: "Could not update your profile in the database.",
            });
        })
        .finally(() => {
            setIsSaving(false);
        });
  }

  async function onPasswordSubmit(data: PasswordFormValues) {
    if (!user || !user.email) return;
    setIsPasswordSaving(true);
    
    try {
        const credential = EmailAuthProvider.credential(user.email, data.currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, data.newPassword);
        
        toast({
            title: "Password Updated",
            description: "Your password has been changed successfully.",
        });
        passwordForm.reset({currentPassword: '', newPassword: ''});
        setDialogOpen(false);

    } catch (error: any) {
        console.error(error);
        toast({
            variant: "destructive",
            title: "Password Change Failed",
            description: error.code === 'auth/wrong-password' ? 'The current password you entered is incorrect.' : 'An error occurred. Please try again.',
        });
    } finally {
        setIsPasswordSaving(false);
    }
  }

  if (isLoading) {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-10 w-24" />
        </div>
    )
  }


  return (
    <div className="space-y-6">
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                    <Input placeholder="Your name" {...field} />
                </FormControl>
                <FormDescription>
                    This is the name that will be displayed on your profile.
                </FormDescription>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                    <Input placeholder="your@email.com" {...field} />
                </FormControl>
                <FormDescription>
                    Your email address.
                </FormDescription>
                <FormMessage />
                </FormItem>
            )}
            />
            <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Update profile"}
            </Button>
        </form>
        </Form>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">Change Password</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                <DialogTitle>Change Password</DialogTitle>
                <DialogDescription>
                    Enter your current password and a new password.
                </DialogDescription>
                </DialogHeader>
                <Form {...passwordForm}>
                    <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                        <FormField
                            control={passwordForm.control}
                            name="currentPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Current Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={passwordForm.control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>New Password</FormLabel>
                                    <FormControl>
                                        <Input type="password" {...field} />
                                    </FormControl>
                                    <FormMessage />
                               
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" disabled={isPasswordSaving}>
                                {isPasswordSaving ? "Saving..." : "Change Password"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  )
}

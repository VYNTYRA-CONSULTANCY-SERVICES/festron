
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { events as initialEvents, type Event } from "@/lib/data";

const formSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }),
  location: z.string().min(3, { message: "Location is required." }),
  date: z.date({ required_error: "A date for the event is required." }),
  imageUrl: z.string().url({ message: "Please enter a valid image URL." }),
  imageHint: z.string().max(30, { message: "Hint cannot be more than 30 characters."}).optional(),
  qrCodeUrl: z.string().optional(),
  paymentType: z.enum(["free", "paid"], { required_error: "You need to select a payment type." }),
  price: z.string().optional(),
}).refine(data => {
    if (data.paymentType === 'paid') {
        return data.price && !isNaN(parseFloat(data.price)) && parseFloat(data.price) > 0;
    }
    return true;
}, {
    message: "Price must be a positive number for paid events.",
    path: ["price"],
}).refine(data => {
    if (data.paymentType === 'paid') {
        return data.qrCodeUrl && (data.qrCodeUrl.startsWith('data:image') || data.qrCodeUrl.startsWith('http'));
    }
    return true;
}, {
    message: "A valid QR code image URL or upload is required for paid events.",
    path: ["qrCodeUrl"],
});

type EventCreationFormProps = {
  eventToEdit?: Event | null;
};

export default function EventCreationForm({ eventToEdit }: EventCreationFormProps) {
    const { toast } = useToast();
    const router = useRouter();
    const [qrPreview, setQrPreview] = useState<string | null>(eventToEdit?.qrCodeUrl || null);

    const isEditMode = !!eventToEdit;

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            description: "",
            location: "",
            imageUrl: "",
            imageHint: "",
            paymentType: "free",
            price: "",
            qrCodeUrl: "",
        },
    });

    useEffect(() => {
        if (eventToEdit) {
            form.reset({
                title: eventToEdit.title,
                description: eventToEdit.description,
                location: eventToEdit.location,
                date: new Date(eventToEdit.date),
                imageUrl: eventToEdit.imageUrl,
                imageHint: eventToEdit.imageHint,
                paymentType: eventToEdit.isFree ? "free" : "paid",
                price: eventToEdit.price?.toString() || "",
                qrCodeUrl: eventToEdit.qrCodeUrl || "",
            });
            if (eventToEdit.qrCodeUrl) {
                setQrPreview(eventToEdit.qrCodeUrl);
            }
        }
    }, [eventToEdit, form]);
    
    function onSubmit(values: z.infer<typeof formSchema>) {
        const storedEventsString = localStorage.getItem('events');
        let storedEvents: Event[] = storedEventsString ? JSON.parse(storedEventsString) : [];
        const allEvents = mergeEvents(initialEvents, storedEvents);
        
        if (isEditMode && eventToEdit) {
            const updatedEvent: Event = {
                ...eventToEdit,
                title: values.title,
                description: values.description,
                location: values.location,
                date: values.date.toISOString(),
                imageUrl: values.imageUrl,
                imageHint: values.imageHint || 'event image',
                isFree: values.paymentType === 'free',
                price: values.paymentType === 'paid' && values.price ? parseFloat(values.price) : undefined,
                qrCodeUrl: values.qrCodeUrl,
            };

            const eventIndex = storedEvents.findIndex(event => event.id === eventToEdit.id);
            if (eventIndex > -1) {
              storedEvents[eventIndex] = updatedEvent;
            } else {
              // If it was a hardcoded event not in local storage, add it.
              storedEvents.push(updatedEvent);
            }
            
             toast({
                title: "Event Updated!",
                description: `The event "${values.title}" has been successfully updated.`,
            });
        } else {
            const newEvent: Event = {
                id: new Date().getTime().toString(),
                title: values.title,
                description: values.description,
                location: values.location,
                date: values.date.toISOString(),
                imageUrl: values.imageUrl,
                imageHint: values.imageHint || 'event image',
                isFree: values.paymentType === 'free',
                price: values.paymentType === 'paid' && values.price ? parseFloat(values.price) : undefined,
                qrCodeUrl: values.qrCodeUrl,
                category: 'Cultural', // Default category
            };
            storedEvents = [...storedEvents, newEvent];
             toast({
                title: "Event Created!",
                description: `The event "${values.title}" has been successfully created.`,
            });
        }

        localStorage.setItem('events', JSON.stringify(storedEvents));
        router.push('/admin');
    }

    const mergeEvents = (initial: Event[], stored: Event[]): Event[] => {
      const eventMap = new Map<string, Event>();
      initial.forEach(event => eventMap.set(event.id, event));
      stored.forEach(event => eventMap.set(event.id, event));
      return Array.from(eventMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    };

    const handleQrCodeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                form.setValue("qrCodeUrl", dataUrl, { shouldValidate: true });
                setQrPreview(dataUrl);
            };
            reader.readAsDataURL(file);
        }
    };

    const paymentType = form.watch("paymentType");

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Event Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Annual Tech Summit" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Event Description</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Describe the event in detail..." className="min-h-[120px]" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Location</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Main Auditorium" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                            <FormItem className="flex flex-col mt-2">
                            <FormLabel>Event Date</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant={"outline"}
                                    className={cn(
                                        "pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    >
                                    {field.value ? (
                                        format(field.value, "PPP")
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                                    initialFocus
                                />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Image URL</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://example.com/image.jpg" {...field} />
                                </FormControl>
                                <FormDescription>Provide a direct link to the event image.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="imageHint"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Image AI Hint</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. 'tech conference'" {...field} />
                                </FormControl>
                                <FormDescription>A hint for AI to find a relevant image. Max 2 words.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                
                <FormField
                    control={form.control}
                    name="paymentType"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                            <FormLabel>Payment</FormLabel>
                            <FormControl>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center gap-8">
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value="free" />
                                        </FormControl>
                                        <FormLabel className="font-normal">Free Event</FormLabel>
                                    </FormItem>
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value="paid" />
                                        </FormControl>
                                        <FormLabel className="font-normal">Paid Event</FormLabel>
                                    </FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                {paymentType === 'paid' && (
                    <div className="space-y-8 rounded-md border p-4">
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ticket Price (₹)</FormLabel>
                                    <FormControl>
                                        <Input type="number" step="1" placeholder="500" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="qrCodeUrl"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Payment QR Code</FormLabel>
                                    <FormControl>
                                        <Input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleQrCodeUpload} className="pt-2"/>
                                    </FormControl>
                                    <FormDescription>Upload the QR code image for payment.</FormDescription>
                                    {qrPreview && (
                                        <div className="mt-4">
                                            <p className="text-sm font-medium mb-2">QR Code Preview:</p>
                                            <img src={qrPreview} alt="QR Code Preview" className="h-32 w-32 object-contain border rounded-md" />
                                        </div>
                                    )}
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                )}
                <Button type="submit">{isEditMode ? 'Update Event' : 'Create Event'}</Button>
            </form>
        </Form>
    )
}

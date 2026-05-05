import EventCreationForm from "@/components/EventCreationForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CreateEventPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight font-headline">Create New Event</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Event Details</CardTitle>
                    <CardDescription>Fill out the form below to create a new event for the users.</CardDescription>
                </CardHeader>
                <CardContent>
                    <EventCreationForm />
                </CardContent>
            </Card>
        </div>
    );
}

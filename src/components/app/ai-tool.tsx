"use client";

import { useFormState } from "react-dom";
import { useFormStatus } from "react-dom";
import { Sparkles, Wand2 } from "lucide-react";
import { generateTikTokIdeas } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "../ui/skeleton";

type Idea = {
  title: string;
  description: string;
};

type InitialState = {
  ideas: Idea[];
  error: string | null;
};

const initialState: InitialState = {
  ideas: [],
  error: null,
};


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto bg-accent hover:bg-accent/90">
      <Sparkles className="mr-2 h-4 w-4" />
      {pending ? "Generating..." : "Generate Ideas"}
    </Button>
  );
}

function FormContent({ state }: { state: InitialState }) {
    const { pending } = useFormStatus();

    return (
        <div className="space-y-4">
            <Textarea
                name="topic"
                placeholder="e.g., 'sustainable fashion', 'home cooking', 'day trading for beginners'"
                className="min-h-[100px] bg-background/50 focus:bg-background"
                required
            />
            <SubmitButton />

            <div className="mt-6">
                {pending && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(3)].map((_, i) => (
                            <Card key={i} className="bg-background/50">
                                <CardHeader>
                                    <Skeleton className="h-5 w-3/4" />
                                    <Skeleton className="h-10 w-full mt-2" />
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                )}

                {state.error && !pending && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertTitle>Oops!</AlertTitle>
                    <AlertDescription>{state.error}</AlertDescription>
                  </Alert>
                )}

                {!pending && state.ideas && state.ideas.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {state.ideas.map((idea, index) => (
                      <Card key={index} className="bg-background/50 flex flex-col">
                        <CardHeader className="flex-grow">
                          <CardTitle className="text-lg font-headline">{idea.title}</CardTitle>
                          <CardDescription className="pt-2">{idea.description}</CardDescription>
                        </CardHeader>
                      </Card>
                    ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export function AITool() {
  const [state, formAction] = useFormState(generateTikTokIdeas, initialState);

  return (
    <Card className="bg-card/50 border-accent/20">
      <CardHeader className="text-center">
        <div className="inline-block p-3 mx-auto bg-accent/10 rounded-lg border border-accent/20">
            <Wand2 className="w-6 h-6 text-accent" />
        </div>
        <CardTitle className="font-headline text-3xl">AI Content Spark</CardTitle>
        <CardDescription>Stuck? Enter a topic and get viral TikTok ideas in seconds.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction}>
          <FormContent state={state} />
        </form>
      </CardContent>
    </Card>
  );
}

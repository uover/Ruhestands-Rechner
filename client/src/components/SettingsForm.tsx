import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CalendarIcon, Calculator } from "lucide-react";

const formSchema = z.object({
  birthDate: z.string().refine((date) => new Date(date).toString() !== 'Invalid Date', {
    message: "Bitte geben Sie ein gültiges Datum ein.",
  }),
});

interface SettingsFormProps {
  onSave: (date: Date) => void;
  initialDate?: Date;
}

export function SettingsForm({ onSave, initialDate }: SettingsFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      birthDate: initialDate ? initialDate.toISOString().split('T')[0] : "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const date = new Date(values.birthDate);
    onSave(date);
  }

  return (
    <Card className="w-full bg-card/50 backdrop-blur-sm border-white/10 shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Calculator className="w-5 h-5 text-primary" />
          Rentenbeginn berechnen
        </CardTitle>
        <CardDescription>
          Geben Sie Ihr Geburtsdatum ein, um Ihr gesetzliches Renteneintrittsalter zu ermitteln.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="birthDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Geburtsdatum</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        type="date" 
                        {...field} 
                        className="pl-10 bg-background/50 border-white/10 focus:border-primary transition-colors"
                      />
                      <CalendarIcon className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button 
              type="submit" 
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Berechnen & Timer starten
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

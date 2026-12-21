"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const profileSchema = z.object({
  fullName: z.string().min(2, "Full name must have at least 2 characters."),
  role: z.string(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function FormDemo() {
  const [submittedName, setSubmittedName] = React.useState("");

  const form = useForm<ProfileFormValues>({
    defaultValues: { fullName: "", role: "Developer" },
    resolver: zodResolver(profileSchema),
    mode: "onSubmit",
    shouldFocusError: true,
  });

  const onSubmit = (values: ProfileFormValues) => {
    setSubmittedName(values.fullName);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>React Hook Form + Zod</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground text-sm">
          Minimal validated form: one controlled input, a single-choice option
          set and a submit button.
        </p>

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div className="space-y-4">
            <Controller
              name="fullName"
              control={form.control}
              render={({ field }) => (
                <div className="space-y-2">
                  <Label htmlFor="demo-fullname">Full name</Label>
                  <Input
                    id="demo-fullname"
                    aria-invalid={!!form.formState.errors.fullName}
                    value={field.value}
                    onChange={field.onChange}
                  />
                </div>
              )}
            />

            <Controller
              name="role"
              control={form.control}
              render={({ field }) => (
                <div className="space-y-2">
                  <Label id="demo-role-label">Role</Label>
                  <ToggleGroup
                    value={[field.value]}
                    onValueChange={(groupValue) =>
                      field.onChange(groupValue[0] ?? "Developer")
                    }
                    variant="outline"
                    size="sm"
                    spacing={0}
                    disabled={form.formState.isSubmitting}
                  >
                    <ToggleGroupItem value="Developer">
                      Developer
                    </ToggleGroupItem>
                    <ToggleGroupItem value="Designer">Designer</ToggleGroupItem>
                    <ToggleGroupItem value="Manager">Manager</ToggleGroupItem>
                  </ToggleGroup>
                </div>
              )}
            />
          </div>

          {submittedName ? (
            <p className="text-muted-foreground text-sm" aria-live="polite">
              Last submitted name: {submittedName}
            </p>
          ) : null}

          <Button type="submit" disabled={form.formState.isSubmitting}>
            Save profile
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

"use client";

import { Controller, type Control } from "react-hook-form";
import { MDBInput } from "@/components/ui/MDBInput";
import { MDBSelect } from "@/components/ui/MDBComponents";
import { MDBTextarea } from "@/components/ui/MDBComponents";
import { MDBCheckbox } from "@/components/ui/MDBComponents";
import { MDBCard, MDBCardHeader } from "@/components/ui/MDBCard";
import type { CustomerFormSchema, FormField, FormSection } from "@/types";

interface DynamicFormRendererProps {
  schema: CustomerFormSchema;
  control: Control<{ formData: Record<string, unknown> }>;
  disabled?: boolean;
  prefix?: string;
}

function DynamicField({
  field,
  control,
  disabled,
  prefix = "formData",
}: {
  field: FormField;
  control: Control<{ formData: Record<string, unknown> }>;
  disabled?: boolean;
  prefix?: string;
}) {
  const name = `${prefix}.${field.id}` as `formData.${string}`;

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={field.defaultValue ?? ""}
      render={({ field: f, fieldState }) => {
        switch (field.type) {
          case "select":
            return (
              <MDBSelect
                id={field.id}
                label={field.label}
                isRequired={field.required}
                error={fieldState.error?.message}
                disabled={disabled}
                placeholder={field.placeholder ?? "Selecteer..."}
                value={String(f.value ?? "")}
                onChange={f.onChange}
                onBlur={f.onBlur}
              >
                {field.options?.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </MDBSelect>
            );

          case "checkbox":
            return (
              <MDBCheckbox
                id={field.id}
                label={field.label}
                checked={Boolean(f.value)}
                onChange={f.onChange}
                onBlur={f.onBlur}
                disabled={disabled}
                description={field.helpText}
              />
            );

          case "textarea":
            return (
              <MDBTextarea
                id={field.id}
                label={field.label}
                isRequired={field.required}
                placeholder={field.placeholder}
                hint={field.helpText}
                error={fieldState.error?.message}
                disabled={disabled}
                rows={3}
                value={String(f.value ?? "")}
                onChange={f.onChange}
                onBlur={f.onBlur}
              />
            );

          case "number":
            return (
              <MDBInput
                id={field.id}
                type="number"
                label={field.label}
                isRequired={field.required}
                placeholder={field.placeholder}
                hint={field.helpText}
                error={fieldState.error?.message}
                disabled={disabled}
                value={String(f.value ?? "")}
                onChange={f.onChange}
                onBlur={f.onBlur}
              />
            );

          case "date":
            return (
              <MDBInput
                id={field.id}
                type="date"
                label={field.label}
                isRequired={field.required}
                error={fieldState.error?.message}
                disabled={disabled}
                value={String(f.value ?? "")}
                onChange={f.onChange}
                onBlur={f.onBlur}
              />
            );

          case "email":
            return (
              <MDBInput
                id={field.id}
                type="email"
                label={field.label}
                isRequired={field.required}
                placeholder={field.placeholder ?? "naam@bedrijf.nl"}
                error={fieldState.error?.message}
                disabled={disabled}
                value={String(f.value ?? "")}
                onChange={f.onChange}
                onBlur={f.onBlur}
              />
            );

          case "phone":
            return (
              <MDBInput
                id={field.id}
                type="tel"
                label={field.label}
                isRequired={field.required}
                placeholder={field.placeholder ?? "+31 6 00000000"}
                error={fieldState.error?.message}
                disabled={disabled}
                value={String(f.value ?? "")}
                onChange={f.onChange}
                onBlur={f.onBlur}
              />
            );

          default:
            return (
              <MDBInput
                id={field.id}
                type="text"
                label={field.label}
                isRequired={field.required}
                placeholder={field.placeholder}
                hint={field.helpText}
                error={fieldState.error?.message}
                disabled={disabled}
                value={String(f.value ?? "")}
                onChange={f.onChange}
                onBlur={f.onBlur}
              />
            );
        }
      }}
    />
  );
}

function DynamicSection({
  section,
  control,
  disabled,
  prefix,
}: {
  section: FormSection;
  control: Control<{ formData: Record<string, unknown> }>;
  disabled?: boolean;
  prefix?: string;
}) {
  // Split into checkbox fields (full width) vs others (grid)
  const checkboxFields = section.fields.filter((f) => f.type === "checkbox");
  const regularFields = section.fields.filter((f) => f.type !== "checkbox");

  return (
    <MDBCard padding="md">
      <MDBCardHeader
        title={section.title}
        description={section.description}
        border
      />
      <div className="space-y-4">
        {regularFields.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {regularFields.map((field) => (
              <div
                key={field.id}
                className={
                  field.type === "textarea" ? "sm:col-span-2" : ""
                }
              >
                <DynamicField
                  field={field}
                  control={control}
                  disabled={disabled}
                  prefix={prefix}
                />
              </div>
            ))}
          </div>
        )}
        {checkboxFields.length > 0 && (
          <div className="space-y-3">
            {checkboxFields.map((field) => (
              <DynamicField
                key={field.id}
                field={field}
                control={control}
                disabled={disabled}
                prefix={prefix}
              />
            ))}
          </div>
        )}
      </div>
    </MDBCard>
  );
}

export function DynamicFormRenderer({
  schema,
  control,
  disabled = false,
  prefix = "formData",
}: DynamicFormRendererProps) {
  if (!schema?.sections?.length) return null;

  return (
    <div className="space-y-4">
      {schema.sections.map((section) => (
        <DynamicSection
          key={section.id}
          section={section}
          control={control}
          disabled={disabled}
          prefix={prefix}
        />
      ))}
    </div>
  );
}

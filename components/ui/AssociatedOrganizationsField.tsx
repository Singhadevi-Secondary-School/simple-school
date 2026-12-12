"use client";

import type { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import type { TInput } from "@/configuration/contents";
import { SCHOOL_ORGANIZATION_ID } from "@/configuration/organizations";
import { Identifier, useConfig } from "@/hooks/useConfig";

export default function AssociatedOrganizationsField({
  control,
  index,
}: {
  control: Control<TInput>;
  index: number;
}) {
  const { config, isLoadingConfig } = useConfig(Identifier.Organizations);
  const organizations = [...(config?.organizations || [])].sort(
    (left, right) =>
      Number(right.id === SCHOOL_ORGANIZATION_ID) -
      Number(left.id === SCHOOL_ORGANIZATION_ID),
  );

  return (
    <Controller
      control={control}
      name={`list.${index}.associatedOrganisationIds`}
      render={({ field, fieldState: { error } }) => (
        <div className="grid gap-2">
          <div>
            <Label>Related organisations</Label>
            <p className="text-xs text-muted-foreground">
              Select at least one organisation associated with this item.
            </p>
          </div>
          {isLoadingConfig ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Spinner />
              Loading organisations...
            </div>
          ) : (
            <div className="grid max-h-48 gap-2 overflow-y-auto rounded-lg border p-3 sm:grid-cols-2">
              {organizations.map((organization) => (
                <div
                  key={organization.id}
                  className="flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/50"
                >
                  <Checkbox
                    id={`associated-organization-${index}-${organization.id}`}
                    checked={(field.value || []).includes(organization.id)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked
                          ? [...(field.value || []), organization.id]
                          : (field.value || []).filter(
                              (id) => id !== organization.id,
                            ),
                      )
                    }
                  />
                  <label
                    htmlFor={`associated-organization-${index}-${organization.id}`}
                    className="cursor-pointer text-sm font-medium"
                  >
                    {organization.name}
                  </label>
                </div>
              ))}
              {organizations.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No organisations available.
                </p>
              )}
            </div>
          )}
          {error && <small className="text-destructive">{error.message}</small>}
        </div>
      )}
    />
  );
}

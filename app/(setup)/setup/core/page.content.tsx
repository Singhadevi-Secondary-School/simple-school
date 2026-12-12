"use client";

import { Controller } from "react-hook-form";
import { toast } from "sonner";
import { ArrayInput } from "@/components/ui/ArrayInput";
import { Button } from "@/components/ui/button";
import ConfigurationFormWrapper from "@/components/ui/ConfigurationFormWrapper";
import { FileUrl } from "@/components/ui/FileUrl";
import FullScreenMessage from "@/components/ui/FullScreenMessage";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SmartLink from "@/components/ui/SmartLink";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { defaultValues, schema, type TOutput } from "@/configuration/core";
import { SCHOOL_ORGANIZATION_ID } from "@/configuration/organizations";
import { Identifier, useConfig } from "@/hooks/useConfig";
import { useConfigurationForm } from "@/hooks/useConfigurationForm";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

export default function PageContent({
  templates,
  templatesWithAboutPages,
}: {
  templates: string[];
  templatesWithAboutPages: string[];
}) {
  const {
    isLoadingConfig,
    saveConfig,
    isSavingConfig,
    form,
    control,
    handleSubmit,
    formValues,
    hasChanges,
  } = useConfigurationForm(Identifier.Core, schema, defaultValues);

  const {
    config: organizationsConfig,
    isLoadingConfig: isLoadingOrganizations,
    isSavingConfig: isSavingOrganizations,
    saveConfig: saveOrganizationsConfig,
  } = useConfig(Identifier.Organizations);

  const isSaving = isSavingConfig || isSavingOrganizations;

  async function save(values: TOutput) {
    if (!organizationsConfig) {
      toast.error("Could not load organizations. Please reload and try again.");
      return;
    }

    await saveConfig(values);
    await saveOrganizationsConfig({
      organizations: [
        ...organizationsConfig.organizations.filter(
          (organization) =>
            organization.id !== SCHOOL_ORGANIZATION_ID &&
            organization.type !== "School",
        ),
        {
          id: SCHOOL_ORGANIZATION_ID,
          slugs: [{ isActive: true, slug: SCHOOL_ORGANIZATION_ID }],
          name: values.schoolName,
          type: "School",
          ...(values.logo ? { logo: values.logo } : {}),
        },
      ],
    });
  }

  if (isLoadingConfig || isLoadingOrganizations) {
    return (
      <FullScreenMessage>
        <Spinner className={"size-10"} />
      </FullScreenMessage>
    );
  }

  return (
    <ConfigurationFormWrapper
      className={styles.page}
      title={"Core Configuration"}
      config={formValues}
      form={form}
    >
      <form
        onSubmit={handleSubmit(save)}
        className={cn(styles.form, "grid gap-6 max-w-3xl")}
      >
        <Controller
          control={control}
          name={"logoIcon"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"logoIcon"}>Logo Icon</Label>
              <FileUrl
                {...field}
                id={"logoIcon"}
                placeholder={"https://example.com/logo-icon.ico"}
                className={cn("w-full", error && "border-destructive")}
              />
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name={"schoolName"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"schoolName"}>School Name</Label>
              <Input
                {...field}
                id={"schoolName"}
                placeholder={"My School"}
                className={cn("w-full", error && "border-destructive")}
              />
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name={"location"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"location"}>Location</Label>
              <Input
                {...field}
                id={"location"}
                placeholder={"Jhamsikhel, Lalitpur · Nepal"}
                className={cn("w-full", error && "border-destructive")}
              />
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name={"logo"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"logo"}>Logo</Label>
              <FileUrl
                {...field}
                id={"logo"}
                placeholder={"https://example.com/logo.png"}
                className={cn("w-full", error && "border-destructive")}
              />
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name={"seoDescription"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"seoDescription"}>SEO Description</Label>
              <Textarea
                {...field}
                id={"seoDescription"}
                placeholder={"A brief description of your website"}
                className={cn("w-full", error && "border-destructive")}
              />
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name={"seoKeywords"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"seoKeywords"}>SEO Keywords</Label>
              <ArrayInput
                {...field}
                id={"seoKeywords"}
                placeholder={"Type a keyword and press Enter"}
                className={cn("w-full", error && "border-destructive")}
              />
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name={"daysToShowNoticePopupFor"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"daysToShowNoticePopupFor"}>
                Days to Show Notice Popups For
              </Label>
              <Input
                {...field}
                id={"daysToShowNoticePopupFor"}
                type="number"
                min={0}
                step={1}
                aria-describedby="daysToShowNoticePopupFor-description"
                onChange={(event) =>
                  field.onChange(event.currentTarget.valueAsNumber)
                }
                className={cn("w-full", error && "border-destructive")}
              />
              <p
                id="daysToShowNoticePopupFor-description"
                className="text-sm text-muted-foreground"
              >
                Set to 0 to disable notice popups.
              </p>
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
            </div>
          )}
        />

        <Controller
          control={control}
          name={"template"}
          render={({ field, fieldState: { error } }) => (
            <div className={"grid gap-2"}>
              <Label htmlFor={"template"}>Template</Label>
              <Select
                value={field.value || "default"}
                onValueChange={field.onChange}
                defaultValue={"default"}
              >
                <SelectTrigger
                  id={"template"}
                  className={cn("w-full", error && "border-destructive")}
                >
                  <SelectValue placeholder={"Select a template"} />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template} value={template}>
                      {template}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {error && (
                <small className={"text-destructive"}>{error.message}</small>
              )}
              {field.value && templatesWithAboutPages.includes(field.value) && (
                <SmartLink
                  href={`/setup/template/${field.value}/about.html`}
                  target={"_blank"}
                  className={"text-primary underline hover:text-primary/80"}
                  aria-label={`Read about the ${field.value} template`}
                >
                  Read about this template.
                </SmartLink>
              )}
            </div>
          )}
        />

        <div className={"flex justify-end"}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger type="button" disabled={isSaving || !hasChanges}>
                <Button
                  type={"submit"}
                  size={"sm"}
                  variant={"outline"}
                  className={
                    "cursor-pointer mt-2 bg-primary text-secondary hover:-translate-y-px"
                  }
                  disabled={isSaving || !hasChanges}
                >
                  {isSaving ? <Spinner /> : "Save"}
                </Button>
              </TooltipTrigger>
              {!hasChanges && !isSaving && (
                <TooltipContent>No changes to save</TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </form>
    </ConfigurationFormWrapper>
  );
}

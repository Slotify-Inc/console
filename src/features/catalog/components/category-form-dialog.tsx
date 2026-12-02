import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useSaveCategory } from "@/features/catalog/hooks/use-save-category";
import { categoryFormSchema } from "@/features/catalog/schemas/catalog.schema";
import type { ServiceCategory } from "@/features/catalog/types/catalog.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(categoryFormSchema));

type CategoryFormDialogProps = {
  businessId: string;
  category?: ServiceCategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CategoryFormDialog({
  businessId,
  category,
  open,
  onOpenChange,
}: CategoryFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-sm max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-closed:zoom-out-100">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">
            {category ? "Renommer la catégorie" : "Nouvelle catégorie"}
          </DialogTitle>
          <DialogDescription>
            Les catégories regroupent les prestations sur la page de réservation.
          </DialogDescription>
        </DialogHeader>
        <CategoryForm
          businessId={businessId}
          category={category}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({
  businessId,
  category,
  onDone,
}: {
  businessId: string;
  category?: ServiceCategory;
  onDone: () => void;
}) {
  const saveCategory = useSaveCategory(businessId, category?.id);
  const form = useForm({ resolver, defaultValues: { name: category?.name ?? "" } });

  const onSubmit = form.handleSubmit((input) =>
    saveCategory.mutate(input, {
      onSuccess: (saved) => {
        toast.success(category ? "Catégorie renommée" : "Catégorie créée", {
          description: saved.name,
        });
        onDone();
      },
      onError: (error) => {
        if (isApiError(error, 409))
          form.setError(
            "name",
            { message: "Une catégorie porte déjà ce nom" },
            { shouldFocus: true },
          );
      },
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Nom</FieldLabel>
              <Input
                {...field}
                id={field.name}
                autoComplete="off"
                maxLength={100}
                placeholder="Nom de la catégorie"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {saveCategory.isError && !isApiError(saveCategory.error, 409) && (
          <FieldError>{getErrorMessage(saveCategory.error)}</FieldError>
        )}
      </FieldGroup>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={saveCategory.isPending}>
          {saveCategory.isPending ? "Enregistrement…" : category ? "Renommer" : "Créer"}
        </Button>
      </DialogFooter>
    </form>
  );
}

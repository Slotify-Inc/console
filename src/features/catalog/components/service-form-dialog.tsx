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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DeleteServiceDialog } from "@/features/catalog/components/delete-service-dialog";
import { useSaveService } from "@/features/catalog/hooks/use-save-service";
import { serviceFormSchema } from "@/features/catalog/schemas/catalog.schema";
import type { Service, ServiceCategory } from "@/features/catalog/types/catalog.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";
import { formatDuration } from "@/lib/utils/format";

const resolver = standardSchemaResolver(Schema.toStandardSchemaV1(serviceFormSchema));

const NO_CATEGORY = "none";

const DURATIONS = Array.from({ length: 96 }, (_, i) => {
  const minutes = (i + 1) * 5;
  return { value: String(minutes), label: formatDuration(minutes) };
});

const toPriceInput = (cents: number) =>
  cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2).replace(".", ",");

const toCents = (price: string) => Math.round(Number(price.replace(",", ".")) * 100);

type ServiceFormDialogProps = {
  businessId: string;
  categories: readonly ServiceCategory[];
  service?: Service;
  categoryId?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ServiceFormDialog({
  open,
  onOpenChange,
  service,
  ...props
}: ServiceFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-w-md max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 max-sm:data-closed:slide-out-to-bottom-10 max-sm:data-closed:zoom-out-100">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">
            {service ? "Modifier la prestation" : "Nouvelle prestation"}
          </DialogTitle>
          <DialogDescription>
            {service ? service.name : "Elle sera ajoutée à la fin de sa catégorie."}
          </DialogDescription>
        </DialogHeader>
        <ServiceForm service={service} onDone={() => onOpenChange(false)} {...props} />
      </DialogContent>
    </Dialog>
  );
}

type ServiceFormProps = Omit<ServiceFormDialogProps, "open" | "onOpenChange"> & {
  onDone: () => void;
};

function ServiceForm({ businessId, categories, service, categoryId, onDone }: ServiceFormProps) {
  const saveService = useSaveService(businessId, service?.id);
  const form = useForm({
    resolver,
    defaultValues: {
      name: service?.name ?? "",
      categoryId: service ? service.categoryId : (categoryId ?? null),
      durationMinutes: service?.durationMinutes ?? 30,
      price: service ? toPriceInput(service.priceCents) : "",
      description: service?.description ?? "",
      visible: service?.visible ?? true,
      bookable: service?.bookable ?? true,
    },
  });

  const categoryItems = [
    { value: NO_CATEGORY, label: "Sans catégorie" },
    ...categories.map(({ id, name }) => ({ value: id, label: name })),
  ];

  const onSubmit = form.handleSubmit(({ price, ...values }) =>
    saveService.mutate(
      { ...values, priceCents: toCents(price) },
      {
        onSuccess: (saved) => {
          toast.success(service ? "Prestation modifiée" : "Prestation créée", {
            description: saved.name,
          });
          onDone();
        },
        onError: (error) => {
          if (isApiError(error, 404) && error.code === "ServiceCategoryNotFoundError")
            form.setError("categoryId", { message: "Cette catégorie n'existe plus" });
        },
      },
    ),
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
                placeholder="Nom de la prestation"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="categoryId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Catégorie</FieldLabel>
              <Select
                items={categoryItems}
                value={field.value ?? NO_CATEGORY}
                onValueChange={(value) => field.onChange(value === NO_CATEGORY ? null : value)}
              >
                <SelectTrigger id={field.name} className="w-full" aria-invalid={fieldState.invalid}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} align="start">
                  {categoryItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="durationMinutes"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor={field.name}>Durée</FieldLabel>
                <Select
                  items={DURATIONS}
                  value={String(field.value)}
                  onValueChange={(value) => value && field.onChange(Number(value))}
                >
                  <SelectTrigger id={field.name} className="w-full font-mono tabular-nums">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false} align="start" className="max-h-64">
                    {DURATIONS.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        className="font-mono tabular-nums"
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <Controller
            name="price"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Prix</FieldLabel>
                <div className="relative">
                  <Input
                    {...field}
                    id={field.name}
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0"
                    className="pr-8 font-mono tabular-nums"
                    aria-invalid={fieldState.invalid}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
                  >
                    €
                  </span>
                </div>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Description</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                rows={3}
                maxLength={500}
                className="max-h-48"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : (
                <FieldDescription className="text-right tabular-nums">
                  {field.value.length} / 500
                </FieldDescription>
              )}
            </Field>
          )}
        />
        <Controller
          name="visible"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Switch
                id={field.name}
                className="data-checked:bg-foreground"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
              <FieldLabel htmlFor={field.name}>Visible par les clients</FieldLabel>
            </Field>
          )}
        />
        <Controller
          name="bookable"
          control={form.control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Switch
                id={field.name}
                className="data-checked:bg-foreground"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
              <FieldContent>
                <FieldLabel htmlFor={field.name}>Réservable par les clients</FieldLabel>
                <FieldDescription>Sinon, elle se réserve en contactant le salon.</FieldDescription>
              </FieldContent>
            </Field>
          )}
        />
        {saveService.isError && !form.formState.errors.categoryId && (
          <FieldError>{getErrorMessage(saveService.error)}</FieldError>
        )}
      </FieldGroup>
      <DialogFooter>
        {service && (
          <DeleteServiceDialog businessId={businessId} service={service} onDeleted={onDone} />
        )}
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={saveService.isPending}>
          {saveService.isPending ? "Enregistrement…" : service ? "Enregistrer" : "Créer"}
        </Button>
      </DialogFooter>
    </form>
  );
}

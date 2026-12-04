import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Schema } from "effect";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import {
  SHEET_DIALOG,
  SHEET_DIALOG_BODY,
  SHEET_DIALOG_FORM,
} from "@/components/common/sheet-dialog";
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { TimeSelect, toTime } from "@/features/businesses/components/time-select";
import { toMinutes } from "@/features/businesses/schemas/business.schema";
import {
  DatePicker,
  DateRangePicker,
  MAX_RANGE_NIGHTS,
} from "@/features/bookings/components/date-picker";
import { useSaveAppointment, useSaveBlock } from "@/features/bookings/hooks/use-save-booking";
import { appointmentFormSchema, blockFormSchema } from "@/features/bookings/schemas/booking.schema";
import type { BookingDraft } from "@/features/bookings/types/booking.types";
import type { Service, ServiceCategory } from "@/features/catalog/types/catalog.types";
import { CustomerCombobox } from "@/features/customers/components/customer-combobox";
import type { CustomerOption } from "@/features/customers/types/customer.types";
import type { Employee } from "@/features/employees/types/employee.types";
import { getErrorMessage, isApiError } from "@/lib/api/api-error";
import { formatDuration, formatPrice } from "@/lib/utils/format";

const appointmentResolver = standardSchemaResolver(
  Schema.toStandardSchemaV1(appointmentFormSchema),
);
const blockResolver = standardSchemaResolver(Schema.toStandardSchemaV1(blockFormSchema));

const ANY_EMPLOYEE = "any";

type Mode = "appointment" | "break" | "day";

const DESCRIPTIONS: Record<Mode, string> = {
  appointment: "Le créneau est réservé au nom de votre client.",
  break: "Le collaborateur ne pourra pas être réservé sur cette plage.",
  day: "Le collaborateur ne pourra pas être réservé sur ces journées.",
};

const conflictMessage = (error: unknown, mode: Mode, anyEmployee = false) => {
  if (isApiError(error, 409))
    return anyEmployee
      ? "Aucun collaborateur n'est libre à cette heure pour cette prestation."
      : "Ce créneau chevauche un rendez-vous ou une indisponibilité du collaborateur.";
  if (isApiError(error, 404) && error.code === "UserNotFoundError")
    return "Ce compte client n'existe plus.";
  if (isApiError(error, 400) && error.code === "ServiceNotOfferedError")
    return "Ce collaborateur ne propose pas cette prestation.";
  if (isApiError(error, 400) && error.code === "InvalidBookingTimeError")
    return mode === "day"
      ? `La période ne peut pas dépasser ${MAX_RANGE_NIGHTS + 1} jours.`
      : "Cette heure n'existe pas ce jour-là (changement d'heure).";
  return getErrorMessage(error);
};

const initialMode = ({ booking, endTime }: BookingDraft): Mode =>
  booking?.kind !== "block" ? "appointment" : endTime ? "break" : "day";

const draftKey = (draft: BookingDraft) =>
  draft.booking?.id ?? `${draft.employeeId}-${draft.date}-${draft.time}`;

type BookingDialogProps = {
  businessId: string;
  employees: readonly Employee[];
  categories: readonly ServiceCategory[];
  services: readonly Service[];
  archivedServices: readonly Service[];
  draft: BookingDraft | undefined;
  onOpenChange: (open: boolean) => void;
};

export function BookingDialog({ draft, onOpenChange, ...props }: BookingDialogProps) {
  const [shown, setShown] = useState(draft);
  if (draft && draft !== shown) setShown(draft);

  return (
    <Dialog open={draft !== undefined} onOpenChange={onOpenChange}>
      <DialogContent className={SHEET_DIALOG}>
        {shown && (
          <BookingDialogBody
            key={draftKey(shown)}
            draft={shown}
            onDone={() => onOpenChange(false)}
            {...props}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BookingDialogBody({ draft, ...props }: FormProps) {
  const [mode, setMode] = useState(() => initialMode(draft));
  const editing = draft.booking !== undefined;

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-lg font-semibold tracking-tight">
          {editing ? "Modifier" : "Ajouter"}
        </DialogTitle>
        <DialogDescription>{DESCRIPTIONS[mode]}</DialogDescription>
      </DialogHeader>
      {(!editing || mode !== "appointment") && (
        <Tabs value={mode} onValueChange={(value: Mode) => setMode(value)}>
          <TabsList className="w-full">
            {!editing && <TabsTrigger value="appointment">Rendez-vous</TabsTrigger>}
            <TabsTrigger value="break">Pause</TabsTrigger>
            <TabsTrigger value="day">Journées</TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      {mode === "appointment" ? (
        <AppointmentForm draft={draft} {...props} />
      ) : (
        <BlockForm key={mode} draft={draft} wholeDay={mode === "day"} {...props} />
      )}
    </>
  );
}

type FormProps = Omit<BookingDialogProps, "draft" | "onOpenChange"> & {
  draft: BookingDraft;
  onDone: () => void;
};

function EmployeeSelect({
  employees,
  value,
  onChange,
  withAny,
}: {
  employees: readonly Employee[];
  value: string;
  onChange: (value: string) => void;
  withAny?: boolean;
}) {
  const items = [
    ...(withAny ? [{ value: ANY_EMPLOYEE, label: "Peu importe" }] : []),
    ...employees.map((employee) => ({ value: employee.id, label: employee.name })),
  ];
  return (
    <Select items={items} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger id="employeeId" className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type ServiceGroup = { value: string; items: Service[] };

function ServiceCombobox({
  id,
  groups,
  value,
  onChange,
  invalid,
}: {
  id: string;
  groups: ServiceGroup[];
  value: string;
  onChange: (id: string) => void;
  invalid: boolean;
}) {
  const selected = groups.flatMap((group) => group.items).find((item) => item.id === value) ?? null;
  const empty = groups.length === 0;
  return (
    <Combobox
      items={groups}
      value={selected}
      onValueChange={(next: Service | null) => next && onChange(next.id)}
      itemToStringLabel={(service: Service) => service.name}
      isItemEqualToValue={(a: Service, b: Service) => a.id === b.id}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={
          empty ? "Aucune prestation pour ce collaborateur" : "Rechercher une prestation"
        }
        disabled={empty}
        autoComplete="off"
        aria-invalid={invalid}
      />
      <ComboboxContent>
        <ComboboxEmpty>Aucune prestation ne correspond</ComboboxEmpty>
        <ComboboxList>
          {(group: ServiceGroup) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(service: Service) => (
                  <ComboboxItem key={service.id} value={service}>
                    <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                      <span className="truncate">{service.name}</span>
                      <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                        {formatDuration(service.durationMinutes)} ·{" "}
                        {formatPrice(service.priceCents)}
                      </span>
                    </span>
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function AppointmentForm({
  businessId,
  employees,
  categories,
  services,
  archivedServices,
  draft,
  onDone,
}: FormProps) {
  const { booking } = draft;
  const saveAppointment = useSaveAppointment(businessId, booking?.id);
  const form = useForm({
    resolver: appointmentResolver,
    defaultValues: {
      employeeId: draft.employeeId || ANY_EMPLOYEE,
      serviceId: booking?.serviceId ?? "",
      date: draft.date,
      time: draft.time,
      customerId: booking?.customerId ?? "",
      customerName: booking?.customerName ?? "",
      customerPhone: booking?.customerPhone ?? "",
      note: booking?.note ?? "",
    },
  });
  const employeeId = useWatch({ control: form.control, name: "employeeId" });
  const [customer, setCustomer] = useState<CustomerOption | null>(() =>
    booking?.customerId
      ? {
          id: booking.customerId,
          name: booking.customerName ?? "",
          phone: booking.customerPhone ?? "",
        }
      : null,
  );
  const linkCustomer = (next: CustomerOption | null) => {
    setCustomer(next);
    form.setValue("customerId", next?.id ?? "");
    if (!next) return;
    form.setValue("customerName", next.name, { shouldValidate: true });
    form.setValue("customerPhone", next.phone, { shouldValidate: true });
  };
  const offers = (id: string, serviceId: string) =>
    employees.some(
      (employee) =>
        (id === ANY_EMPLOYEE || employee.id === id) && employee.serviceIds.includes(serviceId),
    );
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  const serviceGroups: ServiceGroup[] = [];
  for (const service of [
    ...services,
    ...archivedServices.filter((service) => service.id === booking?.serviceId),
  ]) {
    if (!offers(employeeId, service.id)) continue;
    const name = categoryNames.get(service.categoryId ?? "") ?? "Sans catégorie";
    const group = serviceGroups.find((candidate) => candidate.value === name);
    if (group) group.items.push(service);
    else serviceGroups.push({ value: name, items: [service] });
  }

  const onSubmit = form.handleSubmit(({ employeeId, customerId, customerPhone, note, ...values }) =>
    saveAppointment.mutate(
      {
        ...values,
        ...(employeeId !== ANY_EMPLOYEE && { employeeId }),
        ...(customerId && { customerId }),
        ...(customerPhone && { customerPhone }),
        ...(note && { note }),
      },
      {
        onSuccess: (saved) => {
          toast.success(booking ? "Rendez-vous modifié" : "Rendez-vous ajouté", {
            description: saved.customerName ?? undefined,
          });
          onDone();
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className={SHEET_DIALOG_FORM}>
      <FieldGroup className={SHEET_DIALOG_BODY}>
        <Controller
          name="serviceId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Prestation</FieldLabel>
              <ServiceCombobox
                id={field.name}
                groups={serviceGroups}
                value={field.value}
                onChange={field.onChange}
                invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="employeeId"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="employeeId">Collaborateur</FieldLabel>
              <EmployeeSelect
                employees={employees}
                value={field.value}
                onChange={(id) => {
                  field.onChange(id);
                  if (!offers(id, form.getValues("serviceId"))) form.setValue("serviceId", "");
                }}
                withAny={!booking}
              />
            </Field>
          )}
        />
        <div className="flex gap-4">
          <Controller
            name="date"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="flex-1">
                <FieldLabel htmlFor={field.name}>Date</FieldLabel>
                <DatePicker
                  id={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="time"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="w-auto">
                <FieldLabel>Heure</FieldLabel>
                <TimeSelect
                  label="Heure"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={fieldState.invalid}
                />
              </Field>
            )}
          />
        </div>
        <Field>
          <FieldLabel htmlFor="customerAccount">Compte client</FieldLabel>
          <CustomerCombobox
            businessId={businessId}
            id="customerAccount"
            value={customer}
            onChange={linkCustomer}
          />
          <FieldDescription>
            Facultatif : un client inscrit qui a déjà réservé ici. Remplit le nom et le téléphone.
          </FieldDescription>
        </Field>
        <Controller
          name="customerName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Client</FieldLabel>
              <Input
                {...field}
                id={field.name}
                autoComplete="off"
                maxLength={100}
                placeholder="Nom du client"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="customerPhone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Téléphone</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="tel"
                autoComplete="off"
                maxLength={30}
                placeholder="Facultatif"
                className="font-mono tabular-nums"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="note"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Note</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                rows={2}
                maxLength={500}
                placeholder="Facultatif"
                className="max-h-32"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      {saveAppointment.isError && (
        <FieldError>
          {conflictMessage(
            saveAppointment.error,
            "appointment",
            form.getValues("employeeId") === ANY_EMPLOYEE,
          )}
        </FieldError>
      )}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={saveAppointment.isPending}>
          {saveAppointment.isPending ? (
            "Enregistrement…"
          ) : booking ? (
            "Enregistrer"
          ) : (
            <>
              <span className="sm:hidden">Ajouter</span>
              <span className="max-sm:hidden">Ajouter le rendez-vous</span>
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

function BlockForm({
  businessId,
  employees,
  draft,
  wholeDay,
  onDone,
}: FormProps & { wholeDay: boolean }) {
  const { booking } = draft;
  const saveBlock = useSaveBlock(businessId, booking?.id);
  const start = toMinutes(draft.time);
  const form = useForm({
    resolver: blockResolver,
    defaultValues: {
      employeeId: draft.employeeId || (employees[0]?.id ?? ""),
      date: draft.date,
      endDate: draft.endDate ?? draft.date,
      start: draft.time,
      end: draft.endTime ?? toTime(Math.min(start + 60, 23 * 60 + 45)),
      note: booking?.note ?? "",
    },
  });

  const onSubmit = form.handleSubmit(({ endDate, start, end, note, ...values }) => {
    if (!wholeDay && start >= end) {
      form.setError("end", { message: "La fin doit être après le début" });
      return;
    }
    saveBlock.mutate(
      {
        ...values,
        ...(wholeDay ? endDate !== values.date && { endDate } : { start, end }),
        ...(note && { note }),
      },
      {
        onSuccess: () => {
          toast.success(
            booking ? "Indisponibilité modifiée" : wholeDay ? "Journées bloquées" : "Pause ajoutée",
          );
          onDone();
        },
      },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className={SHEET_DIALOG_FORM}>
      <FieldGroup className={SHEET_DIALOG_BODY}>
        <Controller
          name="employeeId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="employeeId">Collaborateur</FieldLabel>
              <EmployeeSelect employees={employees} value={field.value} onChange={field.onChange} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {wholeDay ? (
          <Controller
            name="date"
            control={form.control}
            render={({ field, fieldState }) => (
              <Controller
                name="endDate"
                control={form.control}
                render={({ field: endField }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Période</FieldLabel>
                    <DateRangePicker
                      id={field.name}
                      from={field.value}
                      to={endField.value}
                      onChange={(from, to) => {
                        field.onChange(from);
                        endField.onChange(to);
                      }}
                      invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            )}
          />
        ) : (
          <Controller
            name="date"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Date</FieldLabel>
                <DatePicker
                  id={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        )}
        {!wholeDay && (
          <div className="flex gap-4">
            <Controller
              name="start"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="w-auto">
                  <FieldLabel>Début</FieldLabel>
                  <TimeSelect
                    label="Début"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={fieldState.invalid}
                  />
                </Field>
              )}
            />
            <Controller
              name="end"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="w-auto">
                  <FieldLabel>Fin</FieldLabel>
                  <TimeSelect
                    label="Fin"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </div>
        )}
        <Controller
          name="note"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Motif</FieldLabel>
              <Input
                {...field}
                id={field.name}
                autoComplete="off"
                maxLength={500}
                placeholder={wholeDay ? "Congé, formation…" : "Déjeuner, rendez-vous…"}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
      {saveBlock.isError && (
        <FieldError>{conflictMessage(saveBlock.error, wholeDay ? "day" : "break")}</FieldError>
      )}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" size="lg" />}>Annuler</DialogClose>
        <Button type="submit" size="lg" disabled={saveBlock.isPending}>
          {saveBlock.isPending
            ? "Enregistrement…"
            : booking
              ? "Enregistrer"
              : wholeDay
                ? "Bloquer"
                : "Ajouter la pause"}
        </Button>
      </DialogFooter>
    </form>
  );
}

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { SESSION_TYPES } from "@/lib/site-data";
import { HORIZON_DAYS, SLOT_TIMES, isoDate, isSlotDay } from "@/lib/booking-slots";

const asArray = (res) => (Array.isArray(res) ? res : res?.items ?? []);

export const listPrograms = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const res = await context.getBase44().entities.Program.filter({ active: true }, { sort: "price", limit: 24 });
  return asArray(res);
});

export const getProgram = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    try {
      return await context.getBase44().entities.Program.get(data.id);
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }
  });

export const getAvailability = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();
  const today = isoDate(new Date());
  const res = await base44.asServiceRole.entities.Booking.filter(
    { status: "confirmed", slot_date: { $gte: today } },
    { limit: 500 },
  );
  const taken = new Set(asArray(res).map((b) => `${b.slot_date}T${b.slot_time}`));

  const days = [];
  for (let i = 1; i <= HORIZON_DAYS; i++) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + i);
    if (!isSlotDay(d)) continue;
    const key = isoDate(d);
    const slots = SLOT_TIMES.filter((t) => !taken.has(`${key}T${t}`));
    if (slots.length) days.push({ date: key, slots });
  }
  return days;
});

export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      session_type: z.enum(["bilan", "individuelle", "visio"]),
      slot_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      slot_time: z.string().regex(/^\d{2}:\d{2}$/),
      client_name: z.string().min(2).max(120),
      client_email: z.string().email().max(160),
      client_phone: z.string().max(40).optional(),
      goal: z.string().max(200).optional(),
      notes: z.string().max(1200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const type = SESSION_TYPES.find((t) => t.id === data.session_type);
    if (!type) throw new Error("Type de séance inconnu.");
    if (!SLOT_TIMES.includes(data.slot_time)) throw new Error("Créneau invalide.");

    const slotDate = new Date(`${data.slot_date}T00:00:00Z`);
    if (Number.isNaN(slotDate.getTime()) || !isSlotDay(slotDate) || isoDate(slotDate) <= isoDate(new Date())) {
      throw new Error("Ce créneau n'est plus disponible.");
    }

    const existing = await base44.asServiceRole.entities.Booking.filter(
      { slot_date: data.slot_date, slot_time: data.slot_time, status: "confirmed" },
      { limit: 1 },
    );
    if (asArray(existing).length) throw new Error("Ce créneau vient d'être réservé, choisissez-en un autre.");

    return await base44.entities.Booking.create({
      session_type: type.id,
      session_name: type.name,
      duration_min: type.duration,
      price: type.price,
      slot_date: data.slot_date,
      slot_time: data.slot_time,
      client_name: data.client_name,
      client_email: data.client_email,
      client_phone: data.client_phone || "",
      goal: data.goal || "",
      notes: data.notes || "",
      status: "confirmed",
    });
  });

export const getMyBookings = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const res = await context
      .getBase44()
      .entities.Booking.filter({ created_by_id: context.user.id }, { sort: "-slot_date", limit: 100 });
    return asArray(res);
  });

export const cancelBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const booking = await base44.entities.Booking.get(data.id);
    if (booking.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw new Error("Vous ne pouvez pas annuler cette séance.");
    }
    return await base44.entities.Booking.update(data.id, { status: "cancelled" });
  });

export const getMyPurchases = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const res = await context
      .getBase44()
      .entities.ProgramPurchase.filter({ created_by_id: context.user.id }, { sort: "-created_date", limit: 50 });
    return asArray(res);
  });

export const requestProgram = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ program_id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const program = await base44.entities.Program.get(data.program_id);

    const existing = await base44.entities.ProgramPurchase.filter(
      { program_id: program.id, created_by_id: context.user.id, status: { $in: ["requested", "paid"] } },
      { limit: 1 },
    );
    if (asArray(existing).length) return { already: true, program_name: program.name };

    await base44.entities.ProgramPurchase.create({
      program_id: program.id,
      program_name: program.name,
      amount: program.price,
      status: "requested",
      buyer_email: context.user.email,
    });

    return { already: false, program_name: program.name, amount: program.price };
  });

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().min(2).max(120),
      email: z.string().email().max(160),
      phone: z.string().max(40).optional(),
      goal: z.string().max(120).optional(),
      message: z.string().min(10).max(2000),
    }),
  )
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.ContactMessage.create({
      name: data.name,
      email: data.email,
      phone: data.phone || "",
      goal: data.goal || "",
      message: data.message,
      status: "new",
    });
    return { ok: true };
  });
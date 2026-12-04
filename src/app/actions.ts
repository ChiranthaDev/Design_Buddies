"use server";

import { serviceLabels } from "@/data/labels";
import { getContent } from "@/lib/content";
import { saveLead } from "@/lib/leads";
import { allow, clientIp } from "@/lib/security";

export type LeadState = {
  ok: boolean;
  message: string;
  errors: { name?: string; phone?: string; email?: string; services?: string };
};

export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  const text = (key: string, max = 120) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  };

  // Hidden field that people never see; only bots fill it in.
  if (text("website")) return { ok: true, message: "", errors: {} };

  const kind = text("kind") === "callback" ? "callback" : "quote";
  const name = text("name", 80);
  const phone = text("phone", 30).replace(/[\s().-]/g, "");
  const email = text("email", 120);
  const services = form
    .getAll("services")
    .map((s) => serviceLabels[String(s)])
    .filter(Boolean);

  const errors: LeadState["errors"] = {};
  if (name.length < 2) errors.name = "Please enter your name.";
  if (!/^(0\d{9}|\+\d{9,15}|94\d{9})$/.test(phone))
    errors.phone = "Please enter a valid phone number, e.g. 071 234 5678.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Please check your email address.";
  if (services.length === 0) errors.services = "Please choose at least one service.";
  if (Object.keys(errors).length > 0)
    return { ok: false, message: "Please check the highlighted fields.", errors };

  const { details, designs } = await getContent();
  const chosen = form
    .getAll("designs")
    .slice(0, 30)
    .map((slug) => designs.find((d) => d.slug === slug)?.name)
    .filter(Boolean)
    .join(", ");

  try {
    const hour = 60 * 60;
    if (!(await allow("lead-ip", await clientIp(), 10, hour)) || !(await allow("lead-all", "", 150, hour)))
      return {
        ok: false,
        message: `Too many requests right now. Please call or WhatsApp ${details.phone}.`,
        errors: {},
      };
    const saved = await saveLead({
      kind,
      name,
      // Store 94XXXXXXXXX, +94XXXXXXXXX and 0XXXXXXXXX the same way.
      phone: phone.replace(/^\+?94(?=\d{9}$)/, "0"),
      email,
      area: text("area"),
      services: [...new Set(services)].join(", "),
      designs: chosen,
      property: text("property", 40),
      size: text("size"),
      budget: text("budget", 60),
      timeline: text("timeline", 60),
      notes: text("notes", 2000),
      contact_by: text("contactBy", 20),
    });
    if (!saved)
      return {
        ok: false,
        message: `We already have your request. To add something, please call ${details.phone}.`,
        errors: {},
      };
  } catch (error) {
    console.error("Could not save enquiry:", error);
    return {
      ok: false,
      message: `Sorry, we could not send your request. Please call or WhatsApp ${details.phone}.`,
      errors: {},
    };
  }
  return { ok: true, message: "", errors: {} };
}

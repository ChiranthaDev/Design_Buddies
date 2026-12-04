"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import {
  beginTwoStep,
  changePassword,
  finishTwoStep,
  logIn,
  logOut,
  logOutOthers,
  requireAdmin,
  stopTwoStep,
  type LoginResult,
} from "@/lib/auth";
import { addItem, getItem, removeItem, shiftItem, updateItem } from "@/lib/content";
import { leadStatuses, removeLead, updateLead, type LeadStatus } from "@/lib/leads";
import { clean, collections, detailsFields, type CollectionName, type Errors } from "@/lib/schema";
import { record } from "@/lib/security";
import { fieldsFor } from "./fields";

export type SaveResult = { ok: boolean; message: string; errors: Errors; id?: string };
export type Notice = { ok: boolean; message: string } | null;

const isCollection = (name: unknown): name is CollectionName =>
  typeof name === "string" && Object.hasOwn(collections, name);
const badRequest: SaveResult = { ok: false, message: "This could not be saved.", errors: {} };
const invalid = (errors: Errors): SaveResult => ({
  ok: false,
  message: "Not saved yet. Please check the highlighted fields.",
  errors,
});
const field = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};
const notice = (error: string | null | undefined, done: string): Notice =>
  error ? { ok: false, message: error } : { ok: true, message: done };

export async function logInAction(_prev: LoginResult, form: FormData): Promise<LoginResult> {
  let result: LoginResult;
  try {
    result = await logIn(field(form, "username"), field(form, "password"), field(form, "code"));
  } catch (error) {
    console.error("Login failed:", error);
    return {
      error: "The admin cannot reach its database right now. Please try again in a minute.",
      needCode: false,
    };
  }
  if (result) return result;
  redirect("/admin");
}

export async function logOutAction() {
  await logOut();
  redirect("/admin/login");
}

export async function logOutOthersAction() {
  await logOutOthers();
  revalidatePath("/admin", "layout");
}

export async function changePasswordAction(_prev: Notice, form: FormData): Promise<Notice> {
  await requireAdmin();
  const next = field(form, "next");
  if (next !== field(form, "repeat"))
    return { ok: false, message: "The new passwords do not match." };
  return notice(await changePassword(field(form, "current"), next), "Password changed.");
}

export type TwoStepSetup = { error?: string; secret?: string; qr?: string };

export async function beginTwoStepAction(_prev: TwoStepSetup, form: FormData): Promise<TwoStepSetup> {
  const { error, secret, username } = await beginTwoStep(field(form, "password"));
  if (!secret) return { error: error ?? "Please try again." };
  const uri = `otpauth://totp/${encodeURIComponent(`Design Buddies:${username}`)}?secret=${secret}&issuer=${encodeURIComponent("Design Buddies")}`;
  return { secret, qr: await QRCode.toDataURL(uri, { margin: 1, width: 220 }) };
}

export async function finishTwoStepAction(_prev: Notice, form: FormData): Promise<Notice> {
  const error = await finishTwoStep(field(form, "code"));
  if (!error) revalidatePath("/admin", "layout");
  return notice(error, "Two-step login is on.");
}

export async function stopTwoStepAction(_prev: Notice, form: FormData): Promise<Notice> {
  const error = await stopTwoStep(field(form, "password"), field(form, "code"));
  if (!error) revalidatePath("/admin", "layout");
  return notice(error, "Two-step login is off.");
}

/** Saves an existing item, or adds a new one when id is null. */
export async function saveItem(
  collection: string,
  id: string | null,
  raw: unknown,
): Promise<SaveResult> {
  const admin = await requireAdmin();
  if (!isCollection(collection)) return badRequest;
  const { fixed, nameKey, singular } = collections[collection];
  const { value, errors } = clean(await fieldsFor(collection), raw);
  if (Object.keys(errors).length > 0) return invalid(errors);
  const name = String(value[nameKey]);

  if (id === null) {
    if (fixed) return badRequest;
    const newId = await addItem(collection, name, value);
    updateTag("content");
    await record(admin.username, `Added ${singular}: ${name}`);
    return { ok: true, message: `New ${singular} added.`, errors: {}, id: newId };
  }
  const existing = await getItem(collection, String(id));
  if (!existing) return { ...badRequest, message: "This was deleted. Please go back." };
  await updateItem(collection, existing.id, { ...existing.value, ...value });
  updateTag("content");
  await record(admin.username, `Changed ${singular}: ${name}`);
  return { ok: true, message: "Saved. The website is updated.", errors: {}, id: existing.id };
}

export async function saveDetails(raw: unknown): Promise<SaveResult> {
  const admin = await requireAdmin();
  const { value, errors } = clean(detailsFields, raw);
  for (const key of ["phone", "phone2", "whatsapp"]) {
    const digits = String(value[key]).replace(/\D/g, "").length;
    if (value[key] && (digits < 9 || digits > 15)) errors[key] = "Please check this number.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value.email)))
    errors.email = "Please check this email.";
  if (Object.keys(errors).length > 0) return invalid(errors);
  await updateItem("details", "main", value);
  updateTag("content");
  await record(admin.username, "Changed company details");
  return { ok: true, message: "Saved. The website is updated.", errors: {} };
}

export async function deleteItem(collection: string, id: string) {
  const admin = await requireAdmin();
  if (!isCollection(collection) || collections[collection].fixed) return;
  const item = await getItem(collection, String(id));
  if (item) {
    const { nameKey, singular } = collections[collection];
    await removeItem(collection, item.id);
    updateTag("content");
    await record(admin.username, `Deleted ${singular}: ${item.value[nameKey]}`);
  }
  redirect(`/admin/${collection}`);
}

export async function moveItem(collection: string, id: string, by: number) {
  await requireAdmin();
  if (!isCollection(collection)) return;
  await shiftItem(collection, String(id), by < 0 ? -1 : 1);
  updateTag("content");
}

export async function setLeadStatus(id: number, status: LeadStatus) {
  await requireAdmin();
  if (Number.isInteger(id) && leadStatuses.includes(status)) await updateLead(id, status);
  revalidatePath("/admin", "layout");
}

export async function deleteLead(id: number) {
  const admin = await requireAdmin();
  if (Number.isInteger(id)) {
    await removeLead(id);
    await record(admin.username, `Deleted enquiry #${id}`);
  }
  revalidatePath("/admin", "layout");
}

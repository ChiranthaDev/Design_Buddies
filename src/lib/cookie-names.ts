// On the live site the __Host- prefix makes browsers refuse these cookies
// unless they come from this exact domain over HTTPS.
const prefix = process.env.NODE_ENV === "production" ? "__Host-" : "";

export const SESSION_COOKIE = `${prefix}db_admin`;
export const DEVICE_COOKIE = `${prefix}db_device`;

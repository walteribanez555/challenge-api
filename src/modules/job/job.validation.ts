import { any, z } from "zod";
import { isIP, isPrivateIP } from "../../common/utils/ssrf-utils/ssrf-utils";

function isPrivateOrInternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname;
    // Check for localhost/loopback
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") return true;
    // Check for link-local
    if (hostname.startsWith("169.254.")) return true;
    // Check for RFC1918 private IPs
    if (isIP(hostname) && isPrivateIP(hostname)) return true;
    // Optionally: block .local domains
    if (hostname.endsWith(".local")) return true;
    return false;
  } catch {
    return false;
  }
}


//List of tags, be able to update 
export const JobOptionsSchema = z.record(z.any());

export const JobQuerySchema = z.object({
  imageUrl: z.string()
    .url({ message: "Invalid image URL" })
    .refine((url) => !isPrivateOrInternalUrl(url), {
      message:
        "Image URL must not point to a private, internal, loopback, or link-local address (SSRF protection)",
    }),
  webhookUrl: z.string()
    .url({ message: "Invalid webhook URL" })
    .refine((url) => url.startsWith("https://"), {
      message: "Webhook URL must use HTTPS",
    })
    .refine((url) => !isPrivateOrInternalUrl(url), {
      message:
        "Webhook URL must not point to a private, internal, loopback, or link-local address (SSRF protection)",
    })
    .optional(),
  options: JobOptionsSchema,
});

export type JobQuery = z.infer<typeof JobQuerySchema>;

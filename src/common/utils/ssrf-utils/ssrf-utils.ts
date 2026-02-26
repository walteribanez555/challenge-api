// ssrf-utils.ts
// Helper functions for SSRF protection

import net from "net";

// Checks if a string is a valid IPv4 or IPv6 address
export function isIP(host: string): boolean {
  return net.isIP(host) !== 0;
}

// Checks if an IP address is private (RFC1918, loopback, link-local)
export function isPrivateIP(ip: string): boolean {
  // IPv4 private ranges
  const ipv4 = ip.split(".").map(Number);
  if (ipv4.length === 4) {
    if (
      ipv4[0] === 10 ||
      (ipv4[0] === 172 && ipv4[1] >= 16 && ipv4[1] <= 31) ||
      (ipv4[0] === 192 && ipv4[1] === 168) ||
      ipv4[0] === 127 || // loopback
      ipv4[0] === 169 && ipv4[1] === 254 // link-local
    ) {
      return true;
    }
  }
  // IPv6 private ranges
  if (ip.includes(":")) {
    // Loopback ::1
    if (ip === "::1") return true;
    // Unique local addresses fc00::/7
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true;
    // Link-local fe80::/10
    if (ip.startsWith("fe80")) return true;
  }
  return false;
}

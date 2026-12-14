import fs from "fs";
import path from "path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServerSupabase, hasServerSupabase } from "@/lib/supabase/server";

const READY = "__ready";

type OrderFile = { configured: boolean; slugs: string[] };

function filePath(): string {
  const candidates = [
    path.join(process.cwd(), "src", "data", "vehicle-order.json"),
    path.join(process.cwd(), "web", "src", "data", "vehicle-order.json"),
  ];
  return candidates.find((item) => fs.existsSync(item)) || candidates[0];
}

function readFile(): OrderFile {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath(), "utf8")) as Partial<OrderFile>;
    return {
      configured: parsed.configured === true,
      slugs: Array.isArray(parsed.slugs) ? parsed.slugs.filter((item) => typeof item === "string") : [],
    };
  } catch {
    return { configured: false, slugs: [] };
  }
}

function writeFile(order: OrderFile): boolean {
  try {
    const file = filePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(order, null, 2) + "\n", "utf8");
    return true;
  } catch {
    return false;
  }
}

function missingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const message = error.message || "";
  return error.code === "42P01" || error.code === "PGRST205" || /schema cache|does not exist|could not find the table/i.test(message);
}

async function remoteOrder(): Promise<OrderFile | null> {
  if (!hasServerSupabase()) return null;
  const supabase = createServerSupabase();
  const { data, error } = await supabase.from("site_vehicle_order").select("slug, sort_order").order("sort_order", { ascending: true });
  if (error) {
    if (missingTable(error)) return null;
    throw new Error(error.message);
  }
  const rows = (data || []) as { slug: string }[];
  return {
    configured: rows.some((row) => row.slug === READY),
    slugs: rows.map((row) => row.slug).filter((slug) => slug && slug !== READY),
  };
}

export async function listVehicleOrder(): Promise<OrderFile> {
  const remote = await remoteOrder();
  if (remote?.configured) return remote;
  const file = readFile();
  if (file.configured) return file;
  return { configured: false, slugs: [] };
}

export async function saveVehicleOrder(
  slugs: string[],
  catalog: string[],
  staff?: SupabaseClient | null,
): Promise<"both" | "file" | "supabase"> {
  const known = new Set(catalog);
  const next: string[] = [];
  for (const slug of slugs) {
    const clean = slug.trim();
    if (!clean || clean === READY || !known.has(clean) || next.includes(clean)) continue;
    next.push(clean);
  }
  if (!next.length) throw new Error("Sıralanacak araç yok.");
  const wroteFile = writeFile({ configured: true, slugs: next });

  let wroteRemote = false;
  if (staff) {
    const removed = await staff.from("site_vehicle_order").delete().neq("slug", "");
    if (removed.error && !missingTable(removed.error)) throw new Error(removed.error.message);
    if (!removed.error) {
      const { error } = await staff.from("site_vehicle_order").insert([
        { slug: READY, sort_order: -1 },
        ...next.map((slug, index) => ({ slug, sort_order: index })),
      ]);
      if (error && !missingTable(error)) throw new Error(error.message);
      wroteRemote = !error;
    }
  }

  if (!wroteFile && !wroteRemote) {
    throw new Error("Araç sırası kaydedilemedi. Supabase SQL Editor’da web/supabase/vehicle-order.sql dosyasını bir kez çalıştırın.");
  }
  if (wroteFile && wroteRemote) return "both";
  return wroteRemote ? "supabase" : "file";
}

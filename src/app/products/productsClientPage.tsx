"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { productCategories } from "@/data/productCategories";
import { products } from "@/data/products";
import { Home, LayoutGrid, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const ACOUSTIC_CATEGORY_ID = 1;
const SERVICE_HATCH_CATEGORY_ID = 2;
const GYPSUM_ACOUSTIC_CATEGORY_ID = 5;
const GYPSUM_CATEGORY_ID = 6;
const CEILING_FRAME_CATEGORY_ID = 7;
const TBAR_CATEGORY_ID = 8;
const SOUND_ABSORB_CATEGORY_ID = 9;

const ROOF_BATTEN_CATEGORY_ID = 3;
const CILAI_CATEGORY_ID = 11;
const INSULATION_CATEGORY_ID = 10;
const ROOF_INSULATION_CATEGORY_ID = 13;

const PRODUCTS_PER_PAGE = 12;

// Ceiling framework page only: 11 keeps ระบบฉาบเรียบ (7) + ระบบทีบาร์ (4) whole on
// page 1, so อะไหล่ (6) sits alone on page 2. Other categories stay at 12.
const CEILING_FRAME_PRODUCTS_PER_PAGE = 11;

// Gypsum sound-reduction page only: high number keeps all products (and their
// group headings) on ONE page so grouping never splits across pages.
const GYPSUM_ACOUSTIC_PRODUCTS_PER_PAGE = 100;

// T-bar panel page only: same reason — keep all products on ONE page.
const TBAR_PRODUCTS_PER_PAGE = 100;

// ซีลาย page only (category 11): keep all 17 products on ONE page so the
// two groups (โครงฝ้าฉาบเรียบ + อะไหล่) never split across pages.
const CILAI_PRODUCTS_PER_PAGE = 100;

// แป page only (category 3): keep all products on ONE page so the two length
// groups (ยาว 6 เมตร + ยาว 3 เมตร) never split across pages.
const ROOF_BATTEN_PRODUCTS_PER_PAGE = 100;

type Product = (typeof products)[number];

const CEILING_FRAME_GROUPS = [
  { label: "ระบบฉาบเรียบ", ids: [48, 49, 95, 94, 50, 97, 96] },
  { label: "ระบบทีบาร์", ids: [46, 99, 98, 47] },
  { label: "อะไหล่", ids: [52, 40, 53, 54, 41, 51, 100, 101, 102, 103] },
];

function groupCeilingFrameProducts(items: Product[]) {
  const labelOf = (id: number) =>
    CEILING_FRAME_GROUPS.find((g) => g.ids.includes(id))?.label ?? "อื่นๆ";
  const sections: { label: string; items: Product[] }[] = [];
  for (const product of items) {
    const label = labelOf(product.id);
    const last = sections[sections.length - 1];
    if (last && last.label === label) last.items.push(product);
    else sections.push({ label, items: [product] });
  }
  return sections;
}

const CILAI_GROUPS = [
  { label: "โครงฝ้าฉาบเรียบ", ids: [48, 49, 95, 94, 50, 97, 96] },
  { label: "อะไหล่", ids: [52, 40, 53, 54, 41, 51, 100, 101, 102, 103] },
];

function groupCilaiProducts(items: Product[]) {
  const labelOf = (id: number) =>
    CILAI_GROUPS.find((g) => g.ids.includes(id))?.label ?? "อื่นๆ";
  const sections: { label: string; items: Product[] }[] = [];
  for (const product of items) {
    const label = labelOf(product.id);
    const last = sections[sections.length - 1];
    if (last && last.label === label) last.items.push(product);
    else sections.push({ label, items: [product] });
  }
  return sections;
}

// Acoustic page only: group the 10 products by size. The id order matches the
// order in src/data/products.ts, so each group stays contiguous. The two
// ขอบบังใบ (reveal-edge) variants sit last as their own group.
const ACOUSTIC_GROUPS = [
  { label: "ขนาด 60×120 ซม.", ids: [1, 2, 82, 3] },
  { label: "ขนาด 60×60 ซม.", ids: [4, 5, 83, 6] },
  { label: "รุ่นขอบบังใบ", ids: [42, 77] },
];

function groupAcousticProducts(items: Product[]) {
  const labelOf = (id: number) =>
    ACOUSTIC_GROUPS.find((g) => g.ids.includes(id))?.label ?? "อื่นๆ";
  const sections: { label: string; items: Product[] }[] = [];
  for (const product of items) {
    const label = labelOf(product.id);
    const last = sections[sections.length - 1];
    if (last && last.label === label) last.items.push(product);
    else sections.push({ label, items: [product] });
  }
  return sections;
}

// แป page only: group by LENGTH, 6 m first, then 3 m. Built from the product
// name ("ยาว 3 เมตร"), so a new 3 m or 6 m product joins its group by itself.
// Order inside each group follows src/data/products.ts.
function groupRoofBattenProducts(items: Product[]) {
  const isThreeMetre = (p: Product) => p.name.includes("ยาว 3 เมตร");
  return [
    { label: "แปหลังคา ยาว 6 เมตร", items: items.filter((p) => !isThreeMetre(p)) },
    { label: "แปหลังคา ยาว 3 เมตร", items: items.filter(isThreeMetre) },
  ].filter((section) => section.items.length > 0);
}

// Gypsum sound-reduction page only: group the 16 products by SIZE, big sheets first.
// File order is sorted by pattern, not size, so this builds sections by group
// membership (in the order below) rather than by contiguous file position.
const GYPSUM_ACOUSTIC_GROUPS = [
  { label: "60*60ซม. หนา 9มม.", ids: [23, 27, 31] },
  { label: "60*60ซม. หนา 12มม.", ids: [24, 28, 32] },
  { label: "60*120ซม. หนา 9มม.", ids: [25, 29, 33] },
  { label: "60*120ซม. หนา 12มม.", ids: [26, 30, 34] },
  { label: "1.20*2.40ม.", ids: [35, 43, 81, 44] },
];

function groupGypsumAcousticProducts(items: Product[]) {
  return GYPSUM_ACOUSTIC_GROUPS.map((g) => ({
    label: g.label,
    items: g.ids
      .map((id) => items.find((p) => p.id === id))
      .filter((p): p is Product => p !== undefined),
  })).filter((section) => section.items.length > 0);
}

// T-bar panel page only: group the 21 products by SIZE + THICKNESS.
// Built by group membership (in the order below), so it is independent of
// how products are ordered in src/data/products.ts.
const TBAR_GROUPS = [
  { label: "60*60ซม. หนา 9มม.", ids: [45, 58, 62, 66, 70] },
  { label: "60*60ซม. หนา 12มม.", ids: [55, 59, 63, 67, 71] },
  { label: "60*120ซม. หนา 9มม.", ids: [56, 60, 64, 68, 72] },
  { label: "60*120ซม. หนา 12มม.", ids: [57, 61, 65, 69, 73] },
];

function groupTBarProducts(items: Product[]) {
  return TBAR_GROUPS.map((g) => ({
    label: g.label,
    items: g.ids
      .map((id) => items.find((p) => p.id === id))
      .filter((p): p is Product => p !== undefined),
  })).filter((section) => section.items.length > 0);
}

// Per-category SEO heading override. If a category id is listed here, the page
// uses this H1 + subtitle instead of the auto-generated one. Add more later.
const CATEGORY_HEADINGS: Record<number, { h1: string; subtitle: string }> = {
  3: {
    h1: "แปหลังคา แปสำเร็จรูป",
    subtitle:
      "แปสำเร็จรูป ยาว 3 และ 6 เมตร ราคา 48–209 บาท/เส้น มีกัลวาไนซ์ อลูซิงค์ สังกะสี ส่งทั่วประเทศ",
  },
  8: {
    h1: "แผ่นฝ้าทีบาร์ปรุลาย ลดเสียงก้อง ผลิตเอง ราคาโรงงาน",
    subtitle:
      "ผู้ผลิตแผ่นฝ้าทีบาร์ปรุลายโดยตรง สร้างลวดลายจากโรงงานของเราเอง บนฐานแผ่นยิปซัมคุณภาพ ช่วยลดเสียงก้องในห้อง น้ำหนักเบา ตัดง่าย จัดส่งทั่วไทย",
  },
  10: {
    h1: "ฉนวนกันความร้อน ฉนวนกันเสียง ใยหินและใยแก้ว ราคาโรงงาน",
    subtitle:
      "จำหน่ายฉนวนใยหิน SCG Stone Wool และฉนวนใยแก้ว SCG Stay Cool สำหรับงานฝ้าเพดานและผนังเบา กันความร้อน ป้องกันไฟ และดูดซับเสียง ไม่มีส่วนผสมของแร่ใยหิน จัดส่งทั่วไทย",
  },
};

// Subtitle-only override (H1 stays the category name). Used where the default
// subtitle ("…เหมาะสำหรับห้องประชุม สำนักงาน โรงพยาบาล…") does not fit.
// If a product price in these categories changes, update the numbers here too.
const CATEGORY_SUBTITLES: Record<number, string> = {
  2: "ช่องเซอร์วิสฝ้าเพดานฉาบเรียบ แบบธรรมดาและทนชื้น ขนาด 30×30 ถึง 60×120 ซม. ราคา 220–735 บาท ส่งทั่วประเทศ",
  4: "แผ่นปิดรอยต่อหลังคา Fastech กันน้ำรั่วซึม หน้ากว้าง 10–30 ซม. ราคา 125–1,000 บาท ส่งทั่วประเทศ",
  9: "แผ่นซับเสียงติดผนัง KS-501 โพลีเอสเตอร์ และ SCG Cylence Zandera ราคา 209–1,517 บาท/แผ่น ลดเสียงก้องในห้อง ส่งทั่วประเทศ",
  12: "รางน้ำตะเข้ สันตะเข้ อลูซิงค์ และสีน้ำตาล เหล็กเบอร์ 28 กว้าง 40 ซม. ยาว 2 เมตร ราคา 210–215 บาท/เส้น พร้อมขาตัวยูยึดราง",
  13: "แผ่นกันความร้อนใต้หลังคา ฉนวนใยแก้ว SCG ปิดอลูมิเนียมฟอยล์ 1 ด้าน 2 ด้าน และหุ้มรอบด้าน หนา 25 และ 50 มม. (1–2 นิ้ว) ราคา 999–3,150 บาท/ม้วน",
};

// Sidebar grouping: these categories move to the bottom under "หลังคา"
const ROOF_GROUP_IDS = [3, 4, 12, 13];

const allCategories = productCategories.map((category) => ({
  id: category.id,
  name: category.name,
  count: products.filter((product) => product.categoryId === category.id).length,
  slug: category.slug,
}));

const ALL_PRODUCTS_ITEM = {
  id: -1,
  name: "ทั้งหมด",
  count: products.length,
  slug: "all",
};

// Used for the page title lookup
const categories = [ALL_PRODUCTS_ITEM, ...allCategories];

const CATEGORY_GROUPS = [
  {
    label: "ฝ้าเพดาน / โครงผนัง",
    icon: LayoutGrid,
    items: allCategories.filter((c) => !ROOF_GROUP_IDS.includes(c.id)),
  },
  {
    label: "หลังคา",
    icon: Home,
    items: allCategories.filter((c) => ROOF_GROUP_IDS.includes(c.id)),
  },
];

type SidebarCategory = {
  id: number;
  name: string;
  count: number;
  slug: string;
};

function CategoryButton({
  category,
  selectedCategory,
}: {
  category: SidebarCategory;
  selectedCategory: number;
}) {
  const isSelected = selectedCategory === category.id;
  return (
    <Button
      asChild
      variant={isSelected ? "default" : "ghost"}
      className={`w-full justify-between ${
        isSelected
          ? "bg-primary text-primary-foreground"
          : "hover:bg-muted hover:text-foreground"
      }`}
    >
      <Link
        href={
          category.id === -1
            ? "/products"
            : `/products/category/${category.slug}`
        }
      >
        <span>{category.name}</span>
        <span
          className={`text-sm ${
            isSelected ? "text-white" : "text-muted-foreground"
          }`}
        >
          {category.count}
        </span>
      </Link>
    </Button>
  );
}

// ---------------------------------------------------------------------------
// FAQ price tables (acoustic / ซับเสียง / แป). Prices are read from
// src/data/products.ts, so a price change updates the table by itself.
// Each row also has a plain-text version ("speech") for the FAQ data Google reads.
// ---------------------------------------------------------------------------
type PriceCell = { text: string; href?: string };
type PriceRow = { cells: PriceCell[]; speech: string };
type PriceTableData = { headers: string[]; rows: PriceRow[] };

type FaqItem = {
  q: string;
  a: string;
  table?: () => PriceTableData; // shows a price table under the answer
  notes?: string[]; // small lines under the table
};

function priceNumber(p: Product) {
  const m = String(p.price ?? "").match(/\d[\d,]*/);
  return m ? Number(m[0].replace(/,/g, "")) : NaN;
}

const fmt = (n: number) => n.toLocaleString("en-US");

// Reads "600 x 1200 x 12มม" or "600x600x9มม." from a product name.
function sheetSize(name: string) {
  const m = name.match(/(\d{3,4})\s*[x×]\s*(\d{3,4})\s*[x×]\s*(\d+)\s*มม/);
  if (!m) return null;
  return { w: Number(m[1]), h: Number(m[2]), t: Number(m[3]) };
}

// Acoustic: one row per size + thickness (KS-401 and KS-403 at the same price
// share a row). Boxes: 12 มม. = 12 แผ่น/กล่อง, 14 / 16 มม. and ขอบบังใบ = 10
// (typed by hand — if box counts change, update ACOUSTIC_SHEETS_PER_BOX).
const ACOUSTIC_SHEETS_PER_BOX = (t: number, edge: boolean) =>
  edge ? 10 : t === 12 ? 12 : 10;

function getAcousticPriceTable(): PriceTableData {
  const map = new Map<
    string,
    { w: number; h: number; t: number; edge: boolean; min: number; max: number }
  >();
  for (const p of products) {
    if (p.categoryId !== ACOUSTIC_CATEGORY_ID) continue;
    const size = sheetSize(p.name);
    const price = priceNumber(p);
    if (!size || Number.isNaN(price)) continue;
    const edge = p.name.includes("บังใบ");
    const key = `${size.w}x${size.h}|${size.t}|${edge}`;
    const row = map.get(key);
    if (row) {
      row.min = Math.min(row.min, price);
      row.max = Math.max(row.max, price);
    } else {
      map.set(key, { ...size, edge, min: price, max: price });
    }
  }
  const items = [...map.values()].sort(
    (a, b) =>
      a.w * a.h - b.w * b.h ||
      Number(a.edge) - Number(b.edge) ||
      a.t - b.t
  );
  return {
    headers: ["ขนาด (ซม.)", "ความหนา", "บาท/แผ่น", "บาท/ตร.ม.", "แผ่น/กล่อง"],
    rows: items.map((r) => {
      const area = (r.w / 1000) * (r.h / 1000);
      const size = `${r.w / 10}x${r.h / 10}`;
      const price = r.min === r.max ? fmt(r.min) : `${fmt(r.min)}–${fmt(r.max)}`;
      const perM2 =
        r.min === r.max
          ? fmt(Math.round(r.min / area))
          : `${fmt(Math.round(r.min / area))}–${fmt(Math.round(r.max / area))}`;
      const box = ACOUSTIC_SHEETS_PER_BOX(r.t, r.edge);
      return {
        cells: [
          { text: size },
          { text: `${r.t} มม.${r.edge ? " บังใบ" : ""}` },
          { text: price },
          { text: perM2 },
          { text: String(box) },
        ],
        speech: `${size} ซม. หนา ${r.t} มม.${r.edge ? " ขอบบังใบ" : ""} ${price} บาท/แผ่น (${perM2} บาท/ตร.ม.) กล่องละ ${box} แผ่น`,
      };
    }),
  };
}

// ซับเสียง: one row per product, in this model order, small sheets first.
const SOUND_ABSORB_MODELS = ["KS-501", "KS-502", "Zandera", "Scenera"];

function soundAbsorbModel(name: string) {
  if (name.includes("Scenera")) return "Scenera";
  if (name.includes("Zandera")) return "Zandera";
  if (name.includes("KS-501")) return "KS-501";
  if (name.includes("KS-502")) return "KS-502";
  return "อื่นๆ";
}

function getSoundAbsorbPriceTable(): PriceTableData {
  const items = products
    .filter((p) => p.categoryId === SOUND_ABSORB_CATEGORY_ID)
    .map((p) => ({
      p,
      size: sheetSize(p.name),
      price: priceNumber(p),
      model: soundAbsorbModel(p.name),
    }))
    .filter(
      (r): r is { p: Product; size: { w: number; h: number; t: number }; price: number; model: string } =>
        r.size !== null && !Number.isNaN(r.price)
    )
    .sort((a, b) => {
      const ia = SOUND_ABSORB_MODELS.indexOf(a.model);
      const ib = SOUND_ABSORB_MODELS.indexOf(b.model);
      return (
        (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) ||
        a.size.w * a.size.h - b.size.w * b.size.h
      );
    });
  return {
    headers: ["รุ่น", "ขนาด (ซม.)", "บาท/แผ่น", "บาท/ตร.ม."],
    rows: items.map((r) => {
      const area = (r.size.w / 1000) * (r.size.h / 1000);
      const size = `${r.size.w / 10}x${r.size.h / 10}`;
      const perM2 = fmt(Math.round(r.price / area));
      return {
        cells: [
          { text: r.model, href: `/products/${r.p.slug}` },
          { text: size },
          { text: fmt(r.price) },
          { text: perM2 },
        ],
        speech: `${r.model} ${size} ซม. ${fmt(r.price)} บาท/แผ่น (${perM2} บาท/ตร.ม.)`,
      };
    }),
  };
}

function FaqPriceTable({ data, notes }: { data: PriceTableData; notes?: string[] }) {
  if (data.rows.length === 0) return null;
  const cell = "border border-gray-200 px-2 py-1 text-left align-top";
  return (
    <div className="px-4 pb-4">
      <table className="w-full border-collapse text-xs text-gray-700 sm:text-sm">
        <thead>
          <tr className="bg-gray-50">
            {data.headers.map((h) => (
              <th key={h} className={`${cell} font-semibold text-gray-900`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.speech}>
              {row.cells.map((c, i) => (
                <td key={i} className={cell}>
                  {c.href ? (
                    <Link href={c.href} className="text-primary hover:underline">
                      {c.text}
                    </Link>
                  ) : (
                    c.text
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {notes?.map((n) => (
        <p key={n} className="mt-2 text-xs leading-relaxed text-gray-500">
          {n}
        </p>
      ))}
    </div>
  );
}

// Plain text of the answer + table + notes, for the FAQ data Google reads.
function faqAnswerText(item: FaqItem) {
  const parts = [item.a];
  if (item.table) parts.push(item.table().rows.map((r) => r.speech).join(" | "));
  if (item.notes) parts.push(...item.notes);
  return parts.join(" ");
}

const ACOUSTIC_FAQS: FaqItem[] = [
  {
    q: "แผ่นอะคูสติกไคสแตนดาร์ดราคาเท่าไหร่?",
    a: "ราคาแผ่นอะคูสติก (ฝ้าอะคูสติก) ขนาด 60x60 และ 60x120 ซม. ตามความหนา ดังนี้",
    table: getAcousticPriceTable,
    notes: [
      "ราคายังไม่รวม VAT 7% / ราคาต่อ ตร.ม. คิดจากพื้นที่แผ่น ยังไม่รวมเศษตัด",
      "งานโครงการมีราคาพิเศษ ขอใบเสนอราคาได้ที่ 02-415-3676 หรือ Line @kaistandard",
    ],
  },
  {
    q: "แผ่นอะคูสติกต่างจากฝ้าเพดานทั่วไปอย่างไร?",
    a: "โดยทั่วไปเวลาเกิดเสียง เสียงจะสะท้อนกลับเข้าห้อง แต่แผ่นอะคูสติกผลิตจากใยแร่ที่ดูดซับคลื่นเสียง ช่วยลดเสียงก้องและเสียงสะท้อน ทำให้เสียงพูดในห้องชัดเจนขึ้น ฟังรู้เรื่องมากขึ้นครับ",
  },
  {
    q: "ค่า NRC คืออะไร ควรเลือกเท่าไหร่?",
    a: "NRC (Noise Reduction Coefficient) คือค่าวัดความสามารถในการดูดซับเสียง ยิ่งสูงยิ่งดูดซับได้มาก แผ่นของไคสแตนดาร์ดมีค่า NRC 0.55–0.65 ขึ้นอยู่กับความหนา ห้องประชุมทั่วไปเลือก 0.55 ขึ้นไปก็เพียงพอครับ",
  },
  {
    q: "ควรเลือกความหนาแบบไหน (12 / 14 / 16 มม.)?",
    a: "12 มม. เหมาะกับสำนักงานและห้องประชุมทั่วไป, 14 มม. สำหรับห้องที่ต้องการความชัดของเสียงมากขึ้น, 16 มม. ให้ประสิทธิภาพสูงสุด เหมาะกับโรงพยาบาล โรงแรม และงานโครงการใหญ่ ทั้งนี้ขึ้นกับงบประมาณและสเปคที่ระบุมาด้วยครับ",
  },
  {
    q: "แผ่นอะคูสติกติดตั้งกับระบบไหนได้บ้าง?",
    a: "ติดตั้งได้ 2 ระบบครับ ทั้งบนโครงทีบาร์ (T-Bar) และแบบฝ้าฉาบเรียบ น้ำหนักเบา ติดตั้งง่าย รวดเร็ว แบบฉาบเรียบจะต้องมียิปซั่มเดิมเป็นฐานรองก่อนเพื่อความสะดวกในการติดตั้งครับ",
  },
  {
    q: "เหมาะกับห้องหรืออาคารแบบไหนบ้าง?",
    a: "เหมาะกับห้องประชุม สำนักงาน โรงพยาบาล มหาวิทยาลัย โรงเรียน โรงแรม ธนาคาร และอาคารราชการ ทุกพื้นที่ที่ต้องการลดเสียงก้องและเสียงสะท้อนครับ แต่ไม่แนะนำให้ใช้ในพื้นที่ที่มีโอกาสเจอความชื้นมากครับ",
  },
  {
    q: "มีสต็อกพร้อมส่งและจัดส่งที่ไหนบ้าง?",
    a: "มีสต็อกพร้อมส่ง จัดส่งทั่วประเทศ รองรับทั้งงานโครงการเอกชนและงานราชการครับ กรณีประเภทสินค้าสั่งผลิตไม่เกิน 1-7 วัน ทั้งนี้ขึ้นกับจำนวนครับ",
  },
  {
    q: "ขอราคาโครงการอย่างไร?",
    a: "โทร 02-415-3676 หรือทัก Line @kaistandard เพื่อขอใบเสนอราคาและคำแนะนำจากทีมงานผู้เชี่ยวชาญกว่า 40 ปี",
  },
];

const GYPSUM_ACOUSTIC_FAQS = [
  {
    q: "แผ่นยิปซั่มลดเสียงสะท้อนคืออะไร?",
    a: "เป็นแผ่นฝ้ายิปซั่มที่เจาะรูทั่วแผ่น เมื่อเสียงมากระทบ เสียงส่วนหนึ่งจะลอดผ่านรูเข้าไปแทนการสะท้อนกลับเข้าห้อง จึงช่วยลดเสียงก้องและเสียงสะท้อน ต่างจากฝ้ายิปซั่มธรรมดาที่ผิวเรียบและสะท้อนเสียงกลับ เหมาะกับห้องเพดานสูงหรือพื้นที่กว้างที่มีเสียงก้องมาก",
  },
  {
    q: "ต่างจากแผ่นอะคูสติกใยแร่อย่างไร ควรเลือกแบบไหน?",
    a: "แผ่นยิปซั่มลดเสียงสะท้อนมีพื้นเป็นยิปซั่ม แข็งแรง ให้ลายเจาะรูสวยงามดูเรียบเนียนเป็นผืนเดียวกัน ส่วนแผ่นอะคูสติกใยแร่น้ำหนักเบาและเน้นดูดซับเสียงเป็นหลัก เลือกตามสไตล์ งบประมาณ และค่าการดูดซับเสียงที่ต้องการ",
  },
  {
    q: "มีลายเจาะรูแบบไหนบ้าง?",
    a: "มี 3 ลาย: ลายวงกลม (รูกลมเรียงเป็นระเบียบ ดูคลาสสิก), ลายธงชาติอังกฤษ (ลายเส้นไขว้ทันสมัย) และลายสะกดจิต (ลายวงซ้อนสะดุดตา) ทุกลายช่วยลดเสียงสะท้อนได้ เลือกที่ความสวยงามและสไตล์ห้องเป็นหลัก",
  },
  {
    q: "มีขนาดและความหนาอะไรบ้าง?",
    a: "ขนาด 600×600 มม. และ 600×1200 มม. หนา 9 มม. และ 12 มม. สำหรับระบบทีบาร์ และแผ่นใหญ่ 1200×2400 มม. หนา 9.5 มม. และ 12.5 มม. สำหรับงานฝ้าฉาบเรียบ",
  },
  {
    q: "ใช้กับระบบฝ้าแบบไหนได้บ้าง?",
    a: "ใช้ได้ทั้งระบบทีบาร์และระบบฉาบเรียบ แนะนำให้บุฉนวนใยแก้วเหนือแผ่นเพื่อเพิ่มประสิทธิภาพการดูดซับเสียง",
  },
  {
    q: "เหมาะกับห้องหรืออาคารแบบไหน?",
    a: "เหมาะกับโรงเรียน มหาวิทยาลัย โถงอาคาร โรงพยาบาล ห้องประชุม และสำนักงาน โดยเฉพาะพื้นที่เพดานสูงหรือห้องกว้างที่มีเสียงก้อง",
  },
  {
    q: "ขอราคาโครงการอย่างไร?",
    a: "โทร 02-415-3676 หรือทัก Line @kaistandard เพื่อขอใบเสนอราคาและคำแนะนำจากทีมงานผู้เชี่ยวชาญกว่า 40 ปี",
  },
];

const SOUND_ABSORB_FAQS: FaqItem[] = [
  {
    q: "แผ่นซับเสียง KS-501 คืออะไร ต่างจากแผ่นอะคูสติกฝ้าเพดานอย่างไร?",
    a: "KS-501 เป็นแผ่นซับเสียงโพลีเอสเตอร์สำหรับบุผนัง ส่วนแผ่นอะคูสติกเป็นฝ้าเพดาน ทั้งคู่ช่วยลดเสียงสะท้อน แต่ KS-501 เน้นติดผนังและตกแต่งได้สวยงาม ค่าดูดซับเสียง NRC 0.80",
  },
  {
    q: "แผ่นซับเสียงกันเสียงทะลุผนัง (soundproof) ได้ไหม?",
    a: "KS-501 เน้นดูดซับเสียงสะท้อนภายในห้องให้เสียงคมชัดขึ้น ไม่ใช่การกันเสียงลอดผ่านผนัง หากต้องการกันเสียงเข้า-ออกห้อง แนะนำใช้ร่วมกับฉนวนกันเสียง SCG Zoundblock",
  },
  {
    q: "ถ้าลดเสียงระหว่างห้องเลือกชนิดไหนดี?",
    a: "แนะนำเลือกสินค้าที่มีค่า STC สูง อาทิเช่น ฉนวนกันเสียง SCG รุ่น Cylence Zoundblock",
  },
  {
    q: "แผ่นซับเสียงราคาเท่าไหร่ มีขนาดและสีอะไรบ้าง?",
    a: "ราคาแผ่นซับเสียงติดผนังแต่ละรุ่น ดังนี้",
    table: getSoundAbsorbPriceTable,
    notes: [
      "ราคายังไม่รวม VAT 7% / ราคาต่อ ตร.ม. คิดจากพื้นที่แผ่น ยังไม่รวมเศษตัด",
      "KS-501 หนา 9 มม. มีให้เลือก 54 สี สอบถามเฉดสีกับพนักงานขาย / KS-502 หนา 9 มม. สีดำ / SCG Cylence Zandera หนา 25 มม. (Scenera มี 17 สี)",
    ],
  },
  {
    q: "แผ่นซับเสียงติดตั้งอย่างไร?",
    a: "ติดตั้งง่ายด้วยกาว น้ำหนักเบา เหมาะกับงาน DIY และงานตกแต่งผนังทั่วไป",
  },
  {
    q: "แผ่นซับเสียงไม่ลามไฟไหม?",
    a: "แผ่นซับเสียงติดผนัง KS-501 ผ่านมาตรฐานการลามไฟ ASTM E84 Class A และ EN13501 Class B ส่วนแผ่นซับเสียง SCG Cylence Zandera (Scenera Collection) เป็นวัสดุไม่ลามไฟ หากต้องการข้อมูลสเปกเพิ่มเติม สอบถามได้ทาง Line @kaistandard หรือโทร 02-415-3676",
  },
  {
    q: "อยากได้แผ่นซับเสียงแบบหุ้มผ้า มีทางเลือกอื่นไหม?",
    a: "มี รุ่น SCG Cylence Zandera เป็นแผ่นกลาสวูลหุ้มผ้า หนา 25 มม. สำหรับงานตกแต่งพรีเมียม เป็นสินค้าสั่งผลิต ใช้เวลาประมาณ 2-3 สัปดาห์",
  },
  {
    q: "สั่งซื้อหรือขอราคาโครงการอย่างไร?",
    a: "โทร 02-415-3676 หรือทัก Line @kaistandard เพื่อขอใบเสนอราคาและคำแนะนำจากทีมงาน",
  },
];

// แป FAQ item. Optional extras (แป FAQ only):
// - priceTable: true → shows the price boxes (built from products.ts) under the answer
// - link → shows "อ่านเพิ่มเติม: <label>" under the answer
type RoofBattenFaq = {
  q: string;
  a: string;
  priceTable?: boolean;
  link?: { href: string; label: string };
};

const ROOF_BATTEN_FAQS: RoofBattenFaq[] = [
  {
    q: "แปหลังคาอลูซิงค์กับกัลวาไนซ์ ต่างกันอย่างไร?",
    a: "อลูซิงค์เคลือบอะลูมิเนียม-สังกะสี ทนสนิมและการกัดกร่อนได้ดีกว่า เหมาะกับงานที่ต้องการอายุการใช้งานยาว ส่วนกัลวาไนซ์เคลือบสังกะสี ราคาย่อมเยากว่า เหมาะกับงานทั่วไป เลือกตามงบและสภาพหน้างาน",
  },
  {
    q: "ควรเลือกแปหลังคาความหนาเท่าไหร่?",
    a: "เลือกตามน้ำหนักแผ่นหลังคาและระยะห่างจันทัน ยิ่งจันทันห่าง ยิ่งต้องใช้แปหนาขึ้น | 0.50 มม. งานคุมงบ หลังคาเบา เช่น โรงเรือน เพิงพัก | 0.55 มม. ความหนามาตรฐาน ใช้ได้กับงานต่อเติม กันสาด และบ้านพักอาศัยทั่วไป | 0.70 มม. จันทันห่างขึ้น หรือมีคนขึ้นเดินบนหลังคาบ่อย | 0.85 มม. งานโรงงาน โกดัง อาคารช่วงกว้าง ที่ต้องการลดจำนวนจันทัน | 1.00 มม. (เฉพาะรุ่นอลูซิงค์) โครงสร้างหลังคาที่รับน้ำหนักสูงสุด | หากไม่แน่ใจ ส่งแบบหรือระยะจันทันมาที่ Line @kaistandard ให้ทีมช่วยเลือกให้",
  },
  {
    q: "ระยะห่างแปหลังคา ควรเว้นกี่เซนติเมตร?",
    a: "ระยะห่างแปขึ้นอยู่กับวัสดุมุงหลังคาเป็นหลัก ไม่ได้ขึ้นกับความหนาของแป กระเบื้องลอนคู่ยาว 120 ซม. วางแปห่าง 100 ซม. กระเบื้องลอนคู่ยาว 150 ซม. วางแปห่าง 130 ซม. และแปตัวสุดท้ายด้านบนควรห่างจากปลายจันทัน 5 ซม. ส่วนหลังคาเมทัลชีท ระยะขึ้นกับความหนาแผ่นและองศาหลังคา แนะนำสอบถามทีมงานก่อนวางแป วางแปถี่เกินไปจะเปลืองของ วางห่างเกินไปหลังคาจะแอ่นและเสี่ยงรั่วตรงรอยต่อ",
  },
  {
    q: "แปหลังคา กับ เหล็กกล่อง ต่างกันยังไง?",
    a: "แปหลังคาเป็นเหล็กรูปพรรณที่ออกแบบมาเพื่อรองรับแผ่นหลังคาโดยเฉพาะ รับน้ำหนักได้ดีและติดตั้งได้รวดเร็วกว่า จึงเป็นตัวเลือกที่นิยมสำหรับอาคาร โรงงาน และโกดังที่ใช้หลังคาเมทัลชีทหรือวัสดุมุงทั่วไป ส่วนเหล็กกล่องมีข้อดีที่ใช้ทำผนังได้ด้วย จึงยืดหยุ่นในการใช้งานมากกว่า",
  },
  {
    q: "ราคาแปหลังคาเท่าไหร่?",
    a: "แปสำเร็จรูปยาว 3 และ 6 เมตร ราคาต่อเส้น ไม่รวม VAT แยกตามชนิดและความหนาตามตารางด้านล่าง งานโครงการสอบถามราคาพิเศษได้",
    priceTable: true,
  },
  {
    q: "แปสำเร็จรูปยาวกี่เมตร?",
    a: "มี 2 ความยาว ยาว 6 เมตรมีทุกรุ่น และยาว 3 เมตร (อลูซิงค์และกัลวาไนซ์ หนา 0.50 มม.) ขนย้ายง่าย เหมาะกับงานช่วงสั้น เช่น รั้วเมทัลชีท และสั่งตัดความยาวพิเศษได้ สอบถามทีมงาน",
  },
  {
    q: "แปหลังคาอยู่ส่วนไหนของหลังคา?",
    a: "แปวางขวางอยู่บนจันทัน เรียงเป็นแถวขนานกันไล่จากเชิงชายขึ้นไปจนถึงสันหลังคา ทำหน้าที่รับกระเบื้องหรือแผ่นเมทัลชีทที่มุงอยู่ด้านบน และเป็นจุดที่ยิงสกรูยึดวัสดุมุงหลังคา ถ้าแปไม่ได้ระดับ ผืนหลังคาที่วางทับจะเป็นคลื่นให้เห็นทันที",
  },
  {
    q: "แปสำเร็จรูป ต่างจากแปที่ตัดหน้างานยังไง?",
    a: "แปสำเร็จรูปขึ้นรูปมาจากโรงงานเป็นความยาวมาตรฐาน 6 เมตร หรือ 3 เมตร ขนาดหน้าตัดเท่ากันทุกเส้น และเคลือบผิวมาจากโรงงานทั้งเส้น ไม่ต้องตัดขึ้นรูปที่หน้างาน งานหลังคาจึงเสร็จเร็วขึ้น ถ้าหน้างานต้องการความยาวพิเศษ สั่งตัดได้",
    link: { href: "/articles/แปอลูซิงค์คืออะไร", label: "แปอลูซิงค์คืออะไร" },
  },
];

// oneRow = on phones the size buttons stay on one row you can swipe sideways.
function GroupChips({
  sections,
  oneRow = false,
}: {
  sections: { label: string; items: Product[] }[];
  oneRow?: boolean;
}) {
  const chips = sections
    .map((s, i) => ({ label: s.label, i }))
    .filter((c) => c.label !== "60*60ซม.");
  if (chips.length < 2) return null;
  return (
    <div
      className={
        oneRow
          ? "-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          : "mb-4 flex flex-wrap gap-2"
      }
    >
      {chips.map((c) => (
        <button
          key={c.i}
          type="button"
          onClick={() =>
            document
              .getElementById(`grp-${c.i}`)
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
          className={`border-primary text-primary hover:bg-primary rounded-full border py-1 transition hover:text-white ${
            oneRow
              ? "shrink-0 whitespace-nowrap px-2.5 text-xs sm:px-3 sm:text-sm"
              : "px-3 text-sm"
          }`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

// compact = acoustic page only: on phones the card becomes a horizontal row
// (small image left, text right). From sm (640px) up it is the normal card.
function ProductCard({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col rounded-lg border transition-shadow hover:shadow-lg"
    >
      <Card
        className={`group flex h-full gap-2 py-0 transition-shadow hover:shadow-lg ${
          compact ? "flex-row gap-0 sm:flex-col sm:gap-2" : "flex-col"
        }`}
      >
        <CardHeader className={compact ? "w-28 shrink-0 p-0 sm:w-auto" : "p-0"}>
          <div
            className={
              compact
                ? "relative aspect-square w-full overflow-hidden rounded-l-lg sm:aspect-[700/600] sm:rounded-l-none sm:rounded-t-lg"
                : "relative aspect-[700/600] w-full overflow-hidden rounded-t-lg"
            }
          >
            <Image
              src={product.image}
              alt={`${product.name}`}
              fill
              className={`object-cover transition-transform duration-300 group-hover:scale-105${product.categoryId === 8 ? " brightness-95" : ""}`}
            />
          </div>
        </CardHeader>
        <CardContent
          className={`flex flex-1 flex-col ${compact ? "min-w-0 p-3 sm:p-4" : "p-4"}`}
        >
          <CardTitle
            className={
              compact
                ? "mb-1 line-clamp-2 text-base sm:mb-2 sm:text-lg"
                : "mb-2 line-clamp-2 text-lg"
            }
          >
            {product.name}
          </CardTitle>
          {/* Full description stays in the page for Google; on phones it is only clipped to 2 lines. */}
          <CardDescription
            className={
              compact
                ? "mb-1 line-clamp-2 text-xs sm:mb-3 sm:line-clamp-5 sm:text-sm"
                : "mb-3 line-clamp-5 text-sm"
            }
          >
            {product.description}
          </CardDescription>
          <div className={compact ? "mt-auto pt-1 sm:pt-2" : "mt-auto pt-2"}>
            <div
              className={
                compact
                  ? "text-primary text-base font-semibold sm:mb-4 sm:text-lg"
                  : "text-primary mb-4 text-lg font-semibold"
              }
            >
              {product.price}
            </div>
            <div
              className={
                compact
                  ? "hidden items-center justify-end sm:flex"
                  : "flex items-center justify-end"
              }
            >
              <span className="border-primary text-primary group-hover:bg-primary rounded-md border px-3 py-1 text-sm transition-colors group-hover:text-white">
                ดูรายละเอียด
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

// compact = acoustic page only: on phones the 4 boxes become one row of small labels.
function TrustBar({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "mb-3 flex flex-wrap gap-1.5 sm:mb-4 sm:grid sm:grid-cols-4 sm:gap-2"
          : "mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
      }
    >
      {[
        { val: "40+ ปี", sub: "ประสบการณ์" },
        { val: "ราคาโรงงาน", sub: "ผู้ผลิตและผู้จัดจำหน่าย" },
        { val: "ส่งทั่วไทย", sub: "สต็อกพร้อมส่ง" },
        { val: "รับโครงการ", sub: "ทุกขนาด" },
      ].map((item) => (
        <div
          key={item.val}
          className={
            compact
              ? "rounded-full bg-gray-100 px-2.5 py-1 text-center sm:rounded-lg sm:border sm:bg-white sm:px-3 sm:py-2"
              : "rounded-lg border bg-white px-3 py-2 text-center"
          }
        >
          <p
            className={
              compact
                ? "text-xs font-medium text-gray-800 sm:text-sm sm:text-gray-900"
                : "text-sm font-medium text-gray-900"
            }
          >
            {item.val}
          </p>
          <p className={compact ? "hidden text-xs text-gray-500 sm:block" : "text-xs text-gray-500"}>
            {item.sub}
          </p>
        </div>
      ))}
    </div>
  );
}

// compact = acoustic page only: on phones text and button sit on one row.
function ProjectBar({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "mb-4 flex flex-row items-center gap-2 rounded-lg border bg-white px-3 py-2 sm:mb-6 sm:gap-3 sm:px-4 sm:py-3"
          : "mb-6 flex flex-col items-start gap-3 rounded-lg border bg-white px-4 py-3 sm:flex-row sm:items-center"
      }
    >
      {/* Phones (acoustic): one line only; the rest of the sentence stays in the page, hidden on phones. */}
      <p
        className={
          compact
            ? "min-w-0 flex-1 truncate text-xs text-gray-700 sm:whitespace-normal sm:text-sm"
            : "flex-1 text-sm text-gray-700"
        }
      >
        ราคาพิเศษสำหรับงานโครงการ
        <span className={compact ? "hidden sm:inline" : undefined}>
          {" "}— ติดต่อรับใบเสนอราคา
        </span>
      </p>
      <Link
        href="https://line.me/R/ti/p/@kaistandard"
        className={
          compact
            ? "shrink-0 rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-700 sm:px-4 sm:py-2 sm:text-sm"
            : "shrink-0 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
        }
      >
        ขอราคาโครงการ
      </Link>
    </div>
  );
}

function KaiStandardContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">ทำไมต้องไคสแตนดาร์ด</h2>
      <p className="text-muted-foreground text-sm leading-relaxed">
        เพราะเราเป็นผู้เชี่ยวชาญฝ้าเพดาน แผ่นอะคูสติก ยิปซั่มอะคูสติกมากกว่า 40 ปี
        ครอบคลุมโครงการทั่วประเทศ จัดส่งทั้งโครงการเอกชนและงานราชการ
      </p>
    </div>
  );
}

function AcousticContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">แผ่นอะคูสติกคืออะไร และเลือกแบบไหนดี?</h2>
      <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
        แผ่นอะคูสติก (Acoustic Board) คือวัสดุฝ้าเพดานที่ผลิตจากใยแร่
        ออกแบบมาเพื่อดูดซับเสียงสะท้อนและลดเสียงก้องภายในห้อง
        ต่างจากฝ้าทั่วไปที่สะท้อนเสียงกลับ
        แผ่นอะคูสติกจะดูดซับคลื่นเสียงไว้ทำให้เสียงในห้องชัดขึ้นและสบายหูมากขึ้น
        ค่า NRC (Noise Reduction Coefficient) คือตัวชี้วัดประสิทธิภาพ ยิ่งสูงยิ่งดูดซับเสียงได้มาก
        แผ่นของไคสแตนดาร์ดมีค่า NRC 0.55–0.65 ขึ้นอยู่กับความหนา
        เหมาะสำหรับทั้งงานโครงการขนาดใหญ่และงานตกแต่งภายใน
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "ห้องประชุม / สำนักงาน", text: "แนะนำ 600×1200×12mm. หรือ 14mm. ติดตั้งง่าย ราคาคุ้มค่า เสียงชัดในระยะ" },
          { title: "โรงพยาบาล / มหาวิทยาลัย / โรงแรม", text: "แนะนำ 600×1200×16mm. ประสิทธิภาพสูงสุด รับงานโครงการใหญ่" },
          { title: "ธนาคาร / อาคารสำนักงานราชการ", text: "โครงการที่ผ่านมานิยมรุ่นขอบบังใบ ซ่อนโครงทีบาร์ หน้าตาเรียบร้อย" },
        ].map((card) => (
          <div key={card.title} className="rounded-lg border bg-white p-4">
            <p className="mb-1 text-sm font-medium text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AcousticFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ACOUSTIC_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faqAnswerText(item),
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {ACOUSTIC_FAQS.map((item) => (
          <details
            key={item.q}
            className="group rounded-lg border bg-white"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className={`px-4 text-sm leading-relaxed text-gray-500 ${item.table ? "pb-2" : "pb-4"}`}>
              {item.a}
            </p>
            {item.table && <FaqPriceTable data={item.table()} notes={item.notes} />}
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

function ServiceHatchContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">ช่องเซอร์วิสคืออะไร?</h2>
      <p className="text-muted-foreground text-sm leading-relaxed">
        ช่องเซอร์วิสคือช่องที่เหมือนกับประตูของฝ้าเพดานติดตั้งในระบบฉาบเรียบ
        เพื่อเข้าไปทำการซ่อมแซมงานระบบข้างบน ทั้งงานระบบไฟฟ้า ประปา
        หรือระบบระบายอากาศ เป็นต้น มีทั้งแบบธรรมดาและทนชื้น
      </p>
    </div>
  );
}

function GypsumAcousticContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">แผ่นยิปซั่มลดเสียงสะท้อน เหมาะกับพื้นที่ไหนบ้าง?</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "โรงเรียน / มหาลัย", text: "อาคารหรือห้องเรียนมีการใช้มากเป็นลำดับต้นๆเนื่องด้วยมีการใช้งานจำนวนมาก แผ่นยิปซั่มลดเสียงสะท้อนเป็นวัสดุลดเสียงก้องที่สามารถควบคุมช่วยลดต้นทุนได้มาก" },
          { title: "โถง / โรงพยาบาล", text: "เนื่องด้วยมีพื้นที่และมีความสูงที่มากกว่าพื้นที่ทั่วไป ทำให้มีเสียงก้องมาก การใช้แผ่นยิปซั่มลดเสียงสะท้อนสามารถช่วยควบคุมเสียงได้ดีโดยเฉพาะกับห้องที่มีความสูง" },
          { title: "ห้องประชุม", text: "ห้องประชุมหรือสำนักงานมักจะมีการพูดคุยงานกันเกิดขึ้นและเสียงสะท้อนจะมากตาม แผ่นยิปซั่มลดเสียงสะท้อนช่วยลดปัญหาดังกล่าวได้ดี สามารถเลือกใช้ระบบทีบาร์และฉาบเรียบ" },
        ].map((card) => (
          <div key={card.title} className="rounded-lg border bg-white p-4">
            <p className="mb-1 text-sm font-medium text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function GypsumAcousticFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GYPSUM_ACOUSTIC_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {GYPSUM_ACOUSTIC_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-gray-500">
              {item.a}
            </p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

// NOTE: prices below are typed by hand from products.ts (all +VAT 7%).
// If a gypsum price changes, update GYPSUM_PRICES, GYPSUM_FAQS and the
// Google title/description in src/app/products/category/[slug]/page.tsx.
const GYPSUM_PRICES = [
  { type: "แผ่นยิปซั่มชนิดธรรมดา 9 มม.", price: "99 / 125 / 140 บาท", note: "บิ๊กบี 99 บาท / 125 บาท / ตราช้าง 140 บาท" },
  { type: "แผ่นยิปซั่มชนิดธรรมดา 12 มม.", price: "160 บาท", note: "" },
  { type: "แผ่นยิปซั่มชนิดทนชื้น 9 มม.", price: "170 บาท", note: "" },
  { type: "แผ่นยิปซั่มชนิดทนชื้น 12 มม.", price: "190 บาท", note: "" },
];

const GYPSUM_FAQS = [
  {
    q: "แผ่นยิปซั่ม 120x240 ราคาเท่าไหร่?",
    a: "แผ่นยิปซั่มขนาด 120x240 ซม. ราคา 99-190 บาท/แผ่น (ไม่รวม VAT 7%) ชนิดธรรมดา 9 มม. ราคา 99-140 บาท ชนิดธรรมดา 12 มม. ราคา 160 บาท ชนิดทนชื้น 9 มม. ราคา 170 บาท และชนิดทนชื้น 12 มม. ราคา 190 บาท",
  },
  {
    q: "แผ่นยิปซั่มชนิดธรรมดากับชนิดทนชื้นต่างกันอย่างไร?",
    a: "ชนิดธรรมดาเหมาะกับฝ้าเพดานและผนังภายในอาคารทั่วไป ส่วนชนิดทนชื้นทนความชื้นได้เป็นพิเศษ เหมาะกับห้องครัว ห้องน้ำ หรือพื้นที่ที่มีความชื้นบ่อยครั้ง ช่วยให้ฝ้าคงทนและสวยงามได้นานกว่า",
  },
  {
    q: "แผ่นยิปซั่ม 9 มม. กับ 12 มม. ใช้ต่างกันอย่างไร?",
    a: "แผ่นหนา 9 มม. น้ำหนักเบา นิยมใช้ทำฝ้าเพดานฉาบเรียบ ส่วนแผ่นหนา 12 มม. หนาและแข็งแรงกว่า นิยมใช้กับงานผนังหรืองานที่ต้องการความแข็งแรงมากขึ้น ทั้งสองความหนามีขนาด 120x240 ซม.",
  },
];

function GypsumContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">แผ่นยิปซั่ม 120x240 ราคาเท่าไหร่?</h2>
      <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
        แผ่นยิปซั่มขนาด 120x240 ซม. ราคา 99-190 บาท/แผ่น (ไม่รวม VAT 7%)
        มีทั้งชนิดธรรมดาและชนิดทนชื้น หนา 9 มม. และ 12 มม.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {GYPSUM_PRICES.map((row) => (
          <div key={row.type} className="rounded-lg border bg-white p-4">
            <p className="mb-1 text-sm font-medium text-gray-900">{row.type}</p>
            <p className="text-sm text-gray-700">ราคา {row.price}/แผ่น</p>
            {row.note && <p className="mt-1 text-xs text-gray-500">{row.note}</p>}
          </div>
        ))}
      </div>
      <h2 className="mb-3 mt-8 text-xl font-semibold">แผ่นยิปซั่มคืออะไร?</h2>
      <p className="text-muted-foreground text-sm leading-relaxed">
        วัสดุตกแต่งภายใน ใช้สำหรับปิดผิวโครงเคร่าฝ้าเพดานหรือผนัง ติดตั้งได้ง่าย
        มีทั้งรูปแบบธรรมดาและทนชื้น นิยมใช้กับอาคารทั่วไป สำนักงาน หรือบ้าน
      </p>
    </div>
  );
}

function GypsumFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GYPSUM_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {GYPSUM_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-gray-500">
              {item.a}
            </p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

function CeilingFrameContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">เลือกระบบโครงเคร่าฝ้าเพดานแบบไหนดี?</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { title: "ระบบทีบาร์", text: "ใช้กับอาคารสำนักงาน อาคารราชการ เหมาะสำหรับพื้นที่ที่ไม่ต้องการความยุ่งยากในการดูแลและติดตั้ง สามารถใช้ได้กับแผ่นขนาด 60x120ซม. และ 60x60ซม." },
          { title: "ระบบฉาบเรียบ", text: "เหมาะกับอาคารที่ต้องการความสวยงามไม่ต้องการโชว์ตัวโครงแผ่น อาทิเช่น โรงพยาบาล ห้างสรรพสินค้า โรงแรม แนะนำใช้แผ่นที่มีขนาด 120x240ซม. เพื่อประหยัดเวลาในการติดตั้ง" },
        ].map((card) => (
          <div key={card.title} className="rounded-lg border bg-white p-4">
            <p className="mb-1 text-sm font-medium text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TBarContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">แผ่นฝ้าทีบาร์เลือกแบบไหนดี?</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { title: "แบบลดเสียงสะท้อน", text: "เหมาะสำหรับอาคารที่มีการเกิดเสียงพูดคุยกันมาก เช่น ออฟฟิศ ห้องประชุม อาคารสาธารณะ มีขนาด 60x60ซม. และ 60x120ซม. เพื่อให้เหมาะสมกับขนาดของห้อง มีน้ำหนักที่เบาและเป็นวัสดุลดเสียงสะท้อนที่คุ้มค่า" },
          { title: "แบบเรียบ", text: "เหมาะสำหรับอาคารที่ต้องการโดดเด่นด้วยหน้าตาที่เรียบและสามารถทำความสะอาดได้ง่าย" },
        ].map((card) => (
          <div key={card.title} className="rounded-lg border bg-white p-4">
            <p className="mb-1 text-sm font-medium text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const TBAR_FAQS = [
  {
    q: "แผ่นฝ้าทีบาร์ปรุลาย ลดเสียงก้อง คืออะไร?",
    a: "แผ่นฝ้าทีบาร์ผิวปรุลาย (ลายหนอน / ลายมด) ที่ช่วยดูดซับและลดเสียงก้องภายในห้อง ต่างจากฝ้าทีบาร์ผิวเรียบทั่วไปที่สะท้อนเสียงกลับ ทำให้เสียงพูดในห้องชัดขึ้น เหมาะกับออฟฟิศ ห้องประชุม คาเฟ่ และร้านอาหารครับ",
  },
  {
    q: "ฝ้าทีบาร์ปรุลาย ต่างจากฝ้าทีบาร์ธรรมดายังไง?",
    a: "ผิวปรุลายช่วยลดเสียงสะท้อนและเสียงก้อง ส่วนฝ้าทีบาร์ผิวเรียบเน้นหน้าตาเรียบและทำความสะอาดง่าย แต่ไม่ได้ช่วยเรื่องเสียงครับ ถ้าห้องมีเสียงก้องเยอะ แนะนำแบบปรุลาย",
  },
  {
    q: "ราคาแผ่นฝ้าทีบาร์ของไคสแตนดาร์ดเท่าไหร่?",
    a: "เริ่มต้นประมาณ 46–115 บาท/แผ่น ขึ้นอยู่กับขนาด (60×60 / 60×120 ซม.) และความหนา (9 / 12 มม.) ยังไม่รวม VAT 7% งานโครงการมีราคาพิเศษ ขอใบเสนอราคาได้ที่ 02-415-3676 หรือ Line @kaistandard",
  },
  {
    q: "เหมาะกับห้องหรืออาคารแบบไหน?",
    a: "ออฟฟิศ ห้องประชุม คาเฟ่ ร้านอาหาร โชว์รูม สถานศึกษา และอาคารสาธารณะ ทุกที่ที่ต้องการลดเสียงก้อง แต่ไม่แนะนำพื้นที่ที่ชื้นมากครับ",
  },
  {
    q: "ทำไมต้องซื้อฝ้าทีบาร์กับไคสแตนดาร์ด?",
    a: "เพราะเราเป็นโรงงานผลิตเอง ปรุลายเองทุกแผ่น คุมคุณภาพเอง ได้ราคาโรงงานโดยตรง สั่งได้ตั้งแต่ขั้นต่ำเพียง 1 กล่อง ใช้เวลาผลิตประมาณ 3–7 วัน (ขึ้นอยู่กับจำนวน) พร้อมประสบการณ์กว่า 40 ปี และรับงานโครงการทั่วประเทศครับ",
  },
];

function TBarFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: TBAR_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {TBAR_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-gray-500">
              {item.a}
            </p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

function SoundAbsorbContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">แผ่นซับเสียงติดผนัง เลือกแบบไหนดี?</h2>
      <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
        แผ่นซับเสียงโพลีเอสเตอร์ (Polyester / PET Acoustic Panel) เป็นวัสดุซับเสียงที่ทำจากเส้นใยโพลีเอสเตอร์ (PET)
        อัดขึ้นรูปเป็นแผ่น ผิวสัมผัสนุ่มแบบสักหลาด (เฟลท์) เนื้อในมีรูพรุนจำนวนมาก
        เมื่อเสียงเดินทางมากระทบ เนื้อวัสดุจะเก็บพลังงานเสียงส่วนหนึ่งเอาไว้แทนการสะท้อนกลับ
        ผลคือเสียงก้องและเสียงสะท้อนภายในห้องลดลง รุ่น KS-501 ของไคสแตนดาร์ดให้ค่าดูดซับเสียง NRC 0.80 (ระดับการดูดซับเสียง Class B)
        มีให้เลือก 54 สี และ 3 ขนาด เหมาะกับทั้งงานตกแต่งผนังและการควบคุมเสียงภายในห้อง
        ใช้ทำผนังซับเสียงในห้องประชุม ออฟฟิศ และบ้าน ติดกาวบนผนังเดิมได้เลย
        หากต้องการรุ่นราคาประหยัด มี KS-502 วัสดุใยโพลีเอสเตอร์ (PET) เหมือนกัน ความหนาแน่น 1,350 gsm สีดำ ราคาเริ่ม 350 บาท
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "ห้องประชุม / สำนักงาน", text: "เหมาะสำหรับการประชุมหรือสำนักงาน ติดผนังช่วยลดเสียงก้องในห้องประชุมและออฟฟิศ โดยเฉพาะออฟฟิศแบบเปิด ค่าดูดซับเสียง NRC 0.80 ทำให้เสียงพูดชัดขึ้น มีให้เลือก 54 สี เลือกให้เข้ากับโทนออฟฟิศสไตล์โมเดิร์น" },
          { title: "โฮมเธียเตอร์ / ห้องฟังเพลง / ห้องอัดคอนเทนต์", text: "เหมาะกับห้องดูหนัง ฟังเพลง และห้องไลฟ์สดที่ต้องการเสียงคมชัด ติดตั้งง่ายด้วยกาว เหมาะกับงาน DIY หรือการไลฟ์สตรีมในห้องขนาดเล็กอีกด้วย" },
          { title: "คาเฟ่ / ร้านค้า / โชว์รูม", text: "สลับสีแผ่นสร้างลวดลายบนผนังได้อิสระ ทั้งซับเสียงและเป็นของตกแต่ง ผลิตจากใยโพลีเอสเตอร์รีไซเคิล สำหรับร้านค้าและคาเฟ่ที่มีเสียงคนจอแจตลอด ช่วยลดเสียงก้องได้มาก" },
        ].map((card) => (
          <div key={card.title} className="rounded-lg border bg-white p-4">
            <p className="mb-1 text-sm font-medium text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-gray-700">
        อ่านเพิ่มเติม:{" "}
        <Link href="/articles/แผ่นซับเสียงแบบไหนดี" className="text-primary underline">
          แผ่นซับเสียงแบบไหนดี
        </Link>
        {" · "}
        <Link href="/articles/แผ่นซับเสียงโพลีเอสเตอร์คืออะไร" className="text-primary underline">
          แผ่นซับเสียงโพลีเอสเตอร์คืออะไร
        </Link>
      </p>
    </div>
  );
}

// แผ่นซับเสียง page only: "starting price" line above the product grid.
// Each starting price is read from products.ts (lowest price of the products
// whose name contains the key), so it updates by itself when a price changes.
const SOUND_ABSORB_PRICE_ROWS = [
  { key: "KS-502", label: "KS-502 รุ่นประหยัด" },
  { key: "KS-501", label: "KS-501 54 สี" },
  { key: "Zandera", label: "SCG Zandera หุ้มผ้า" },
];

function getSoundAbsorbStartPrice(key: string) {
  const prices = products
    .filter((p) => p.categoryId === SOUND_ABSORB_CATEGORY_ID && p.name.includes(key))
    .map((p) => {
      const m = String(p.price ?? "").match(/\d[\d,]*/);
      return m ? Number(m[0].replace(/,/g, "")) : NaN;
    })
    .filter((n) => !Number.isNaN(n));
  return prices.length > 0 ? Math.min(...prices) : null;
}

function SoundAbsorbPriceLine() {
  const rows = SOUND_ABSORB_PRICE_ROWS.map((r) => ({
    ...r,
    price: getSoundAbsorbStartPrice(r.key),
  })).filter((r) => r.price !== null);
  if (rows.length === 0) return null;
  return (
    <div className="mb-6 rounded-lg border bg-white px-4 py-3">
      <p className="mb-2 text-sm font-semibold text-gray-900">
        แผ่นซับเสียงติดผนัง ราคาเริ่มต้น (ไม่รวม VAT 7%)
      </p>
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-700">
        {rows.map((r) => (
          <span key={r.key}>
            {r.label} เริ่ม{" "}
            <span className="text-primary font-semibold">
              {r.price!.toLocaleString("en-US")} บาท
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

// แผ่นซับเสียง page only: SCG Zandera section, sits under the KS-501 section.
// NOTE: prices below are typed by hand from products.ts (all +VAT 7%).
// If a Zandera price changes, update this block too.
function ZanderaContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">แผ่นซับเสียง SCG Cylence Zandera แบบหุ้มผ้า</h2>
      <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
        แผ่นซับเสียง SCG รุ่น Cylence Zandera ผลิตจากใยแก้วอัดขึ้นรูปเป็นแผ่นแข็ง หุ้มผ้า หนา 25 มม.
        ใช้บุผนังตกแต่งและลดเสียงก้องภายในห้อง เหมาะกับห้องนั่งเล่น โฮมเธียเตอร์ ห้องประชุม
        ห้องอัดเสียง และห้องคาราโอเกะ มี 2 รุ่นให้เลือก
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          {
            title: "Cylence Zandera รุ่นมาตรฐาน",
            text: "ขนาด 30x30 / 60x60 / 60x120 ซม. ราคา 209 / 599 / 1,199 บาท/แผ่น (+VAT 7%) สินค้าสั่งผลิต ใช้เวลาประมาณ 2-3 สัปดาห์",
          },
          {
            title: "Cylence Zandera (Scenera Collection)",
            text: "ผ้าเคลือบสารกันน้ำ เช็ดทำความสะอาดได้ ค่าดูดซับเสียง NRC 0.75 มีให้เลือก 17 สี ขนาด 30x30 / 60x60 / 60x120 ซม. ราคา 255 / 758 / 1,517 บาท/แผ่น (+VAT 7%)",
          },
        ].map((card) => (
          <div key={card.title} className="rounded-lg border bg-white p-4">
            <p className="mb-1 text-sm font-medium text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SoundAbsorbFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SOUND_ABSORB_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faqAnswerText(item),
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {SOUND_ABSORB_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className={`px-4 text-sm leading-relaxed text-gray-500 ${item.table ? "pb-2" : "pb-4"}`}>
              {item.a}
            </p>
            {item.table && <FaqPriceTable data={item.table()} notes={item.notes} />}
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

// แป category page only: price list grouped by coating, built straight from
// products.ts (categoryId 3). Prices and links update by themselves when a
// product is added or a price changes — nothing is typed in here by hand.
const ROOF_BATTEN_COATINGS = ["อลูซิงค์", "กัลวาไนซ์", "สังกะสี"];

function getRoofBattenPriceGroups() {
  const groups: {
    coating: string;
    rows: { label: string; thick: string; length: string; price: string; slug: string }[];
  }[] = [];
  for (const p of products) {
    if (p.categoryId !== ROOF_BATTEN_CATEGORY_ID) continue;
    const coating =
      ROOF_BATTEN_COATINGS.find((c) => p.name.includes(c)) ?? "อื่นๆ";
    const thick = p.name.match(/(\d+(?:\.\d+)?)\s*มม/);
    // Some names drop the decimal point ("055 มม") — show it as 0.55.
    const thickText = thick
      ? /^0\d{2}$/.test(thick[1])
        ? `0.${thick[1].slice(1)}`
        : thick[1]
      : null;
    const priceNum = String(p.price ?? "").match(/\d[\d,]*/);
    const len = p.name.match(/ยาว\s*(\d+)\s*เมตร/);
    const row = {
      thick: thickText ? `${thickText} มม.` : p.name,
      length: len ? `${len[1]} ม.` : "-",
      label: thickText
        ? `หนา ${thickText} มม.${p.name.includes("ยาว 3 เมตร") ? " (ยาว 3 ม.)" : ""}`
        : p.name,
      price: priceNum ? `${priceNum[0]} บาท` : String(p.price ?? ""),
      slug: p.slug,
    };
    let group = groups.find((g) => g.coating === coating);
    if (!group) {
      group = { coating, rows: [] };
      groups.push(group);
    }
    group.rows.push(row);
  }
  return groups;
}

function RoofBattenContentSection() {
  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-3 text-xl font-semibold">แปหลังคาคืออะไร? เลือกใช้ยังไง?</h2>
      <p className="text-muted-foreground text-sm leading-relaxed">
        แปหลังคา คือเหล็กที่ติดตั้งบนจันทัน รองรับแผ่นหลังคาหรือเมทัลชีทและกระจายน้ำหนัก
        เลือกความหนาตามระยะห่างจันทันและน้ำหนักหลังคา ยิ่งหนายิ่งรับแรงได้มาก
        แปสำเร็จรูปของเรายาว 3 และ 6 เมตร หนา 0.50–1.00 มม. อ่านเพิ่มเติม:{" "}
        <Link href="/articles/แปหลังคาคืออะไร" className="text-primary underline">
          แปหลังคาคืออะไร
        </Link>
      </p>
    </div>
  );
}

// แป FAQ price table: ชนิด / ความหนา / ความยาว / บาท/เส้น, built from products.ts.
// Each ความหนา cell links to its product page.
function getRoofBattenPriceTable(): PriceTableData {
  return {
    headers: ["ชนิด", "ความหนา", "ความยาว", "บาท/เส้น"],
    rows: getRoofBattenPriceGroups().flatMap((g) =>
      g.rows.map((r) => ({
        cells: [
          { text: g.coating },
          { text: r.thick, href: `/products/${r.slug}` },
          { text: r.length },
          { text: r.price.replace(/\s*บาท$/, "") },
        ],
        speech: `แป${g.coating} ${r.label} ${r.price}`,
      }))
    ),
  };
}

// Plain-text version of the price boxes, for the FAQ data Google reads.
function getRoofBattenPriceText() {
  return getRoofBattenPriceGroups()
    .map(
      (g) =>
        `แป${g.coating}: ` +
        g.rows.map((r) => `${r.label} ${r.price}`).join(", ")
    )
    .join(" | ");
}

function RoofBattenFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ROOF_BATTEN_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.priceTable
          ? `${item.a} ${getRoofBattenPriceText()}`
          : item.a,
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {ROOF_BATTEN_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-gray-500">
              {item.a}
              {item.link && (
                <>
                  {" "}อ่านเพิ่มเติม:{" "}
                  <Link href={item.link.href} className="text-primary underline">
                    {item.link.label}
                  </Link>
                </>
              )}
            </p>
            {item.priceTable && <FaqPriceTable data={getRoofBattenPriceTable()} />}
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

const CILAI_FAQS = [
  {
    q: "ซีลายยาวกี่เมตร?",
    a: "ซีลาย หรือ ซีไลน์ (C-Line) ของไคสแตนดาร์ด ยาว 4 เมตรต่อเส้น ทั้งเบอร์ 24 และเบอร์ 26 รุ่นตราช้าง (SCG) ก็ยาว 4 เมตรเช่นกัน",
  },
  {
    q: "ซีลายเบอร์ 24 กับเบอร์ 26 ต่างกันอย่างไร?",
    a: "เบอร์ 24 หนากว่าและแข็งแรงกว่า น้ำหนัก 0.80-0.85 กก./เส้น รับน้ำหนักแผ่นฝ้าได้ดีกว่า ราคา 36 บาท ส่วนเบอร์ 26 เบากว่าและประหยัดกว่า น้ำหนัก 0.60-0.65 กก./เส้น ราคา 32 บาท เหมาะกับงานที่ต้องการคุมงบ (ซีไลน์เบอร์ 24 กับ ซีลายเบอร์ 24 คือตัวเดียวกัน แค่คนเรียกและสะกดต่างกัน)",
  },
  {
    q: "ซีลายราคาเท่าไหร่?",
    a: "ซีลาย หรือ ซีไลน์ เบอร์ 26 ราคา 32 บาท/เส้น และเบอร์ 24 ราคา 36 บาท/เส้น (ยังไม่รวม VAT 7%) ถ้าต้องการรุ่นตราช้าง SCG มี ซีลายพลัสลายน์ ราคา 54 บาท และ ซีลายโปรลายน์ ราคา 80 บาท งานโครงการมีราคาพิเศษ สอบถามโทร 02-415-3676 หรือ Line @kaistandard",
  },
  {
    q: "ซีลายใช้คู่กับอะไร?",
    a: "ซีลายหรือซีไลน์ ใช้คู่กับฉากริม 1 นิ้ว ยาว 2.40 เมตร ราคา 16 บาท เพื่อยึดขอบฝ้าเข้ากับผนัง ทำให้ได้ระบบฝ้าเพดานฉาบเรียบครบชุด ถ้าเลือกรุ่นตราช้าง SCG ใช้คู่กับโครงริมพลัส ราคา 20 บาท หรือ โครงริมโปร ราคา 29.75 บาท ตามเบอร์ที่เลือก",
  },
];
function CilaiFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CILAI_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {CILAI_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-gray-500">
              {item.a}
            </p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

const INSULATION_FAQS = [
  {
    q: "ฉนวนใยหิน คือแร่ใยหิน (แอสเบสตอส) หรือไม่ อันตรายไหม?",
    a: "ไม่ใช่ เป็นวัสดุคนละชนิดกัน แต่ชื่อภาษาไทยคล้ายกันจึงทำให้สับสนบ่อย ฉนวนใยหิน (Stone Wool) ผลิตจากหินธรรมชาติหลอมเหลวแล้วปั่นเป็นเส้นใย ส่วนแร่ใยหิน (Asbestos) เป็นแร่ธรรมชาติที่แตกตัวเป็นเส้นใยละเอียดมาก เอกสารข้อมูลทางเทคนิคของ SCG Stone Wool ระบุชัดเจนว่าไม่มีส่วนผสมของแร่ใยหิน (Non-Asbestos)",
  },
  {
    q: "ตอนติดตั้งต้องระวังอะไรบ้าง?",
    a: "เส้นใยอาจทำให้คันผิวหนังชั่วคราวขณะตัดและติดตั้ง แนะนำให้สวมถุงมือ เสื้อแขนยาว หน้ากากกันฝุ่น และแว่นตา ตัดในบริเวณที่อากาศถ่ายเท และล้างด้วยน้ำเย็นก่อนน้ำอุ่น หลังติดตั้งเสร็จฉนวนจะอยู่หลังฝ้าหรือในผนัง ไม่มีการฟุ้งกระจายออกมา",
  },
  {
    q: "ฉนวนใยหินติดไฟหรือไม่?",
    a: "ไม่ติดไฟและไม่ลามไฟ SCG Stone Wool ผ่านการทดสอบระดับ Class A ตามมาตรฐาน AS 1530.1:2024 และมีจุดหลอมเหลวมากกว่า 1,000 องศาเซลเซียส",
  },
  {
    q: "ควรเลือกความหนาแน่นเท่าไหร่?",
    a: "งานฝ้าเพดานและผนังเบาทั่วไปใช้ 40 กก./ลบ.ม. ก็เพียงพอ ค่าต้านทานความร้อนที่ความหนา 50 มม. ใกล้เคียงกันทุกความหนาแน่น (R = 1.4-1.5 m²K/W) ความหนาแน่นที่สูงขึ้นจะทนอุณหภูมิใช้งานได้สูงกว่า คือ 40 กก. ทน 350°C, 60 กก. ทน 450°C, 80 และ 100 กก. ทน 650°C จึงเหมาะกับงานอุตสาหกรรมและงานระบบเครื่องจักรมากกว่า",
  },
  {
    q: "ถ้าอยากกันความร้อนให้ได้มากขึ้น ควรเพิ่มความหนาแน่นหรือความหนา?",
    a: "ควรเพิ่มความหนา ที่ความหนา 50 มม. ค่าต้านทานความร้อนอยู่ที่ประมาณ 1.4 m²K/W แต่ที่ 75 มม. เพิ่มเป็น 2.1 และที่ 100 มม. เพิ่มเป็น 2.8-3.0 ซึ่งต่างกันชัดเจนกว่าการเพิ่มความหนาแน่นมาก สอบถามความหนาอื่นได้ที่ 02-415-3676 หรือ Line @kaistandard",
  },
  {
    q: "ฉนวนใยหิน ต่างจาก ฉนวนใยแก้ว อย่างไร?",
    a: "ใยหินมีความหนาแน่นสูงกว่าและทนอุณหภูมิได้สูงกว่ามาก จึงเหมาะกับงานที่ต้องการกันไฟและกันเสียง ส่วนใยแก้วเบากว่าและราคาถูกกว่า เหมาะกับงานกันความร้อนฝ้าเพดานทั่วไป ทางร้านมีทั้งสองแบบ",
  },
];

function InsulationFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: INSULATION_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {INSULATION_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-gray-500">
              {item.a}
            </p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

const ROOF_INSULATION_FAQS = [
  {
    q: "ฉนวนกันความร้อนหลังคา FSO-G, CRB-G และ Super Cool-G ต่างกันยังไง?",
    a: "ทั้ง 3 รุ่นเป็นฉนวนใยแก้ว SCG สำหรับงานหลังคา มาตรฐาน มอก. 487-2568 ต่างกันที่การปิดผิว FSO-G ปิดอลูมิเนียมฟอยล์เสริมแรง 3 ทาง 1 ด้าน CRB-G ปิด 2 ด้าน และ Super Cool-G หุ้มฟอยล์รอบด้านครับ",
  },
  {
    q: "ฉนวนกันความร้อนหลังคา 1 ม้วนปูได้กี่ ตร.ม.?",
    a: "FSO-G และ CRB-G หนา 25 มม. ม้วน 1x30 ม. ปูได้ 30 ตร.ม. หนา 50 มม. ม้วน 1x15 ม. ปูได้ 15 ตร.ม. ส่วน Super Cool-G ม้วน 1x10 ม. ปูได้ 10 ตร.ม. ต่อม้วนครับ",
  },
  {
    q: "ราคาฉนวนกันความร้อนใต้หลังคาเท่าไหร่?",
    a: "ราคาต่อม้วน ไม่รวม VAT 7% — Super Cool-G หนา 25 มม. 999 บาท / 50 มม. 1,350 บาท, FSO-G หนา 25 มม. 2,250 บาท / 50 มม. 1,700 บาท, CRB-G หนา 25 มม. 3,150 บาท / 50 มม. 2,200 บาท สอบถามราคาโครงการทาง Line @kaistandard หรือโทร 02-415-3676 ครับ",
  },
  {
    q: "ฉนวนหนา 25 มม. กับ 50 มม. เท่ากับกี่นิ้ว?",
    a: "หนา 25 มม. ประมาณ 1 นิ้ว และหนา 50 มม. ประมาณ 2 นิ้วครับ",
  },
  {
    q: "ความหนาแน่น 12 และ 16 กก./ลบ.ม. คืออะไร?",
    a: "คือน้ำหนักใยแก้วต่อ 1 ลูกบาศก์เมตร ตัวเลขยิ่งสูง เนื้อใยแก้วยิ่งแน่นครับ",
  },
];

const ROOF_INSULATION_LINKS = [
  { label: "ฉนวนกันความร้อนหลังคา คืออะไร?", href: "/articles/ฉนวนกันความร้อนหลังคาคืออะไร" },
  { label: "ฉนวน Stay Cool / ฉนวนใยหิน ปูบนฝ้า", href: "/products/category/ฉนวนกันความร้อน" },
  { label: "แปหลังคา แปสำเร็จรูป", href: "/products/category/แปหลังคา แปสำเร็จรูป" },
];

function RoofInsulationFaqSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ROOF_INSULATION_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="mt-10 border-t pt-8">
      <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-gray-500">ดูเพิ่ม:</span>
        {ROOF_INSULATION_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-md border px-3 py-1.5 text-blue-700 hover:bg-gray-50"
          >
            {link.label} →
          </Link>
        ))}
      </div>
      <h2 className="mb-4 text-xl font-semibold">คำถามที่พบบ่อย (FAQ)</h2>
      <div className="space-y-3">
        {ROOF_INSULATION_FAQS.map((item) => (
          <details key={item.q} className="group rounded-lg border bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-gray-900 [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span className="shrink-0 text-gray-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-gray-500">
              {item.a}
            </p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}

function CilaiSystemBox() {
  const cards = [
    {
      title: "แผ่นยิปซั่มมาตรฐานในระบบฉาบเรียบ",
      text: "แผ่นยิปซั่มขนาด 120x240 ซม. ยึดบนโครงซีลายเพื่อทำฝ้าเพดานฉาบเรียบ พื้นผิวเรียบพร้อมฉาบรอยต่อและทาสีทับ เหมาะกับบ้านพักอาศัย สำนักงาน และอาคารทั่วไป",
      href: "/products/category/แผ่นยิปซั่ม",
    },
    {
      title: "แผ่นอะคูสติกขนาด 60ซม.x120ซม. ในระบบฉาบเรียบ",
      text: "แผ่นฝ้าอะคูสติก 60x120 ซม. ช่วยลดเสียงสะท้อนในห้อง ติดตั้งในระบบฝ้าฉาบเรียบได้ ค่าดูดซับเสียง NRC สูง เหมาะกับห้องประชุมและสำนักงาน",
      href: "/products/category/แผ่นอะคูสติก",
    },
  ];
  return (
    <div className="mt-12 border-t pt-10">
      <h2 className="mb-6 text-2xl font-semibold">ใช้กับฝ้าเพดานแบบไหนดี?</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="block rounded-lg border bg-white p-4 transition-shadow hover:border-gray-300 hover:shadow-md"
          >
            <p className="mb-1 text-sm font-semibold text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function SystemChooserBox() {
  const cards = [
    {
      title: "ระบบทีบาร์",
      text: "เหมาะกับอาคารสำนักงานและอาคารราชการที่ต้องการความสะดวกในการดูแลและติดตั้ง รองรับแผ่นขนาด 60×120 ซม. และ 60×60 ซม.",
      href: "/products/category/แผ่นฝ้าทีบาร์",
    },
    {
      title: "ระบบฉาบเรียบ",
      text: "เหมาะกับอาคารที่เน้นความสวยงามและไม่ต้องการโชว์โครงแผ่น เช่น โรงพยาบาล ห้างสรรพสินค้า โรงแรม แนะนำแผ่นขนาด 120×240 ซม. เพื่อลดเวลาการติดตั้ง",
      href: "/products/category/ซีลาย",
    },
  ];
  return (
    <div className="mt-12 border-t pt-10">
      <h2 className="mb-6 text-2xl font-semibold">เลือกระบบโครงเคร่าฝ้าเพดานแบบไหนดี?</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="block rounded-lg border bg-white p-4 transition-shadow hover:border-gray-300 hover:shadow-md"
          >
            <p className="mb-1 text-sm font-semibold text-gray-900">{card.title}</p>
            <p className="text-xs leading-relaxed text-gray-500">{card.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function ProductsClientPage({
  selectedCategory,
}: {
  selectedCategory: number;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [catOpen, setCatOpen] = useState(false);
  const isAcoustic = selectedCategory === ACOUSTIC_CATEGORY_ID;
  const isServiceHatch = selectedCategory === SERVICE_HATCH_CATEGORY_ID;
  const isGypsumAcoustic = selectedCategory === GYPSUM_ACOUSTIC_CATEGORY_ID;
  const isGypsum = selectedCategory === GYPSUM_CATEGORY_ID;
  const isCeilingFrame = selectedCategory === CEILING_FRAME_CATEGORY_ID;
  const isTBar = selectedCategory === TBAR_CATEGORY_ID;
  const isSoundAbsorb = selectedCategory === SOUND_ABSORB_CATEGORY_ID;
  const isRoofBatten = selectedCategory === ROOF_BATTEN_CATEGORY_ID;
  const isCilai = selectedCategory === CILAI_CATEGORY_ID;
  const isInsulation = selectedCategory === INSULATION_CATEGORY_ID;
  const isRoofInsulation = selectedCategory === ROOF_INSULATION_CATEGORY_ID;
  const isCategoryPage = selectedCategory !== -1;
  // Phone layout (small labels, one-row search, product rows) on every product page.
  const compactMobile = true;

  const term = searchTerm.trim().toLowerCase();
  const isSearching = term.length > 0;

  const filteredProducts = products.filter((product) => {
    // While searching, ignore the category and look at ALL products.
    const matchesCategory =
      isSearching ||
      selectedCategory === -1 ||
      product.categoryId === selectedCategory;
    const matchesSearch =
      !isSearching ||
      product.name.toLowerCase().includes(term) ||
      (product.description || "").toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  const perPage = isSearching
    ? PRODUCTS_PER_PAGE
    : isCeilingFrame
    ? CEILING_FRAME_PRODUCTS_PER_PAGE
    : isCilai
    ? CILAI_PRODUCTS_PER_PAGE
    : isGypsumAcoustic
    ? GYPSUM_ACOUSTIC_PRODUCTS_PER_PAGE
    : isTBar
    ? TBAR_PRODUCTS_PER_PAGE
    : isRoofBatten
    ? ROOF_BATTEN_PRODUCTS_PER_PAGE
    : PRODUCTS_PER_PAGE;
  const totalPages = Math.ceil(filteredProducts.length / perPage);
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  const startIndex = (safePage - 1) * perPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + perPage
  );

  return (
    <div className="bg-background min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold md:text-2xl">
            {selectedCategory === -1
              ? "สินค้าของเรา"
              : CATEGORY_HEADINGS[selectedCategory]?.h1 ??
                categories.find((c) => c.id === selectedCategory)?.name}
          </h1>
          <p className="text-muted-foreground mb-4 text-sm">
            {selectedCategory === -1
              ? "เลือกชมประเภทสินค้าที่หลากหลายและครอบคลุมสำหรับการใช้งานในที่พักอาศัย อาคารพาณิชย์ และอุตสาหกรรม"
              : CATEGORY_HEADINGS[selectedCategory]?.subtitle ??
                CATEGORY_SUBTITLES[selectedCategory] ??
                `${categories.find((c) => c.id === selectedCategory)?.name} คุณภาพสูง ราคาโรงงาน เหมาะสำหรับห้องประชุม สำนักงาน โรงพยาบาล และโครงการก่อสร้าง ส่งทั่วประเทศ`}
          </p>

          <TrustBar compact={compactMobile} />
          <ProjectBar compact={compactMobile} />
        </div>

        <div className={`flex flex-col lg:flex-row ${compactMobile ? "gap-4 lg:gap-8" : "gap-8"}`}>
          {/* Acoustic page on phones: search box and category button share one row. */}
          <div
            className={
              compactMobile
                ? "grid grid-cols-2 items-start gap-2 lg:block lg:w-72 lg:space-y-6"
                : "space-y-6 lg:w-72"
            }
          >
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
              <Input
                placeholder="ค้นหาสินค้า..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>

            <div className={compactMobile ? "contents lg:block" : undefined}>
              {/* Mobile: one collapsed bar. Desktop: the plain heading as before. */}
              <button
                type="button"
                onClick={() => setCatOpen((o) => !o)}
                aria-expanded={catOpen}
                className={
                  compactMobile
                    ? "flex h-9 w-full items-center justify-between gap-1 rounded-lg border bg-white px-3 text-sm font-semibold lg:hidden"
                    : "mb-3 flex w-full items-center justify-between rounded-lg border bg-white px-4 py-3 text-sm font-semibold lg:hidden"
                }
              >
                <span className={compactMobile ? "truncate" : undefined}>
                  {compactMobile ? null : <>ประเภทสินค้า —{" "}</>}
                  {categories.find((c) => c.id === selectedCategory)?.name ??
                    "ทั้งหมด"}
                </span>
                <span
                  className={`shrink-0 text-gray-400 transition-transform ${
                    catOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>

              <h3 className="mb-4 hidden font-semibold lg:block">ประเภทสินค้า</h3>

              <div
                className={`${catOpen ? "block" : "hidden lg:block"}${
                  compactMobile ? " col-span-2 mt-1 lg:mt-0" : ""
                }`}
              >
                <div className="space-y-2">
                  <CategoryButton
                    category={ALL_PRODUCTS_ITEM}
                    selectedCategory={selectedCategory}
                  />
                </div>

                {CATEGORY_GROUPS.map((group) => {
                  const GroupIcon = group.icon;
                  return (
                    <div key={group.label} className="mt-5">
                      <div className="mb-2 flex items-center gap-2 rounded-md bg-blue-50 px-3 py-2 text-xs font-medium text-blue-900">
                        <GroupIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{group.label}</span>
                      </div>
                      <div className="space-y-2">
                        {group.items.map((category) => (
                          <CategoryButton
                            key={category.id}
                            category={category}
                            selectedCategory={selectedCategory}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            <div
              className={`flex items-center justify-between ${compactMobile ? "mb-3 lg:mb-6" : "mb-6"}`}
            >
              <p className={compactMobile ? "text-muted-foreground text-sm lg:text-base" : "text-muted-foreground"}>
                กำลังแสดงสินค้าจำนวน {filteredProducts.length} รายการ
                {isSearching ? " (ค้นหาจากสินค้าทั้งหมด)" : ""}
              </p>
            </div>

            {isSoundAbsorb && !isSearching && <SoundAbsorbPriceLine />}

            {isSearching ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} compact />
                ))}
              </div>
            ) : isCeilingFrame ? (
              <div className="space-y-6 sm:space-y-8">
                {groupCeilingFrameProducts(paginatedProducts).map((section) => (
                  <div key={section.label}>
                    <h2 className="bg-primary text-primary-foreground mb-3 rounded-md px-4 py-2 text-base font-semibold sm:mb-4 sm:py-2.5 sm:text-lg">
                      {section.label}
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                      {section.items.map((product) => (
                        <ProductCard key={product.id} product={product} compact />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : isCilai ? (
              <div className="space-y-6 sm:space-y-8">
                {groupCilaiProducts(paginatedProducts).map((section) => (
                  <div key={section.label}>
                    <h2 className="bg-primary text-primary-foreground mb-3 rounded-md px-4 py-2 text-base font-semibold sm:mb-4 sm:py-2.5 sm:text-lg">
                      {section.label}
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                      {section.items.map((product) => (
                        <ProductCard key={product.id} product={product} compact />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : isAcoustic ? (
              <div className="space-y-6 sm:space-y-8">
                <GroupChips sections={groupAcousticProducts(paginatedProducts)} />
                {groupAcousticProducts(paginatedProducts).map((section, sIdx) => (
                  <div key={section.label} id={`grp-${sIdx}`} className="scroll-mt-24">
                    <h2 className="bg-primary text-primary-foreground mb-3 rounded-md px-4 py-2 text-base font-semibold sm:mb-4 sm:py-2.5 sm:text-lg">
                      {section.label}
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                      {section.items.map((product) => (
                        <ProductCard key={product.id} product={product} compact />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : isGypsumAcoustic ? (
              <div className="space-y-6 sm:space-y-8">
                <GroupChips sections={groupGypsumAcousticProducts(paginatedProducts)} oneRow />
                {groupGypsumAcousticProducts(paginatedProducts).map((section, sIdx) => (
                  <div key={section.label} id={`grp-${sIdx}`} className="scroll-mt-24">
                    <h2 className="bg-primary text-primary-foreground mb-3 rounded-md px-4 py-2 text-base font-semibold sm:mb-4 sm:py-2.5 sm:text-lg">
                      {section.label}
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                      {section.items.map((product) => (
                        <ProductCard key={product.id} product={product} compact />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : isTBar ? (
              <div className="space-y-6 sm:space-y-8">
                <GroupChips sections={groupTBarProducts(paginatedProducts)} />
                {groupTBarProducts(paginatedProducts).map((section, sIdx) => (
                  <div key={section.label} id={`grp-${sIdx}`} className="scroll-mt-24">
                    <h2 className="bg-primary text-primary-foreground mb-3 rounded-md px-4 py-2 text-base font-semibold sm:mb-4 sm:py-2.5 sm:text-lg">
                      {section.label}
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                      {section.items.map((product) => (
                        <ProductCard key={product.id} product={product} compact />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : isRoofBatten ? (
              <div className="space-y-6 sm:space-y-8">
                <GroupChips sections={groupRoofBattenProducts(paginatedProducts)} />
                {groupRoofBattenProducts(paginatedProducts).map((section, sIdx) => (
                  <div key={section.label} id={`grp-${sIdx}`} className="scroll-mt-24">
                    <h2 className="bg-primary text-primary-foreground mb-3 rounded-md px-4 py-2 text-base font-semibold sm:mb-4 sm:py-2.5 sm:text-lg">
                      {section.label}
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                      {section.items.map((product) => (
                        <ProductCard key={product.id} product={product} compact />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} compact />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <Button
                  variant="ghost"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                >
                  ก่อนหน้า
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={safePage === page ? "default" : "ghost"}
                    onClick={() => setCurrentPage(page)}
                    className={
                      safePage === page
                        ? "bg-primary text-primary-foreground"
                        : ""
                    }
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  variant="ghost"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                >
                  ถัดไป
                </Button>
              </div>
            )}

            {filteredProducts.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">ไม่พบสินค้าที่ตรงกับการค้นหาของคุณ</p>
              </div>
            )}

            {selectedCategory === -1 && filteredProducts.length > 0 && <KaiStandardContentSection />}
            {isAcoustic && filteredProducts.length > 0 && <AcousticContentSection />}
            {isAcoustic && filteredProducts.length > 0 && <AcousticFaqSection />}
            {isServiceHatch && filteredProducts.length > 0 && <ServiceHatchContentSection />}
            {isGypsumAcoustic && filteredProducts.length > 0 && <GypsumAcousticContentSection />}
            {isGypsumAcoustic && filteredProducts.length > 0 && <GypsumAcousticFaqSection />}
            {isGypsum && filteredProducts.length > 0 && <GypsumContentSection />}
            {isGypsum && filteredProducts.length > 0 && <GypsumFaqSection />}
            {isCeilingFrame && filteredProducts.length > 0 && <CeilingFrameContentSection />}
            {isTBar && filteredProducts.length > 0 && <TBarContentSection />}
            {isTBar && filteredProducts.length > 0 && <TBarFaqSection />}
            {isSoundAbsorb && filteredProducts.length > 0 && <SoundAbsorbContentSection />}
            {isSoundAbsorb && filteredProducts.length > 0 && <ZanderaContentSection />}
            {isSoundAbsorb && filteredProducts.length > 0 && <SoundAbsorbFaqSection />}
            {isRoofBatten && filteredProducts.length > 0 && <RoofBattenContentSection />}
            {isRoofBatten && filteredProducts.length > 0 && <RoofBattenFaqSection />}
            {isTBar && filteredProducts.length > 0 && <SystemChooserBox />}
            {isCilai && filteredProducts.length > 0 && <CilaiSystemBox />}
            {isCilai && filteredProducts.length > 0 && <CilaiFaqSection />}
            {isInsulation && filteredProducts.length > 0 && <InsulationFaqSection />}
            {isRoofInsulation && filteredProducts.length > 0 && <RoofInsulationFaqSection />}
          </div>
        </div>
      </div>
    </div>
  );
}

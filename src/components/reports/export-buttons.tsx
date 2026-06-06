"use client";

import * as React from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export type ReportRow = {
  name: string;
  date: string;
  time: string;
  address: string;
  notes: string;
};

export type ReportMeta = {
  companyName: string;
  rangeLabel: string;
  generatedAt: string;
  totalRecords: number;
  uniqueEmployees: number;
};

function fileBase(meta: ReportMeta) {
  return `Laporan-Absensi_${meta.rangeLabel.replace(/[^\w-]+/g, "-")}`;
}

export function ExportButtons({
  rows,
  meta,
}: {
  rows: ReportRow[];
  meta: ReportMeta;
}) {
  const [busy, setBusy] = React.useState<"xlsx" | "pdf" | null>(null);
  const disabled = rows.length === 0;

  async function exportExcel() {
    setBusy("xlsx");
    try {
      const XLSX = await import("xlsx");
      const header = [
        [meta.companyName],
        ["Laporan Absensi Karyawan"],
        [`Periode: ${meta.rangeLabel}`],
        [`Dibuat: ${meta.generatedAt}`],
        [
          `Total: ${meta.totalRecords} absensi · ${meta.uniqueEmployees} karyawan`,
        ],
        [],
        ["No", "Nama Karyawan", "Tanggal", "Waktu", "Alamat", "Keterangan"],
      ];
      const body = rows.map((r, i) => [
        i + 1,
        r.name,
        r.date,
        r.time,
        r.address,
        r.notes,
      ]);

      const ws = XLSX.utils.aoa_to_sheet([...header, ...body]);
      ws["!cols"] = [
        { wch: 5 },
        { wch: 26 },
        { wch: 14 },
        { wch: 8 },
        { wch: 48 },
        { wch: 28 },
      ];
      ws["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Absensi");
      XLSX.writeFile(wb, `${fileBase(meta)}.xlsx`);
      toast.success("Laporan Excel berhasil diunduh");
    } catch {
      toast.error("Gagal membuat file Excel");
    } finally {
      setBusy(null);
    }
  }

  async function exportPDF() {
    setBusy("pdf");
    try {
      const [{ default: jsPDF }, autoTableModule] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const autoTable = autoTableModule.default;

      const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const marginX = 40;

      // Company header bar
      doc.setFillColor(99, 91, 255);
      doc.rect(0, 0, pageWidth, 70, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(meta.companyName, marginX, 32);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text("Laporan Absensi Karyawan", marginX, 50);

      // Meta block
      doc.setTextColor(60, 60, 70);
      doc.setFontSize(10);
      doc.text(`Periode      : ${meta.rangeLabel}`, marginX, 96);
      doc.text(`Dibuat        : ${meta.generatedAt}`, marginX, 112);
      doc.text(
        `Ringkasan : ${meta.totalRecords} absensi dari ${meta.uniqueEmployees} karyawan`,
        marginX,
        128
      );

      autoTable(doc, {
        startY: 148,
        head: [["No", "Nama", "Tanggal", "Waktu", "Alamat", "Keterangan"]],
        body: rows.map((r, i) => [
          String(i + 1),
          r.name,
          r.date,
          r.time,
          r.address,
          r.notes,
        ]),
        styles: { fontSize: 8, cellPadding: 4, valign: "middle" },
        headStyles: { fillColor: [99, 91, 255], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [245, 245, 250] },
        columnStyles: {
          0: { cellWidth: 26, halign: "center" },
          1: { cellWidth: 90 },
          2: { cellWidth: 64 },
          3: { cellWidth: 40, halign: "center" },
          4: { cellWidth: 150 },
          5: { cellWidth: "auto" },
        },
        margin: { left: marginX, right: marginX },
        didDrawPage: (data) => {
          const page = doc.getNumberOfPages();
          doc.setFontSize(8);
          doc.setTextColor(150);
          doc.text(
            `Halaman ${data.pageNumber} dari ${page}`,
            pageWidth - marginX,
            doc.internal.pageSize.getHeight() - 20,
            { align: "right" }
          );
        },
      });

      doc.save(`${fileBase(meta)}.pdf`);
      toast.success("Laporan PDF berhasil diunduh");
    } catch {
      toast.error("Gagal membuat file PDF");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={exportExcel} disabled={disabled || busy !== null} variant="outline">
        {busy === "xlsx" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileSpreadsheet className="h-4 w-4 text-success" />
        )}
        Ekspor Excel
      </Button>
      <Button onClick={exportPDF} disabled={disabled || busy !== null}>
        {busy === "pdf" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        Ekspor PDF
      </Button>
    </div>
  );
}

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function buildPdf(title: string, subject: string, description: string): Uint8Array {
  const content = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 84 >>
stream
BT
/F1 24 Tf
100 700 Td
(${title}) Tj
/F1 14 Tf
0 -30 Td
(${subject}) Tj
0 -20 Td
(${description}) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000266 00000 n
0000000400 00000 n
trailer
<< /Size 6 /Root 1 0 R >>
startxref
479
%%EOF`;
  return new TextEncoder().encode(content);
}

function buildPptx(title: string, subject: string, description: string): Uint8Array {
  const text = `PowerPoint Presentation: ${title}\nSubject: ${subject}\nDescription: ${description}\n\nThis is a sample presentation file for Smart Student Hub.`;
  return new TextEncoder().encode(text);
}

// Deterministic UUIDs for each material
const uuids = [
  "a0000000-0000-0000-0000-000000000001",
  "a0000000-0000-0000-0000-000000000002",
  "a0000000-0000-0000-0000-000000000003",
  "a0000000-0000-0000-0000-000000000004",
  "a0000000-0000-0000-0000-000000000005",
  "a0000000-0000-0000-0000-000000000006",
  "a0000000-0000-0000-0000-000000000007",
  "a0000000-0000-0000-0000-000000000008",
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const materials = [
      { idx: 0, subject: "Bazi_na_podatoci", type: "script", ext: "pdf", origTitle: "Основи на дизајн на бази на податоци", origSubject: "Бази на податоци", origDesc: "Комплетна скрипта што покрива ER дијаграми, нормализација и SQL основи.", year: 2, faculty: "Факултет за економија - Прилеп" },
      { idx: 1, subject: "Mikroekonomija", type: "exam", ext: "pdf", origTitle: "Испит по микроекономија 2024", origSubject: "Микроекономија", origDesc: "Претходен испит со решенија за предметот Микроекономија.", year: 2, faculty: "Факултет за економија - Прилеп" },
      { idx: 2, subject: "Marketing", type: "presentation", ext: "pptx", origTitle: "Стратегии на маркетинг микс", origSubject: "Маркетинг", origDesc: "Презентација што покрива 4П и современи маркетинг пристапи.", year: 2, faculty: "Факултет за економија - Прилеп" },
      { idx: 3, subject: "Statistika", type: "script", ext: "pdf", origTitle: "Веројатност и статистика", origSubject: "Статистика", origDesc: "Сеопфатна скрипта со примери и решени задачи.", year: 1, faculty: "Факултет за економија - Прилеп" },
      { idx: 4, subject: "Smetkovodstvo", type: "exam", ext: "pdf", origTitle: "Испит по финансиско сметководство", origSubject: "Сметководство", origDesc: "Вежба испит со задачи за биланс на состојба и извештај за приходи.", year: 2, faculty: "Факултет за економија - Прилеп" },
      { idx: 5, subject: "Korporativni_finansii", type: "presentation", ext: "pptx", origTitle: "Методи за буџетирање на капитал", origSubject: "Корпоративни финансии", origDesc: "NPV, IRR и период на отплата објаснети со примери.", year: 3, faculty: "Факултет за економија - Прилеп" },
      { idx: 6, subject: "Strateshki_menedzhment", type: "script", ext: "pdf", origTitle: "Рамки за стратешка анализа", origSubject: "Стратешки менаџмент", origDesc: "SWOT, PEST, Портерова анализа на пет сили водич.", year: 4, faculty: "Факултет за економија - Прилеп" },
      { idx: 7, subject: "Informatika", type: "presentation", ext: "pptx", origTitle: "Вовед во Excel", origSubject: "Информатика", origDesc: "Основи на Excel вклучувајќи формули, графици и пивот табели.", year: 1, faculty: "Факултет за економија - Прилеп" },
    ];

    const downloadCounts = [156, 234, 89, 312, 178, 67, 145, 201];
    const ratings = [4.5, 4.8, 4.2, 4.7, 4.3, 4.1, 4.6, 3.9];
    const results = [];

    for (const mat of materials) {
      const id = uuids[mat.idx];
      const filePath = `samples/${id}.${mat.ext}`;
      const fileName = `${mat.origTitle.replace(/\s/g, "_")}.${mat.ext}`;

      let fileBytes: Uint8Array;
      let contentType: string;
      if (mat.ext === "pdf") {
        fileBytes = buildPdf(mat.origTitle, mat.origSubject, mat.origDesc);
        contentType = "application/pdf";
      } else {
        fileBytes = buildPptx(mat.origTitle, mat.origSubject, mat.origDesc);
        contentType = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
      }

      // Upload to storage
      const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/materials/${filePath}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${supabaseKey}`,
          apikey: supabaseKey,
          "Content-Type": contentType,
          "x-upsert": "true",
        },
        body: fileBytes,
      });

      if (!uploadRes.ok) {
        const errText = await uploadRes.text();
        results.push({ id, status: "upload_failed", error: errText });
        continue;
      }

      const publicUrl = `${supabaseUrl}/storage/v1/object/public/materials/${filePath}`;

      // Insert into materials table (upsert by id)
      const insertRes = await fetch(`${supabaseUrl}/rest/v1/materials`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${supabaseKey}`,
          apikey: supabaseKey,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          id,
          title: mat.origTitle,
          description: mat.origDesc,
          subject: mat.origSubject,
          type: mat.type,
          year: mat.year,
          faculty: mat.faculty,
          file_name: fileName,
          file_url: publicUrl,
          file_type: contentType,
          file_size: fileBytes.length,
          download_count: downloadCounts[mat.idx],
          average_rating: ratings[mat.idx],
          rating_count: 1,
        }),
      });

      if (!insertRes.ok) {
        const errText = await insertRes.text();
        results.push({ id, status: "insert_failed", error: errText });
        continue;
      }

      results.push({ id, status: "ok", url: publicUrl });
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

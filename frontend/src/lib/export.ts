function escapeCsv(value: string): string {
  const needsQuotes = /[",\n]/.test(value);
  if (!needsQuotes) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

export function downloadJson(
  baseName: string,
  duration: number,
  transcript: string,
  transcriptRaw: string
) {
  const payload = [
    {
      start: 0,
      end: duration,
      transcript,
      transcript_raw: transcriptRaw,
    },
  ];
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${baseName}.json`);
}

export function downloadCsv(
  baseName: string,
  duration: number,
  transcript: string,
  transcriptRaw: string
) {
  const header = ["start", "end", "transcript", "transcript_raw"].join(",");
  const row = [
    "0",
    duration.toFixed(5),
    escapeCsv(transcript),
    escapeCsv(transcriptRaw),
  ].join(",");
  const blob = new Blob([`${header}\n${row}\n`], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${baseName}.csv`);
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

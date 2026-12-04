const fallbackCv = "/CV_Saer_Sarr.pdf";

export function getCvDownloadUrl(cvUrl?: string | null) {
  const source = cvUrl?.trim() || fallbackCv;
  if (source.startsWith("/")) return source;

  try {
    const url = new URL(source);
    if (url.pathname.includes("/storage/v1/object/")) {
      url.searchParams.set("download", "CV_Saer_Sarr.pdf");
    }
    return url.toString();
  } catch {
    return fallbackCv;
  }
}

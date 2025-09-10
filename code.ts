const defaultExportSettings: ExportSettings = {
  format: "SVG",
};

const uploadFile = async (
  fileContents: Uint8Array<ArrayBuffer>,
  fileName: string,
  contentType: string
) => {
  const res = await fetch(
    `https://mirri.link/api/get-url?filename=${encodeURIComponent(
      fileName
    )}&contentType=${encodeURIComponent(contentType)}`
  );
  const { url, previewUrl } = await res.json();

  await fetch(url, {
    method: "PUT",
    body: fileContents,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `inline; filename="${fileName}"`,
    },
  });

  return previewUrl;
};

(async () => {
  const selection = figma.currentPage.selection;
  if (selection.length !== 1) {
    figma.notify("Select a single frame to export.");
    figma.closePlugin();
  }

  const frame = selection[0] as FrameNode;
  if (!frame.exportAsync) {
    figma.notify("Selection does not support exporting.");
    figma.closePlugin();
  }

  const exportSettings = (frame.exportSettings?.[0] ||
    defaultExportSettings) as ExportSettings;
  const bytes = await frame.exportAsync(exportSettings);

  let mime = "octet/stream";
  switch (exportSettings.format) {
    case "SVG":
      mime = "image/svg+xml";
      break;
    case "JPG":
      mime = "image/jpeg";
      break;
    case "PNG":
      mime = "image/png";
      break;
  }

  const url = await uploadFile(
    bytes,
    (frame.name || "image") +
      "." +
      (exportSettings?.format || "PNG").toLowerCase(),
    mime
  );

  figma.openExternal(url);
  figma.notify("File uploaded to Mirri");

  figma.closePlugin();
})();

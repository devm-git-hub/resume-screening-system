import React, { useEffect, useState } from "react";
import { X, Download, ExternalLink, Loader2, FileText } from "lucide-react";
import api from "../services/api";

// The server answers errors with JSON, but because we ask for a blob it arrives as a blob
async function readError(err) {
  try {
    const text = await err.response.data.text();
    return JSON.parse(text).message || "Could not load the resume file.";
  } catch {
    return "Could not load the resume file.";
  }
}

/**
 * Pop-up that shows the ORIGINAL uploaded resume file.
 *   resume: { id, title, fileName? } or null (null = closed)
 *   onClose(): hide the viewer
 * PDFs are shown inline. Browsers can't display Word files, so DOCX offers a download.
 * The file is fetched with the login token (a plain link/iframe would not send it).
 */
export default function ResumeViewer({ resume, onClose }) {
  const [state, setState] = useState({ loading: false, url: null, type: "", error: "" });

  useEffect(() => {
    if (!resume) return undefined;
    let cancelled = false;
    let objectUrl = null;
    setState({ loading: true, url: null, type: "", error: "" });

    api
      .get(`/resumes/${resume.id}/file`, { responseType: "blob" })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setState({ loading: false, url: objectUrl, type: res.data.type, error: "" });
      })
      .catch(async (err) => {
        const error = await readError(err);
        if (!cancelled) setState({ loading: false, url: null, type: "", error });
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [resume]);

  // close with the Escape key
  useEffect(() => {
    if (!resume) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [resume, onClose]);

  if (!resume) return null;

  const isPdf = state.type === "application/pdf";
  const downloadName = resume.fileName || (isPdf ? "resume.pdf" : "resume.docx");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" onClick={onClose}>
      <div
        className="w-full max-w-5xl h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={18} className="text-primary-600 shrink-0" />
            <h3 className="font-semibold truncate">{resume.title || "Resume"}</h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {state.url && (
              <>
                {isPdf && (
                  <a
                    href={state.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <ExternalLink size={14} /> New tab
                  </a>
                )}
                <a
                  href={state.url}
                  download={downloadName}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-primary-600 hover:bg-primary-700"
                >
                  <Download size={14} /> Download
                </a>
              </>
            )}
            <button onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-gray-100 dark:bg-gray-950">
          {state.loading && (
            <div className="h-full flex items-center justify-center gap-2 text-sm text-gray-500">
              <Loader2 size={18} className="animate-spin" /> Loading resume...
            </div>
          )}

          {state.error && (
            <div className="h-full flex items-center justify-center p-8 text-center">
              <p className="text-sm text-rose-600 dark:text-rose-400 max-w-md">{state.error}</p>
            </div>
          )}

          {state.url && isPdf && <iframe title="Resume" src={state.url} className="w-full h-full bg-white" />}

          {state.url && !isPdf && (
            <div className="h-full flex flex-col items-center justify-center gap-3 p-8 text-center">
              <FileText size={40} className="text-gray-400" />
              <p className="text-sm text-gray-600 dark:text-gray-400 max-w-sm">
                This is a Word document, which browsers can't display. Use Download to open it in Word.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
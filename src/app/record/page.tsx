"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { TEMPLATES, getTemplatesByCategory } from "@/lib/templates";
import { exportDocumentAsPdf } from "@/lib/pdf/export";
import type { LLMOutput } from "@/types/llm-output";

const AudioRecorder = dynamic(() => import("./AudioRecorder"), {
  ssr: false,
  loading: () => <p className="text-sm text-gray-500">Loading recorder...</p>,
});

type GenerateResponse =
  | { success: true; data: LLMOutput }
  | { success: false; error: { kind: string; message: string } };

const GROUPS = getTemplatesByCategory();

export default function RecordPage() {
  const [transcript, setTranscript] = useState("");
  const [templateId, setTemplateId] = useState(TEMPLATES[0]?.id ?? "");
  const [otherDescription, setOtherDescription] = useState("");
  const [result, setResult] = useState<LLMOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcribing, setTranscribing] = useState(false);

  const isOther = templateId === "other";

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    setResult(null);

    const finalTranscript = isOther
      ? `Document type requested: ${otherDescription.trim() || "general professional document"}\n\nTranscript:\n${transcript}`
      : transcript;

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: finalTranscript, templateId }),
      });
      const json: GenerateResponse = await res.json();
      if (!json.success) {
        setError(json.error.message);
        return;
      }
      setResult(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleDownload() {
    if (!result) return;
    const template = TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    exportDocumentAsPdf({ output: result, template });
  }

  const transcriptLength = transcript.trim().length;
  const transcriptReady = transcriptLength >= 20;
  const otherReady = !isOther || otherDescription.trim().length >= 3;
  const canGenerate = transcriptReady && otherReady && !loading && !transcribing;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">DictaDoc</h1>
      <p className="mt-1 text-sm text-gray-600">Speak once, get the document you need.</p>

      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700">Document type</label>
        <select
          value={templateId}
          onChange={(e) => setTemplateId(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
        >
          {GROUPS.professional.length > 0 && (
            <optgroup label="Professional">
              {GROUPS.professional.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </optgroup>
          )}
          {GROUPS["life-admin"].length > 0 && (
            <optgroup label="Life Admin">
              {GROUPS["life-admin"].map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </optgroup>
          )}
          {GROUPS.creator.length > 0 && (
            <optgroup label="Creator">
              {GROUPS.creator
                .filter((t) => t.id !== "other")
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </optgroup>
          )}
          <optgroup label="Not listed?">
            {TEMPLATES.filter((t) => t.id === "other").map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </optgroup>
        </select>
        <p className="mt-1 text-xs text-gray-500">
          {TEMPLATES.find((t) => t.id === templateId)?.description}
        </p>
      </div>

      {isOther && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">
            What kind of document do you need?
          </label>
          <input
            type="text"
            value={otherDescription}
            onChange={(e) => setOtherDescription(e.target.value)}
            placeholder="e.g. Resignation letter, meeting minutes, birthday toast"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
          />
        </div>
      )}

      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700">Transcript</label>

        <AudioRecorder
          onTranscription={(text) =>
            setTranscript((prev) => (prev ? prev + "\n\n" + text : text))
          }
          onError={setError}
          onBusyChange={setTranscribing}
        />

        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={8}
          placeholder="Record audio above, or paste/type the transcript here."
          className="mt-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
        />
        <p className="mt-1 text-xs text-gray-500">
          {transcriptReady
            ? `${transcriptLength} characters - ready`
            : `${transcriptLength} characters - need ${20 - transcriptLength} more`}
        </p>
      </div>

      <button
        onClick={handleGenerate}
        disabled={!canGenerate}
        className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {loading ? "Generating..." : "Generate document"}
      </button>

      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {result.metadata.title}
              </h2>
              {result.metadata.subject && (
                <p className="text-sm text-gray-600">{result.metadata.subject}</p>
              )}
            </div>
            <button
              onClick={handleDownload}
              className="shrink-0 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              Download PDF
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {result.sections.map((section, i) => (
              <div key={i}>
                <h3 className="text-sm font-semibold text-gray-800">
                  {section.heading}
                </h3>
                <p className="mt-1 whitespace-pre-line text-sm text-gray-700">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
} 
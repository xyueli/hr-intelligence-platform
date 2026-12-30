"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  FileSearchIcon,
  SparklesIcon,
  UploadIcon,
  UserPlusIcon,
} from "lucide-react";
import { FormField } from "@/components/forms/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { toast } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { getStatusTone } from "@/lib/formatters";
import { assistantService, recruitmentService } from "@/services";
import type { MatchingEvidence } from "@/types";

interface SampleResumePreset {
  id: string;
  label: string;
  fullName: string;
  email: string;
  location: string;
  currentTitle: string;
  yearsExperience: number;
  fileName: string;
  fileSizeKb: number;
  rawText: string;
  educationSummary: string;
  simulateError?: boolean;
}

const SAMPLE_RESUMES: SampleResumePreset[] = [
  {
    id: "sample-fe",
    label: "Sample 1: Alexia Rivera (Frontend & Accessibility)",
    fullName: "Alexia Rivera",
    email: "alexia.rivera@example.com",
    location: "San Francisco",
    currentTitle: "Senior Frontend Engineer",
    yearsExperience: 6,
    fileName: "alexia-rivera-synthetic.pdf",
    fileSizeKb: 245,
    rawText:
      "Alexia Rivera — Senior Frontend Engineer with 6 years building TypeScript, React, and Next.js App Router applications. Led enterprise design system tokens, Tailwind CSS architecture, and WCAG accessibility audits with Vitest and Playwright.",
    educationSummary: "B.S. Computer Science, UC San Diego",
  },
  {
    id: "sample-plat",
    label: "Sample 2: David Park (Platform & RBAC)",
    fullName: "David Park",
    email: "david.park@example.com",
    location: "Seattle",
    currentTitle: "Staff Backend Engineer",
    yearsExperience: 8,
    fileName: "david-park-synthetic.pdf",
    fileSizeKb: 312,
    rawText:
      "David Park — Staff Backend Engineer with 8 years designing Node.js microservices, PostgreSQL schemas, RBAC security boundaries, and API governance. Experience with SQL analytics.",
    educationSummary: "M.S. Software Engineering, University of Washington",
  },
  {
    id: "sample-err",
    label: "Sample 3: Simulate Parse Error (Corrupt File)",
    fullName: "Corrupt Sample",
    email: "corrupt.sample@example.com",
    location: "Remote (US)",
    currentTitle: "Candidate",
    yearsExperience: 3,
    fileName: "unreadable-scan.pdf",
    fileSizeKb: 18,
    rawText: "",
    educationSummary: "Unknown",
    simulateError: true,
  },
];

const ALLOWED_EXTENSIONS = [".txt", ".md", ".pdf", ".docx"];
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function ResumeScreeningView() {
  useDemoRevision();
  const jobs = recruitmentService.listJobs().filter((j) => j.status !== "Closed");
  const [selectedJobId, setSelectedJobId] = React.useState<string>(jobs[0]?.id ?? "");
  const [selectedPresetId, setSelectedPresetId] = React.useState<string>(SAMPLE_RESUMES[0].id);

  const [fullName, setFullName] = React.useState(SAMPLE_RESUMES[0].fullName);
  const [email, setEmail] = React.useState(SAMPLE_RESUMES[0].email);
  const [location, setLocation] = React.useState(SAMPLE_RESUMES[0].location);
  const [currentTitle, setCurrentTitle] = React.useState(SAMPLE_RESUMES[0].currentTitle);
  const [yearsExperience, setYearsExperience] = React.useState(
    String(SAMPLE_RESUMES[0].yearsExperience)
  );
  const [fileName, setFileName] = React.useState(SAMPLE_RESUMES[0].fileName);
  const [fileSizeKb, setFileSizeKb] = React.useState(SAMPLE_RESUMES[0].fileSizeKb);
  const [rawText, setRawText] = React.useState(SAMPLE_RESUMES[0].rawText);
  const [educationSummary, setEducationSummary] = React.useState(
    SAMPLE_RESUMES[0].educationSummary
  );

  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [screeningPhase, setScreeningPhase] = React.useState<
    "idle" | "processing" | "error" | "ready"
  >("idle");
  const [parseErrorMsg, setParseErrorMsg] = React.useState<string | null>(null);
  const [evidence, setEvidence] = React.useState<MatchingEvidence[]>([]);
  const [extractedSkills, setExtractedSkills] = React.useState<string[]>([]);
  const [interviewQuestions, setInterviewQuestions] = React.useState<string[]>([]);
  const [savedCandidateId, setSavedCandidateId] = React.useState<string | null>(null);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0];

  const applyPreset = (presetId: string) => {
    const preset = SAMPLE_RESUMES.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setFullName(preset.fullName);
    setEmail(preset.email);
    setLocation(preset.location);
    setCurrentTitle(preset.currentTitle);
    setYearsExperience(String(preset.yearsExperience));
    setFileName(preset.fileName);
    setFileSizeKb(preset.fileSizeKb);
    setRawText(preset.rawText);
    setEducationSummary(preset.educationSummary);
    setUploadError(null);
    setParseErrorMsg(null);
    setScreeningPhase("idle");
    setSavedCandidateId(null);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setUploadError(
        `Unsupported file type for "${file.name}". Allowed extensions: ${ALLOWED_EXTENSIONS.join(", ")}.`
      );
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError(`File "${file.name}" exceeds the 2 MB demo upload limit.`);
      return;
    }

    setUploadError(null);
    setFileName(file.name);
    setFileSizeKb(Math.max(1, Math.round(file.size / 1024)));
    setSavedCandidateId(null);

    if (lower.endsWith(".txt") || lower.endsWith(".md")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setRawText(reader.result);
        }
      };
      reader.readAsText(file);
    } else if (!rawText.trim()) {
      setRawText(
        `Synthetic text extracted from ${file.name} (${fullName} — ${currentTitle}, TypeScript, React, Next.js).`
      );
    }
    toast.info("Synthetic file validated", { description: `${file.name} ready for screening.` });
  };

  const runScreening = () => {
    if (!selectedJob) return;
    setSavedCandidateId(null);
    setParseErrorMsg(null);
    setScreeningPhase("processing");

    window.setTimeout(() => {
      const preset = SAMPLE_RESUMES.find((p) => p.id === selectedPresetId);
      if (preset?.simulateError && !rawText.trim()) {
        setScreeningPhase("error");
        setParseErrorMsg(
          "Demo parsing failed: uploaded document appears empty or unreadable. Select a valid sample resume or enter resume text."
        );
        return;
      }

      if (!rawText.trim()) {
        setScreeningPhase("error");
        setParseErrorMsg(
          "Resume text is empty. Provide text or select a built-in synthetic sample."
        );
        return;
      }

      const evalResult = assistantService.evaluateResumeEvidence({
        resumeText: rawText,
        jobRequirements: selectedJob.requirements,
      });

      const gaps = evalResult.evidence
        .filter((e) => e.status !== "Matched")
        .map((e) => e.requirement);

      const qResult = assistantService.generateInterviewQuestions({
        jobTitle: selectedJob.title,
        gaps,
      });

      setEvidence(evalResult.evidence);
      setExtractedSkills(evalResult.extractedSkills);
      setInterviewQuestions(qResult.questions);
      setScreeningPhase("ready");
      toast.success("Demo evidence matching completed");
    }, 350);
  };

  const handleSaveCandidate = () => {
    if (!selectedJob || screeningPhase !== "ready") return;
    const res = recruitmentService.saveScreenedCandidate({
      fullName: fullName.trim() || "Synthetic Candidate",
      email: email.trim() || "candidate.demo@example.com",
      location: location.trim() || "Remote (US)",
      currentTitle: currentTitle.trim() || "Applicant",
      yearsExperience: Math.max(0, Number(yearsExperience) || 3),
      jobId: selectedJob.id,
      fileName,
      fileSizeKb,
      rawText,
      extractedSkills,
      educationSummary,
      evidence,
    });

    if (res.ok && res.data) {
      setSavedCandidateId(res.data.candidate.id);
      toast.success("Candidate saved to pipeline", { description: res.message });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L2 · Resume Screening</Badge>
            <Badge variant="ai">AI-Assisted Evidence Matching (Demo)</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Resume Screening</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Upload or select a synthetic resume, inspect requirement evidence and uncertainty notes,
            and save qualified applicants for human review.
          </p>
        </div>

        <Link
          href="/hr/recruitment/candidates"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
        >
          <span>Candidate Management</span>
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Job Selection & Synthetic Resume Input */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>1. Select Job &amp; Synthetic Resume</CardTitle>
            <CardDescription>
              Client-side file validation accepts .pdf, .docx, .txt, .md up to 2 MB.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <FormField id="scr-job" label="Target Job Requisition" required>
              <Select value={selectedJob?.id ?? ""} onValueChange={(v) => v && setSelectedJobId(v)}>
                <SelectTrigger id="scr-job">
                  <SelectValue>{selectedJob?.title ?? "Select job"}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id}>
                      {job.title} ({job.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField id="scr-preset" label="Built-in Synthetic Resume Preset">
              <Select value={selectedPresetId} onValueChange={(v) => v && applyPreset(v)}>
                <SelectTrigger id="scr-preset">
                  <SelectValue>
                    {SAMPLE_RESUMES.find((p) => p.id === selectedPresetId)?.label}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {SAMPLE_RESUMES.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              id="scr-file"
              label="Or Upload Synthetic Resume File"
              error={uploadError ?? undefined}
              hint={`Current file: ${fileName} (${fileSizeKb} KB)`}
            >
              <label
                htmlFor="scr-file"
                className="flex h-10 cursor-pointer items-center gap-2 rounded-md border border-dashed border-border-strong bg-surface-muted px-3 text-xs font-medium text-text-primary transition-colors hover:border-primary"
              >
                <UploadIcon className="size-4 text-primary" aria-hidden="true" />
                <span>Choose .pdf, .docx, .txt, or .md file</span>
                <input
                  id="scr-file"
                  type="file"
                  accept=".txt,.md,.pdf,.docx"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </FormField>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField id="scr-name" label="Candidate Name" required>
                <Input
                  id="scr-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </FormField>
              <FormField id="scr-email" label="Synthetic Email" required>
                <Input id="scr-email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </FormField>
            </div>

            <FormField id="scr-raw" label="Resume Text (Editable for Demo)">
              <Textarea
                id="scr-raw"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste or edit synthetic resume text..."
              />
            </FormField>

            <Button
              type="button"
              variant="ai"
              loading={screeningPhase === "processing"}
              onClick={runScreening}
            >
              <SparklesIcon aria-hidden="true" />
              <span>Run Demo Parsing &amp; Matching</span>
            </Button>
          </CardContent>
        </Card>

        {/* Right: Parsing Progress / Error / Evidence & Interview Questions */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>2. Evidence Review &amp; Candidate Save</CardTitle>
                <CardDescription>
                  No autonomous candidate rejection: missing resume evidence is flagged for human
                  interview follow-up.
                </CardDescription>
              </div>
              {screeningPhase === "ready" && (
                <Button
                  type="button"
                  size="sm"
                  disabled={Boolean(savedCandidateId)}
                  onClick={handleSaveCandidate}
                >
                  <UserPlusIcon aria-hidden="true" />
                  <span>
                    {savedCandidateId ? "Saved to Candidate Management" : "Save Candidate"}
                  </span>
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            {screeningPhase === "idle" && (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface-muted px-6 py-12 text-center">
                <FileSearchIcon className="mb-3 size-8 text-text-muted" aria-hidden="true" />
                <div className="text-sm font-medium text-text-primary">
                  Ready to screen synthetic resume
                </div>
                <p className="mt-1 max-w-md text-xs text-text-secondary">
                  Select a requisition and click &ldquo;Run Demo Parsing &amp; Matching&rdquo; to
                  extract skills and map requirement evidence.
                </p>
              </div>
            )}

            {screeningPhase === "processing" && (
              <div className="flex flex-col gap-3" aria-busy="true">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            )}

            {screeningPhase === "error" && parseErrorMsg && (
              <ErrorState
                title="Resume Parsing Error"
                description={parseErrorMsg}
                onRetry={() => applyPreset(SAMPLE_RESUMES[0].id)}
                retryLabel="Load Valid Sample"
              />
            )}

            {screeningPhase === "ready" && (
              <>
                {savedCandidateId && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-success/25 bg-success-surface px-4 py-3 text-xs text-text-primary">
                    <span>
                      Saved <strong>{fullName}</strong> ({savedCandidateId}) to Candidate Management
                      in <strong>Screening</strong> stage.
                    </span>
                    <Link
                      href="/hr/recruitment/candidates"
                      className="font-semibold text-primary hover:underline"
                    >
                      View in Candidate Management →
                    </Link>
                  </div>
                )}

                <div>
                  <div className="mb-2 text-xs font-semibold text-text-secondary uppercase">
                    Extracted Skills
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {extractedSkills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="text-xs font-semibold text-text-secondary uppercase">
                    Requirement Evidence Mapping
                  </div>
                  {evidence.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-md border border-border bg-surface-muted p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-text-primary">{item.requirement}</span>
                        <StatusIndicator label={item.status} tone={getStatusTone(item.status)} />
                      </div>
                      <p className="mt-1.5 text-text-secondary">
                        <strong>Source ({item.sourceSection}):</strong> {item.sourceSnippet}
                      </p>
                      {item.uncertaintyNote && (
                        <p className="mt-1.5 flex items-start gap-1.5 text-warning">
                          <AlertCircleIcon
                            className="mt-0.5 size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.uncertaintyNote}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rounded-md border border-ai-accent/20 bg-ai-surface p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ai-accent">
                    <SparklesIcon className="size-3.5" aria-hidden="true" />
                    <span>Suggested Interview Questions (Demo AI)</span>
                  </div>
                  <ol className="flex list-decimal flex-col gap-1.5 pl-4 text-xs text-text-primary">
                    {interviewQuestions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

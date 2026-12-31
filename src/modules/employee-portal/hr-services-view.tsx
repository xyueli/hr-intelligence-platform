"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  FileTextIcon,
  HeadphonesIcon,
  LaptopIcon,
  SendIcon,
  UserCogIcon,
} from "lucide-react";
import { FormField } from "@/components/forms/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Textarea } from "@/components/ui/textarea";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService } from "@/services";
import type { HrServiceCategory } from "@/types";

const SERVICE_TEMPLATES: Array<{
  category: HrServiceCategory;
  title: string;
  sla: string;
  defaultSubject: string;
  defaultDetails: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    category: "Employment Verification",
    title: "Verification Letter",
    sla: "2 business days",
    defaultSubject: "Employment & Income Verification Letter",
    defaultDetails:
      "Requesting a signed PDF verification letter confirming current role, start date, and employment status.",
    icon: FileTextIcon,
  },
  {
    category: "Contract Copy",
    title: "Contract Copy",
    sla: "2 business days",
    defaultSubject: "Signed Employment Agreement Copy",
    defaultDetails: "Please share a copy of my signed employment contract and latest addendum.",
    icon: FileTextIcon,
  },
  {
    category: "Profile Update",
    title: "Formal Record Update",
    sla: "3 business days",
    defaultSubject: "Formal Personal Information Change",
    defaultDetails:
      "Requesting HR review to update official legal name / tax residency / emergency contact documentation.",
    icon: UserCogIcon,
  },
  {
    category: "Workplace Support",
    title: "Workplace & Equipment",
    sla: "3 business days",
    defaultSubject: "Ergonomic Equipment / Badge Access Request",
    defaultDetails: "Need assistance with hybrid desk equipment or building access provisioning.",
    icon: LaptopIcon,
  },
];

const CATEGORIES: HrServiceCategory[] = [
  "Employment Verification",
  "Contract Copy",
  "Profile Update",
  "Workplace Support",
  "General Enquiry",
];

export function HrServicesView() {
  useDemoRevision();
  const employee = employeeService.getCurrentEmployee();
  const serviceRequests = employeeService.listHrServiceRequests(employee.id);

  const [category, setCategory] = React.useState<HrServiceCategory>("Employment Verification");
  const [subject, setSubject] = React.useState("");
  const [details, setDetails] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState("");
  const [lastSubmittedId, setLastSubmittedId] = React.useState<string | null>(null);

  const applyTemplate = (tpl: (typeof SERVICE_TEMPLATES)[number]) => {
    setCategory(tpl.category);
    setSubject(tpl.defaultSubject);
    setDetails(tpl.defaultDetails);
    setErrorMsg("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!subject.trim() || !details.trim()) {
      setErrorMsg("Subject and request details are required.");
      return;
    }

    const res = employeeService.submitHrServiceRequest({
      employeeId: employee.id,
      category,
      subject: subject.trim(),
      details: details.trim(),
    });

    if (!res.ok || !res.data) {
      setErrorMsg(res.error ?? "Unable to submit HR service request.");
      return;
    }

    setErrorMsg("");
    setSubject("");
    setDetails("");
    setLastSubmittedId(res.data.id);
    toast.success("HR service request submitted", {
      description: `${res.data.id} synced to My Requests and HR Task Center (${res.data.linkedTaskId}).`,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L1 · Employee Service</Badge>
            <Badge variant="outline">Routed to HR Task Center</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">HR Services</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Submit requests for verification letters, contract copies, formal profile updates, or
            workplace support.
          </p>
        </div>

        <Link
          href="/employee/requests"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
        >
          <span>Track All in My Requests</span>
          <ArrowRightIcon className="size-4 text-primary" aria-hidden="true" />
        </Link>
      </div>

      {/* Quick Templates */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICE_TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          const active = category === tpl.category && subject === tpl.defaultSubject;
          return (
            <button
              key={tpl.category}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className={`flex cursor-pointer flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors ${
                active
                  ? "border-primary bg-primary-light/40"
                  : "border-border bg-surface hover:border-border-strong hover:bg-surface-muted"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex size-8 items-center justify-center rounded-md bg-primary-light text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <Badge variant="neutral">SLA: {tpl.sla}</Badge>
              </div>
              <div className="text-sm font-semibold text-text-primary">{tpl.title}</div>
              <p className="hids-caption text-text-secondary">Click to prefill template</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Submit Service Request</CardTitle>
            <CardDescription>
              Every request generates a trackable ticket in My Requests and opens an HR review task.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <FormField id="service-category" label="Service Category" required>
                <Select
                  value={category}
                  onValueChange={(value) => setCategory(value as HrServiceCategory)}
                >
                  <SelectTrigger id="service-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField id="service-subject" label="Subject" required>
                <Input
                  id="service-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Employment Verification Letter for Apartment Lease"
                  aria-invalid={Boolean(errorMsg) || undefined}
                />
              </FormField>

              <FormField id="service-details" label="Details" required>
                <Textarea
                  id="service-details"
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Include recipient name, required format, or supporting context."
                  aria-invalid={Boolean(errorMsg) || undefined}
                />
              </FormField>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {errorMsg}
                </p>
              )}

              {lastSubmittedId && (
                <div className="flex items-start gap-2 rounded-md border border-success/30 bg-success-surface p-3 text-xs text-text-primary">
                  <CheckCircle2Icon
                    className="mt-0.5 size-4 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-semibold">Ticket {lastSubmittedId} submitted</div>
                    <p className="mt-0.5 text-text-secondary">
                      Monitor live status updates under{" "}
                      <Link
                        href="/employee/requests"
                        className="font-medium text-primary underline"
                      >
                        My Requests
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              )}

              <Button type="submit">
                <SendIcon aria-hidden="true" />
                <span>Submit HR Service Ticket</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <HeadphonesIcon className="size-4 text-primary" aria-hidden="true" />
              <CardTitle>Recent Service Tickets</CardTitle>
            </div>
            <CardDescription>
              Summary of recent HR Services submissions. Use My Requests for unified filtering.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {serviceRequests.slice(0, 4).map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-col gap-1.5 rounded-lg border border-border bg-surface-muted/50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-text-primary">{ticket.id}</span>
                  <StatusIndicator label={ticket.status} tone={getStatusTone(ticket.status)} />
                </div>
                <div className="text-sm font-medium text-text-primary">{ticket.subject}</div>
                <div className="text-xs text-text-secondary">
                  {ticket.category} · {formatDate(ticket.submittedAt)}
                </div>
              </div>
            ))}

            <Link
              href="/employee/requests"
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-primary hover:bg-surface-muted"
            >
              <span>Open Unified My Requests</span>
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

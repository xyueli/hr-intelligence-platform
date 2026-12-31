"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2Icon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SaveIcon,
  UserCheckIcon,
} from "lucide-react";
import { FormField } from "@/components/forms/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatDate, getStatusTone } from "@/lib/formatters";
import { employeeService } from "@/services";
import type { Employee } from "@/types";

function ProfileEditForm({ employee }: { employee: Employee }) {
  const [location, setLocation] = React.useState(employee.location);
  const [phone, setPhone] = React.useState(employee.phone);
  const [skillsText, setSkillsText] = React.useState(employee.skills.join(", "));
  const [errorMsg, setErrorMsg] = React.useState("");

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!location.trim() || !phone.trim()) {
      setErrorMsg("Work location and phone number are required.");
      return;
    }

    const parsedSkills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (parsedSkills.length === 0) {
      setErrorMsg("Please include at least one skill tag.");
      return;
    }

    const res = employeeService.updateProfile(employee.id, {
      location: location.trim(),
      phone: phone.trim(),
      skills: parsedSkills,
    });

    if (res.ok) {
      setErrorMsg("");
      toast.success("Profile updated (demo)", {
        description: "Location, contact phone, and skills synced across the session.",
      });
    } else {
      setErrorMsg(res.error ?? "Unable to update profile.");
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4" noValidate>
      <FormField
        id="profile-location"
        label="Work Location"
        required
        hint="Primary office hub or remote work region."
      >
        <Input
          id="profile-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. San Francisco"
          aria-invalid={Boolean(errorMsg) || undefined}
        />
      </FormField>

      <FormField id="profile-phone" label="Phone Number" required>
        <Input
          id="profile-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+1 (555) 010-2000"
          aria-invalid={Boolean(errorMsg) || undefined}
        />
      </FormField>

      <FormField
        id="profile-skills"
        label="Skills Profile (comma-separated)"
        required
        hint="Changes immediately reflect in your directory record and Learning & Development."
      >
        <Input
          id="profile-skills"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="Product Strategy, Design Systems, User Research"
          aria-invalid={Boolean(errorMsg) || undefined}
        />
      </FormField>

      {errorMsg && (
        <p role="alert" className="text-xs font-medium text-danger">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-xs text-text-muted">
          Need to update legal name, tax residency, or contract details? Use{" "}
          <Link href="/employee/services" className="font-medium text-primary hover:underline">
            HR Services
          </Link>
          .
        </p>
        <Button type="submit">
          <SaveIcon aria-hidden="true" />
          <span>Save Demo Changes</span>
        </Button>
      </div>
    </form>
  );
}

export function MyProfileView() {
  useDemoRevision();
  const employee = employeeService.getCurrentEmployee();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L1 · Employee Service</Badge>
            <Badge variant="outline">Personal Self-Service</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">My Profile</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Review your employment summary and update self-service work preferences. Formal record
            changes route to HR Services.
          </p>
        </div>

        <Link
          href="/employee/services"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-text-primary shadow-xs transition-colors hover:bg-surface-muted"
        >
          <UserCheckIcon className="size-4 text-primary" aria-hidden="true" />
          <span>Request Formal Record Update</span>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Read-Only Employment Summary */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle>{employee.fullName}</CardTitle>
                <CardDescription>{employee.roleTitle}</CardDescription>
              </div>
              <StatusIndicator label={employee.status} tone={getStatusTone(employee.status)} />
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <div className="flex items-center gap-2.5 text-text-secondary">
              <Building2Icon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span>
                {employee.department} · Level {employee.level} ({employee.employmentType})
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-text-secondary">
              <MailIcon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span>{employee.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-text-secondary">
              <MapPinIcon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span>{employee.location}</span>
            </div>
            <div className="flex items-center gap-2.5 text-text-secondary">
              <PhoneIcon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span>{employee.phone}</span>
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface-muted/60 p-3 text-xs">
              <div>
                <dt className="text-text-muted">Employee ID</dt>
                <dd className="mt-0.5 font-medium text-text-primary">{employee.employeeCode}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Hire Date</dt>
                <dd className="mt-0.5 font-medium text-text-primary">
                  {formatDate(employee.hireDate)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-text-muted">Reporting Manager</dt>
                <dd className="mt-0.5 font-medium text-text-primary">
                  {employee.managerName ?? "Executive Office"}
                </dd>
              </div>
            </dl>

            <div>
              <div className="mb-2 text-xs font-medium text-text-secondary">Verified Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {employee.skills.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Editable Demo Self-Service Fields */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Editable Contact & Skills (Demo)</CardTitle>
            <CardDescription>
              You can update your work hub, phone number, and skill tags directly. Legal name,
              department, or compensation changes require HR approval via HR Services.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileEditForm
              key={`${employee.id}:${employee.location}:${employee.phone}:${employee.skills.join("|")}`}
              employee={employee}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

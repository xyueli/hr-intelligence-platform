"use client";

import * as React from "react";
import { AwardIcon, BookOpenIcon, CheckCircle2Icon, CompassIcon, PlayIcon } from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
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
import { EmptyState } from "@/components/ui/empty-state";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { getStatusTone } from "@/lib/formatters";
import { employeeService } from "@/services";
import type { Course } from "@/types";

export function LearningDevelopmentView() {
  useDemoRevision();
  const employee = employeeService.getCurrentEmployee();
  const courses = employeeService.listCourses();

  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"All" | Course["enrollmentStatus"]>("All");

  const completedCount = courses.filter((c) => c.enrollmentStatus === "Completed").length;
  const inProgressCount = courses.filter((c) => c.enrollmentStatus === "In Progress").length;
  const totalHours = courses.reduce((sum, c) => sum + c.durationHours, 0);

  const filteredCourses = courses.filter((course) => {
    if (statusFilter !== "All" && course.enrollmentStatus !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      course.title.toLowerCase().includes(q) ||
      course.category.toLowerCase().includes(q) ||
      course.skillsCovered.some((s) => s.toLowerCase().includes(q))
    );
  });

  const handleUpdateProgress = (course: Course, nextPercent: number) => {
    const ok = employeeService.updateCourseProgress(course.id, nextPercent);
    if (ok) {
      toast.success("Learning progress updated", {
        description: `${course.title} is now at ${nextPercent}% (synced with L4 Talent Management).`,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">L4 · Talent Management</Badge>
            <Badge variant="outline">Synced with HR Talent</Badge>
          </div>
          <h1 className="hids-h1 text-text-primary">Learning & Development</h1>
          <p className="mt-1 hids-body text-text-secondary">
            Explore internal courses, update learning progress, and review your role skill profile.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Completed Courses"
          value={completedCount}
          supportingText={`Out of ${courses.length} catalog courses`}
          icon={<CheckCircle2Icon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Active Enrollments"
          value={inProgressCount}
          supportingText="Interactive progress updates live"
          icon={<PlayIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Catalog Hours"
          value={`${totalHours}h`}
          supportingText="Self-paced modules"
          icon={<BookOpenIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Profile Skills"
          value={employee.skills.length}
          supportingText={`Role: ${employee.roleTitle}`}
          icon={<AwardIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Course Catalog */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter courses by title, category, or skill..."
              aria-label="Filter courses"
              className="flex-1"
            />
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as "All" | Course["enrollmentStatus"])}
            >
              <SelectTrigger aria-label="Filter by enrollment status" className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Courses</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Not Started">Not Started</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredCourses.length === 0 ? (
            <EmptyState
              title="No matching courses"
              description="Clear search filters to inspect all available courses."
            />
          ) : (
            <div className="grid gap-4">
              {filteredCourses.map((course) => (
                <Card key={course.id}>
                  <CardHeader className="flex flex-row items-start justify-between gap-2">
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge variant="neutral">{course.category}</Badge>
                        <Badge variant="outline">
                          {course.level} · {course.durationHours}h
                        </Badge>
                      </div>
                      <CardTitle>{course.title}</CardTitle>
                    </div>
                    <StatusIndicator
                      label={course.enrollmentStatus}
                      tone={getStatusTone(course.enrollmentStatus)}
                    />
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {course.skillsCovered.map((skill) => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary">Completion Progress</span>
                        <span className="hids-numeric font-medium text-text-primary">
                          {course.progressPercent}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${course.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
                      {course.progressPercent === 0 && (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => handleUpdateProgress(course, 25)}
                        >
                          Start Course
                        </Button>
                      )}
                      {course.progressPercent > 0 && course.progressPercent < 100 && (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() =>
                            handleUpdateProgress(course, Math.min(100, course.progressPercent + 25))
                          }
                        >
                          +25% Progress
                        </Button>
                      )}
                      {course.progressPercent < 100 && (
                        <Button
                          type="button"
                          size="xs"
                          onClick={() => handleUpdateProgress(course, 100)}
                        >
                          Mark Completed
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Skills & Career Preview */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>My Skills Profile</CardTitle>
              <CardDescription>
                Synced with your Employee Profile ({employee.department}).
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {employee.skills.map((skill) => (
                <Badge key={skill} variant="neutral">
                  {skill}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Career Path Preview</CardTitle>
                <Badge variant="outline">Preview</Badge>
              </div>
              <CardDescription>
                Suggested next-level competencies for {employee.roleTitle}.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-xs text-text-secondary">
              <div className="flex items-center gap-2 rounded-md border border-border bg-surface-muted/60 p-3">
                <CompassIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-text-primary">
                    Current ({employee.level}) → Next Milestone (L5)
                  </div>
                  <p className="mt-0.5">
                    Focus on cross-org design governance, accessibility metrics, and executive
                    storytelling.
                  </p>
                </div>
              </div>
              <p className="text-text-muted">
                Career progression previews are advisory only; promotion reviews remain manager and
                calibration owned.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

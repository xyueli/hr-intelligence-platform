"use client";

import * as React from "react";
import { AwardIcon, BookOpenIcon, GraduationCapIcon, TrendingUpIcon } from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/sonner";
import { useDemoRevision } from "@/hooks/use-demo-store";
import { formatPercent, getStatusTone } from "@/lib/formatters";
import { analyticsService, employeeService } from "@/services";

export function TalentManagementView() {
  useDemoRevision();
  const [activeTab, setActiveTab] = React.useState("learning");

  const overview = analyticsService.getExecutiveOverview();
  const employees = employeeService.listEmployees();
  const courses = employeeService.listCourses();

  const skillCounts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const emp of employees) {
      for (const skill of emp.skills) {
        map.set(skill, (map.get(skill) ?? 0) + 1);
      }
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [employees]);

  const exceedsCount = employees.filter((e) => e.performanceBand === "Exceeds").length;
  const meetsCount = employees.filter((e) => e.performanceBand === "Meets").length;
  const developingCount = employees.filter((e) => e.performanceBand === "Developing").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">L4 · Talent Management</Badge>
          <Badge variant="outline">Skills, Learning &amp; Human-Owned Calibration</Badge>
        </div>
        <h1 className="hids-h1 text-text-primary">Talent Management</h1>
        <p className="mt-1 hids-body text-text-secondary">
          Track enterprise skills coverage, learning programs, performance calibration summaries,
          and career progression previews.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Active Courses"
          value={courses.length}
          supportingText="Enterprise learning catalog"
          icon={<BookOpenIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Top Skill Coverage"
          value={skillCounts[0]?.[0] ?? "TypeScript"}
          supportingText={`${skillCounts[0]?.[1] ?? 0} employees tagged`}
          icon={<GraduationCapIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Avg Engagement"
          value={`${overview.avgEngagementScore}/100`}
          supportingText="Derived from 500 synthetic records"
          trend={{ label: "Q4 Pulse", direction: "up" }}
          icon={<TrendingUpIcon className="size-4" aria-hidden="true" />}
        />
        <KpiCard
          label="Exceeds Band"
          value={formatPercent((exceedsCount / Math.max(1, employees.length)) * 100)}
          supportingText={`${exceedsCount} of ${employees.length} employees`}
          icon={<AwardIcon className="size-4" aria-hidden="true" />}
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="learning">Skills &amp; Learning</TabsTrigger>
          <TabsTrigger value="performance">Performance Calibration</TabsTrigger>
          <TabsTrigger value="succession">Career &amp; Succession</TabsTrigger>
        </TabsList>

        <TabsContent value="learning" className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Course Catalog &amp; Progress</CardTitle>
              <CardDescription>
                Interactive demo progress updates reflect across shared services.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col justify-between gap-2 rounded-md border border-border bg-surface-muted p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-text-primary">{course.title}</span>
                      <StatusIndicator
                        label={course.enrollmentStatus}
                        tone={getStatusTone(course.enrollmentStatus)}
                      />
                    </div>
                    <div className="mt-1 text-xs text-text-secondary">
                      {course.category} · {course.durationHours}h · {course.progressPercent}%
                      complete
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={course.progressPercent >= 100}
                    onClick={() => {
                      const next = Math.min(100, course.progressPercent + 35);
                      employeeService.updateCourseProgress(course.id, next);
                      toast.success("Course progress updated", {
                        description: `${course.title}: ${next}%`,
                      });
                    }}
                  >
                    {course.progressPercent >= 100 ? "Completed" : "Advance Demo"}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Enterprise Skills</CardTitle>
              <CardDescription>
                Aggregated directly from synthetic employee profiles.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {skillCounts.map(([skill, count]) => {
                const max = Math.max(1, skillCounts[0]?.[1] ?? 1);
                const pct = Math.round((count / max) * 100);
                return (
                  <div key={skill} className="flex flex-col gap-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium text-text-primary">{skill}</span>
                      <span className="hids-numeric text-text-secondary">{count} employees</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Performance Calibration Distribution (Demo)</CardTitle>
                  <CardDescription>
                    Ratings are owned exclusively by human managers and HR calibration committees.
                  </CardDescription>
                </div>
                <Badge variant="neutral">No Autonomous Rating</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-md border border-border bg-surface-muted p-4">
                <div className="text-text-secondary">Exceeds Expectations</div>
                <div className="mt-1 hids-display hids-numeric text-text-primary">
                  {exceedsCount}
                </div>
              </div>
              <div className="rounded-md border border-border bg-surface-muted p-4">
                <div className="text-text-secondary">Meets Expectations</div>
                <div className="mt-1 hids-display hids-numeric text-text-primary">{meetsCount}</div>
              </div>
              <div className="rounded-md border border-border bg-surface-muted p-4">
                <div className="text-text-secondary">Developing</div>
                <div className="mt-1 hids-display hids-numeric text-text-primary">
                  {developingCount}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="succession" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Succession &amp; Promotion Readiness Preview</CardTitle>
              <CardDescription>
                Structured leadership bench tracking; promotion approvals remain explicit human
                workflows.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3 text-xs">
              <div className="rounded-md border border-border bg-surface-muted p-4">
                <div className="font-semibold text-text-primary">Engineering Leadership Bench</div>
                <p className="mt-1 text-text-secondary">
                  Ready-now &amp; 12-month succession candidates tracked for Staff+ and EM roles.
                </p>
              </div>
              <div className="rounded-md border border-border bg-surface-muted p-4">
                <div className="font-semibold text-text-primary">Product &amp; Design Leads</div>
                <p className="mt-1 text-text-secondary">
                  Cross-functional mentorship pairings linked to Leadership learning tracks.
                </p>
              </div>
              <div className="rounded-md border border-border bg-surface-muted p-4">
                <div className="font-semibold text-text-primary">Commercial &amp; GTM</div>
                <p className="mt-1 text-text-secondary">
                  Regional director readiness reviewed during semi-annual talent reviews.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

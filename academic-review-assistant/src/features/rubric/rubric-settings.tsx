"use client";

import { useMemo, useState, useTransition } from "react";
import { RotateCcw, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToastStore } from "@/store/toast-store";
import type { RubricDimension, RubricTemplateDetail } from "@/types/review";

export function RubricSettings({
  initialRubrics,
}: {
  initialRubrics: RubricTemplateDetail[];
}) {
  const pushToast = useToastStore((state) => state.push);
  const [rubrics, setRubrics] = useState(initialRubrics);
  const [selectedId, setSelectedId] = useState(
    initialRubrics.find((item) => item.isDefault)?.id ?? initialRubrics[0]?.id ?? "",
  );
  const [saving, startSaving] = useTransition();

  const selected = useMemo(
    () => rubrics.find((item) => item.id === selectedId) ?? rubrics[0],
    [rubrics, selectedId],
  );

  if (!selected) {
    return null;
  }

  const totalWeight = selected.dimensions.reduce(
    (sum, dimension) => sum + dimension.weight,
    0,
  );

  function updateSelected(next: Partial<RubricTemplateDetail>) {
    setRubrics((current) =>
      current.map((rubric) =>
        rubric.id === selected.id ? { ...rubric, ...next } : rubric,
      ),
    );
  }

  function updateDimension(index: number, next: Partial<RubricDimension>) {
    updateSelected({
      dimensions: selected.dimensions.map((dimension, currentIndex) =>
        currentIndex === index ? { ...dimension, ...next } : dimension,
      ),
    });
  }

  function resetToDefault() {
    const defaultRubric =
      initialRubrics.find((item) => item.isDefault) ?? initialRubrics[0];
    if (!defaultRubric) return;
    setSelectedId(defaultRubric.id);
    setRubrics((current) =>
      current.map((rubric) =>
        rubric.id === defaultRubric.id ? defaultRubric : rubric,
      ),
    );
  }

  async function saveRubric(current: RubricTemplateDetail) {
    startSaving(async () => {
      const response = await fetch(`/api/rubrics/${current.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: current.name,
          dimensions: current.dimensions,
          targetLevel: current.targetLevel,
          paperType: current.paperType,
          languageRequirement: current.languageRequirement,
          wordCountRequirement: current.wordCountRequirement,
          enableInnovation: current.enableInnovation,
          enableAcademicNorms: current.enableAcademicNorms,
          isDefault: current.isDefault,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        data?: RubricTemplateDetail;
        error?: { message: string };
      };

      if (!payload.success || !payload.data) {
        pushToast({
          title: "Unable to save rubric",
          description: payload.error?.message ?? "Please check the weights.",
          variant: "error",
        });
        return;
      }

      setRubrics((items) =>
        items.map((item) => (item.id === payload.data?.id ? payload.data : item)),
      );
      pushToast({
        title: "Rubric saved",
        description: "The scoring template has been updated.",
        variant: "success",
      });
    });
  }

  async function saveAsTemplate() {
    const response = await fetch("/api/rubrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...selected,
        name: `${selected.name} Copy`,
      }),
    });

    const payload = (await response.json()) as {
      success: boolean;
      data?: RubricTemplateDetail;
    };

    if (payload.success && payload.data) {
      setRubrics((items) => [payload.data!, ...items]);
      setSelectedId(payload.data.id);
      pushToast({
        title: "Template saved",
        description: "A new rubric template copy has been created.",
        variant: "success",
      });
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Card className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-text)]">
              Rubric settings
            </h1>
            <p className="max-w-3xl text-sm leading-7 text-[var(--color-text-muted)]">
              Adjust dimension weights, task profile, and language requirements. The total weight must equal 100%.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" iconLeft={<RotateCcw className="h-4 w-4" />} onClick={resetToDefault}>
              Restore default
            </Button>
            <Button variant="outline" onClick={saveAsTemplate}>
              Save as template
            </Button>
            <Button iconLeft={<Save className="h-4 w-4" />} onClick={() => saveRubric(selected)} loading={saving}>
              Save template
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="p-5">
          <div className="space-y-4">
            <div className="text-sm font-semibold text-[var(--color-text)]">
              Available templates
            </div>
            <div className="space-y-3">
              {rubrics.map((rubric) => (
                <button
                  key={rubric.id}
                  type="button"
                  onClick={() => setSelectedId(rubric.id)}
                  className={`w-full rounded-2xl border px-4 py-4 text-left transition-colors ${
                    selectedId === rubric.id
                      ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)]"
                      : "border-[var(--color-border)] bg-white hover:bg-[var(--color-surface-alt)]"
                  }`}
                >
                  <div className="text-sm font-semibold text-[var(--color-text)]">
                    {rubric.name}
                  </div>
                  <div className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    {rubric.paperType} · {rubric.targetLevel}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Template name</label>
                <Input
                  value={selected.name}
                  onChange={(event) => updateSelected({ name: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Paper type</label>
                <Select
                  value={selected.paperType}
                  onChange={(event) => updateSelected({ paperType: event.target.value })}
                >
                  <option>English course paper</option>
                  <option>Undergraduate thesis</option>
                  <option>Master&apos;s course paper</option>
                  <option>Research report</option>
                  <option>Custom</option>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Target student level</label>
                <Input
                  value={selected.targetLevel}
                  onChange={(event) =>
                    updateSelected({ targetLevel: event.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Word requirement</label>
                <Input
                  value={selected.wordCountRequirement}
                  onChange={(event) =>
                    updateSelected({ wordCountRequirement: event.target.value })
                  }
                />
              </div>
            </div>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Language requirement</label>
                <Textarea
                  value={selected.languageRequirement}
                  onChange={(event) =>
                    updateSelected({ languageRequirement: event.target.value })
                  }
                  className="min-h-[160px]"
                />
              </div>
              <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4">
                <div className="text-sm font-semibold text-[var(--color-text)]">
                  Optional dimensions
                </div>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox
                    checked={selected.enableInnovation}
                    onChange={(event) =>
                      updateSelected({ enableInnovation: event.target.checked })
                    }
                  />
                  Enable innovation score
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox
                    checked={selected.enableAcademicNorms}
                    onChange={(event) =>
                      updateSelected({
                        enableAcademicNorms: event.target.checked,
                      })
                    }
                  />
                  Enable academic norms score
                </label>
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox
                    checked={selected.isDefault}
                    onChange={(event) =>
                      updateSelected({ isDefault: event.target.checked })
                    }
                  />
                  Set as default rubric
                </label>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[var(--color-text)]">
                  Dimension weights
                </h2>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Current total: <span className={totalWeight === 100 ? "text-[var(--color-suggestion)]" : "text-[var(--color-critical)]"}>{totalWeight}%</span>
                </p>
              </div>
            </div>
            <div className="space-y-4">
              {selected.dimensions.map((dimension, index) => (
                <Card key={dimension.key} className="p-4">
                  <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_110px]">
                    <div className="space-y-2">
                      <Input
                        value={dimension.label}
                        onChange={(event) =>
                          updateDimension(index, { label: event.target.value })
                        }
                      />
                      <Textarea
                        value={dimension.description}
                        onChange={(event) =>
                          updateDimension(index, {
                            description: event.target.value,
                          })
                        }
                        className="min-h-[110px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                        Weight
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={dimension.weight}
                        onChange={(event) =>
                          updateDimension(index, {
                            weight: Number(event.target.value),
                          })
                        }
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

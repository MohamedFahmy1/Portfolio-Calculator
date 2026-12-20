import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveSnapshot } from "../../app/portfolio-actions";
import { createCashEntry, sanitizePortfolio } from "../../portfolio";
import type { CashEntry, PortfolioFields, PortfolioSnapshot } from "../../portfolio";
import { calculatePortfolio, hasUnsavedChanges } from "../../lib/portfolio";
import { AllocationSidebar } from "./allocation-sidebar";
import { HoldingsSection } from "./holdings-section";
import { PortfolioHeader } from "./portfolio-header";

const emptySnapshot: PortfolioSnapshot = {
  values: sanitizePortfolio(),
  updatedAt: null,
};

export function PortfolioView({ snapshot }: { snapshot: PortfolioSnapshot | null }) {
  const router = useRouter();
  const [savedSnapshot, setSavedSnapshot] = useState(snapshot ?? emptySnapshot);
  const [draftValues, setDraftValues] = useState((snapshot ?? emptySnapshot).values);
  const [isEditing, setIsEditing] = useState(snapshot === null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const activeValues = isEditing ? draftValues : savedSnapshot.values;
  const activePortfolio = calculatePortfolio(activeValues);
  const unsavedChanges = hasUnsavedChanges(draftValues, savedSnapshot.values);
  const totalHoldings = activePortfolio.total || 1;

  const updateField = (field: keyof PortfolioFields, value: string) => {
    setDraftValues((current) => ({ ...current, [field]: value }));
  };

  const updateCashEntry = (entryId: string, field: keyof Omit<CashEntry, "id">, value: string) => {
    setDraftValues((current) => ({
      ...current,
      cashEntries: current.cashEntries.map((entry) => (entry.id === entryId ? { ...entry, [field]: value } : entry)),
    }));
  };

  const addCashEntry = () => {
    setDraftValues((current) => ({
      ...current,
      cashEntries: [...current.cashEntries, createCashEntry()],
    }));
  };

  const deleteCashEntry = (entryId: string) => {
    setDraftValues((current) => ({
      ...current,
      cashEntries: current.cashEntries.filter((entry) => entry.id !== entryId),
    }));
  };

  const moveCashEntry = (entryId: string, direction: "up" | "down") => {
    setDraftValues((current) => {
      const entryIndex = current.cashEntries.findIndex((entry) => entry.id === entryId);

      if (entryIndex < 0) {
        return current;
      }

      const targetIndex = direction === "up" ? entryIndex - 1 : entryIndex + 1;

      if (targetIndex < 0 || targetIndex >= current.cashEntries.length) {
        return current;
      }

      const nextEntries = [...current.cashEntries];
      const [movedEntry] = nextEntries.splice(entryIndex, 1);
      nextEntries.splice(targetIndex, 0, movedEntry);

      return { ...current, cashEntries: nextEntries };
    });
  };

  const handleEdit = () => {
    setDraftValues(sanitizePortfolio(savedSnapshot.values));
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraftValues(sanitizePortfolio(savedSnapshot.values));
    setIsEditing(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSyncError(null);

    try {
      const result = await saveSnapshot(sanitizePortfolio(draftValues, false));
      if (result.error !== undefined) {
        setSyncError(result.error);
        return;
      }

      setSavedSnapshot(result.snapshot);
      setDraftValues(result.snapshot.values);
      setIsEditing(false);
    } catch {
      setSyncError("Could not save the portfolio to PostgreSQL.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSyncError(null);

    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });

      if (!response.ok) {
        throw new Error("Sign-out failed");
      }

      router.refresh();
    } catch {
      setSyncError("Could not sign out. Try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  const largestHoldingShare = activePortfolio.largestHolding
    ? (activePortfolio.largestHolding.value / totalHoldings) * 100
    : 0;

  return (
    <div className="app-shell">
      <PortfolioHeader
        portfolio={activePortfolio}
        savedAt={savedSnapshot.updatedAt}
        isEditing={isEditing}
        isSaving={isSaving}
        isSigningOut={isSigningOut}
        unsavedChanges={unsavedChanges}
        syncError={syncError}
        onEdit={handleEdit}
        onCancel={handleCancel}
        onSave={handleSave}
        onSignOut={handleSignOut}
      />

      <main className="dashboard">
        <HoldingsSection
          portfolio={activePortfolio}
          draft={draftValues}
          isEditing={isEditing}
          onUpdateField={updateField}
          onUpdateCashEntry={updateCashEntry}
          onAddCashEntry={addCashEntry}
          onMoveCashEntry={moveCashEntry}
          onDeleteCashEntry={deleteCashEntry}
        />
        <AllocationSidebar portfolio={activePortfolio} largestHoldingShare={largestHoldingShare} />
      </main>
    </div>
  );
}

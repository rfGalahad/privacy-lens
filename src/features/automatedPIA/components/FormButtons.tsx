import Button from "@/components/ui/Button" 
import { Loader2, Save } from "lucide-react"

interface FormButtonsProps {
  onBack?: () => void
  onNext: () => void
  backLabel?: string
  nextLabel?: string 
  backDisabled?: boolean
  nextDisabled?: boolean
  isLoading?: boolean
  hideBack?: boolean
  onSaveDraft?: () => void
  saveDraftLabel?: string   
  isSavingDraft?: boolean
  isSubmit?: boolean
}

export function FormButtons({
  onBack,
  onNext,
  backLabel = "Previous Step",
  nextLabel = "Next Step",
  backDisabled = false,
  nextDisabled = false,
  isLoading = false,
  hideBack = false,
  onSaveDraft,
  saveDraftLabel = "Save Draft",
  isSavingDraft = false,
}: FormButtonsProps) {

  return (
    <div className="flex flex-col-reverse justify-end gap-3 border-t border-border bg-surface p-4 sm:flex-row sm:gap-4">
      {onSaveDraft && (
        <Button
          label={saveDraftLabel}
          variant="text"            
          color="primary"
          onClick={onSaveDraft}
          prefixIcon={isSavingDraft ? Loader2: Save}
          disabled={isSavingDraft || isLoading}
          fullWidth
        />
      )}
      {!hideBack && (
        <Button
          label={backLabel}
          variant="outlined"
          color="primary"
          onClick={onBack}
          disabled={backDisabled || isLoading}
          fullWidth
        />
      )}
      <Button
        label={nextLabel}
        variant="filled"
        color="primary"
        onClick={onNext}
        disabled={nextDisabled || isLoading}
        fullWidth
      />
    </div>
  )
}
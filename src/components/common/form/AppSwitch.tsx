'use client';

import { Label } from "@app/components/ui/label";
import { Switch } from "@app/components/ui/switch";
import { Controller } from "react-hook-form";

type AppSwitchProps = {
  label: string;
  value?: boolean;
  setValue?: (val: boolean) => void;
  name?: string;
  control?: any;
  required?: boolean;
  disabled?: boolean;
  disableError?: boolean;
  error?: string;
};

export function AppSwitch({
  label,
  value,
  setValue,
  name,
  control,
  required = false,
  error,
  disableError,
  disabled
}: AppSwitchProps) {
  const labelWithAsterisk = (
    <Label htmlFor={label}>
      {label} {required && <span className="text-destructive ml-0.5">*</span>}
    </Label>
  );

  return (
    <>
      {control && name ? (
        <div className="flex flex-col space-y-1">
          <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
              <>
                <div className="flex items-center space-x-2">
                  <Switch
                    id={label}
                    checked={!!field.value}
                    onCheckedChange={field.onChange}
                    disabled={disabled}
                  />
                  {labelWithAsterisk}
                </div>
                {!disableError && fieldState.error?.message && (
                  <p className="text-sm text-destructive">
                    {fieldState.error.message}
                  </p>
                )}
              </>
            )}
          />
        </div>
      ) : (
        <div className="flex flex-col space-y-1">
          <div className="flex items-center space-x-2">
            <Switch
              id={label}
              checked={!!value}
              onCheckedChange={(val) => setValue?.(val)}
              disabled={disabled}
            />
            {labelWithAsterisk}
          </div>
          {!disableError && error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      )}
    </>
  );
}

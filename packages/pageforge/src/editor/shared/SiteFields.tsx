import type { ChangeEventHandler } from "react";

import { Input, type InputFieldProps } from "@mystudio/ui/input";

type SiteFieldProps = Pick<
  InputFieldProps,
  "aria-describedby" | "aria-invalid" | "defaultValue" | "placeholder"
> & { onChange?: ChangeEventHandler<HTMLInputElement>; value?: string };

export function SiteNameField(props: SiteFieldProps) {
  return <Input {...props} label="Site name" maxLength={120} name="title" required />;
}

export function SiteHandleField({
  required = true,
  ...props
}: SiteFieldProps & { pattern?: string; required?: boolean }) {
  return (
    <Input
      {...props}
      autoCapitalize="none"
      label="Site handle"
      maxLength={50}
      minLength={3}
      name="handle"
      required={required}
    />
  );
}

import type { TFunction } from "i18next";

interface FormBinding<Name extends string> {
  t: TFunction<string>;
  values: Record<Name, string>;
  onChange: (name: Name, value: string) => void;
}

/** Props of a form's text field: the texts `name` and `namePlaceholder` describe it. */
export const textFieldProps = <Name extends string>(name: Name, form: FormBinding<Name>) => ({
  label: form.t(name),
  placeholder: form.t(`${name}Placeholder`),
  value: form.values[name],
  onChangeText: (value: string) => form.onChange(name, value),
});

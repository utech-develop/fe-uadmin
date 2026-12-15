import type { ComponentProps } from "react";
import { NativeSelect } from "./native-select";
import { SelectSearch } from "./select-search";

export function SearchableSelect(props: ComponentProps<typeof NativeSelect>) {
  return (
    <SelectSearch>
      <NativeSelect {...props} />
    </SelectSearch>
  );
}

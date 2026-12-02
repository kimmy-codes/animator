//# sourceMappingURL=data.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import { Ok, Error, Empty as $Empty, List$Empty$const as $List$Empty$const } from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

const entry_sep = "\n<<<ANIMATOR_ENTRY>>>\n";

const storage_key = "animator_library_v1";

const field_sep = "\n<<<ANIMATOR_FIELD>>>\n";

export function save_library(current, drawings) {
  let _block;
  let _pipe = $list.map(drawings, (d) => { return (d[0] + field_sep) + d[1]; });
  _block = $string.join(_pipe, entry_sep);
  let encoded_entries = _block;
  return storage_set(storage_key, (current + entry_sep) + encoded_entries);
}

function default_library() {
  let $ = $examples.all;
  if ($ instanceof $Empty) {
    return ["default", $List$Empty$const];
  } else {
    let first_name = $.head[0];
    return [first_name, $examples.all];
  }
}

export function load_library() {
  let $ = storage_get(storage_key);
  if ($ instanceof Ok) {
    let raw = $[0];
    let $1 = $string.split(raw, entry_sep);
    if ($1 instanceof $Empty) {
      return default_library();
    } else {
      let current = $1.head;
      let rest = $1.tail;
      if ((current !== "") && (!(rest instanceof $Empty))) {
        let drawings = $list.filter_map(
          rest,
          (item) => {
            let $2 = $string.split_once(item, field_sep);
            if ($2 instanceof Ok) {
              return $2;
            } else {
              return new Error(undefined);
            }
          },
        );
        if (drawings instanceof $Empty) {
          return default_library();
        } else {
          return [current, drawings];
        }
      } else {
        return default_library();
      }
    }
  } else {
    return default_library();
  }
}

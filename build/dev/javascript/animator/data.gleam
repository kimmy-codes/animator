//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import examples
import gleam/list
import gleam/string

const storage_key = "animator_library_v1"
const entry_sep = "\n<<<ANIMATOR_ENTRY>>>\n"
const field_sep = "\n<<<ANIMATOR_FIELD>>>\n"

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// ── Persistence ───────────────────────────────────────────────────────────────

pub fn save_library(current: String, drawings: List(#(String, String))) -> Nil {
  let encoded_entries =
    list.map(drawings, fn(d) { d.0 <> field_sep <> d.1 })
    |> string.join(entry_sep)
  storage_set(storage_key, current <> entry_sep <> encoded_entries)
}

pub fn load_library() -> #(String, List(#(String, String))) {
  case storage_get(storage_key) {
    Ok(raw) ->
      case string.split(raw, entry_sep) {
        [current, ..rest] if current != "" && rest != [] -> {
          let drawings =
            list.filter_map(rest, fn(item) {
              case string.split_once(item, field_sep) {
                Ok(#(name, code)) -> Ok(#(name, code))
                Error(_) -> Error(Nil)
              }
            })
          case drawings {
            [] -> default_library()
            _ -> #(current, drawings)
          }
        }
        _ -> default_library()
      }
    Error(_) -> default_library()
  }
}

fn default_library() -> #(String, List(#(String, String))) {
  case examples.all {
    [#(first_name, _), ..] -> #(first_name, examples.all)
    [] -> #("default", [])
  }
}
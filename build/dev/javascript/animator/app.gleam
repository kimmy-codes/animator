//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://kimmy-codes.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = True

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const new_drawing_value = "__new_drawing__"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    source: String,
    code_open: Bool,
    error: Option(String),
    shape_slider: Int,
    speed: Float,
    paused: Bool,
    light_bg: Bool,
    current_name: String,
    drawings: List(#(String, String)),
  )
}

pub type Msg {
  SetCode(String)
  ToggleCode
  SetShapeSlider(String)
  SetSpeed(String)
  SelectDrawing(String)
  TogglePause
  RestartAnim
  ToggleTheme
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let #(current_name, drawings) = data.load_library()
  let initial_code = result.unwrap(list.key_find(drawings, current_name), "")
  #(
    Model(
      source: initial_code,
      code_open: True,
      error: None,
      shape_slider: 10,
      speed: 1.0,
      paused: False,
      light_bg: False,
      current_name: current_name,
      drawings: drawings,
    ),
    effect.batch([
      editor.mount(initial_code, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(initial_code)) }),
    ]),
  )
}

fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      |> result.map_error(errors.error_message)
  }
}

fn update_drawing_code(
  drawings: List(#(String, String)),
  name: String,
  code: String,
) -> List(#(String, String)) {
  list.map(drawings, fn(d) {
    case d.0 == name {
      True -> #(name, code)
      False -> d
    }
  })
}

fn eval_and_render(
  model: Model,
  shape_slider: Int,
  text: String,
) -> #(Model, Effect(Msg)) {
  let updated_drawings =
    update_drawing_code(model.drawings, model.current_name, text)
  let save_fx =
    effect.from(fn(_dispatch) {
      data.save_library(model.current_name, updated_drawings)
    })
  let default_color = case model.light_bg {
    True -> "#1d4ed8"
    False -> "#89ddff"
  }
  case run_source(shape_slider, text) {
    Ok(paths) -> {
      let rendered =
        list.map(paths, fn(p) { render.render_path(p, default_color) })
      #(
        Model(
          ..model,
          error: None,
          source: text,
          shape_slider: shape_slider,
          drawings: updated_drawings,
        ),
        effect.batch([
          save_fx,
          effect.from(fn(_dispatch) { render.set_drawing(rendered) }),
        ]),
      )
    }
    Error(msg) -> #(
      Model(
        ..model,
        error: Some(msg),
        source: text,
        shape_slider: shape_slider,
        drawings: updated_drawings,
      ),
      effect.batch([
        save_fx,
        effect.from(fn(_dispatch) { render.set_drawing([]) }),
      ]),
    )
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    SetCode(text) -> eval_and_render(model, model.shape_slider, text)

    SetShapeSlider(raw) -> {
      let val = result.unwrap(int.parse(raw), model.shape_slider)
      eval_and_render(model, val, model.source)
    }

    SetSpeed(raw) -> {
      let rate = case float.parse(raw) {
        Ok(f) -> f
        Error(_) ->
          case int.parse(raw) {
            Ok(i) -> int.to_float(i)
            Error(_) -> model.speed
          }
      }
      #(
        Model(..model, speed: rate, paused: rate == 0.0),
        effect.from(fn(_dispatch) { render.set_speed(rate) }),
      )
    }

    TogglePause -> {
      let next_paused = !model.paused
      let applied_rate = case next_paused {
        True -> 0.0
        False ->
          case model.speed == 0.0 {
            True -> 1.0
            False -> model.speed
          }
      }
      let next_speed = case next_paused {
        True -> model.speed
        False -> applied_rate
      }
      #(
        Model(..model, paused: next_paused, speed: next_speed),
        effect.from(fn(_dispatch) { render.set_speed(applied_rate) }),
      )
    }

    RestartAnim -> #(
      model,
      effect.from(fn(_dispatch) { render.reset_clock() }),
    )

    ToggleTheme -> {
      let next_model = Model(..model, light_bg: !model.light_bg)
      eval_and_render(next_model, next_model.shape_slider, next_model.source)
    }

    SelectDrawing(choice) ->
      case choice == new_drawing_value {
        True -> {
          let name = string.trim(data.prompt_drawing_name())
          case name == "" {
            True -> #(model, effect.none())
            False -> {
              let template =
                "fn draw(shape_slider: Int) -> List(Path) {\n  []\n}\n"
              let updated_drawings =
                list.append(model.drawings, [#(name, template)])
              let next_model =
                Model(
                  ..model,
                  current_name: name,
                  drawings: updated_drawings,
                  source: template,
                )
              #(
                next_model,
                effect.batch([
                  editor.mount(template, SetCode),
                  effect.from(fn(dispatch) { dispatch(SetCode(template)) }),
                ]),
              )
            }
          }
        }
        False -> {
          let code = result.unwrap(list.key_find(model.drawings, choice), "")
          let next_model = Model(..model, current_name: choice, source: code)
          #(
            next_model,
            effect.batch([
              editor.mount(code, SetCode),
              effect.from(fn(dispatch) { dispatch(SetCode(code)) }),
            ]),
          )
        }
      }
  }
}

// ── View ──────────────────────────────────────────────────────────────────

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode, view_drawing_select(model)),
    ]),
    view_anim(model),
  ])
}

fn view_drawing_select(model: Model) -> Element(Msg) {
  let drawing_options =
    list.map(model.drawings, fn(d) {
      html.option(
        [attr.value(d.0), attr.selected(d.0 == model.current_name)],
        d.0,
      )
    })
  let new_option =
    html.option(
      [attr.value(new_drawing_value), attr.selected(False)],
      "+ New drawing...",
    )
  html.select(
    [
      attr.class("drawing-select"),
      attr.attribute("data-test-id", "drawing-select"),
      event.on_input(SelectDrawing),
    ],
    list.append(drawing_options, [new_option]),
  )
}

fn view_anim(model: Model) -> Element(Msg) {
  let area_style = case model.light_bg {
    True -> "background: #f8fafc; color: #0f172a;"
    False -> ""
  }
  let pause_label = case model.paused {
    True -> "Play"
    False -> "Pause"
  }
  let theme_label = case model.light_bg {
    True -> "Dark Bg"
    False -> "Light Bg"
  }
  html.div([attr.class("canvas-area"), attr.attribute("style", area_style)], [
    view_reveal_code(model),
    case model.error {
      None -> element.none()
      Some(msg) -> html.pre([attr.class("error-banner")], [html.text(msg)])
    },
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    html.div([attr.class("controls-bar")], [
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", "Restart animation"),
          event.on_click(RestartAnim),
        ],
        [html.text("Restart")],
      ),
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", "Pause or resume"),
          event.on_click(TogglePause),
        ],
        [html.text(pause_label)],
      ),
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", "Toggle canvas theme"),
          event.on_click(ToggleTheme),
        ],
        [html.text(theme_label)],
      ),
      html.label([attr.class("slider-group")], [
        html.text("Shape: " <> int.to_string(model.shape_slider)),
        html.input([
          attr.type_("range"),
          attr.min("0"),
          attr.max("20"),
          attr.value(int.to_string(model.shape_slider)),
          attr.attribute("data-test-id", "shape-slider"),
          event.on_input(SetShapeSlider),
        ]),
      ]),
      html.label([attr.class("slider-group")], [
        html.text("Speed: " <> float.to_string(model.speed) <> "x"),
        html.input([
          attr.type_("range"),
          attr.min("-3.0"),
          attr.max("3.0"),
          attr.step("0.5"),
          attr.value(float.to_string(model.speed)),
          attr.attribute("data-test-id", "speed-slider"),
          event.on_input(SetSpeed),
        ]),
      ]),
    ]),
  ])
}

fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
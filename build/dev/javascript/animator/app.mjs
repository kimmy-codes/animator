//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, error, shape_slider, speed, paused, light_bg, current_name, drawings) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.error = error;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.paused = paused;
    this.light_bg = light_bg;
    this.current_name = current_name;
    this.drawings = drawings;
  }
}
export const Model$Model = (source, code_open, error, shape_slider, speed, paused, light_bg, current_name, drawings) =>
  new Model(source,
  code_open,
  error,
  shape_slider,
  speed,
  paused,
  light_bg,
  current_name,
  drawings);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$error = (value) => value.error;
export const Model$Model$2 = (value) => value.error;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$paused = (value) => value.paused;
export const Model$Model$5 = (value) => value.paused;
export const Model$Model$light_bg = (value) => value.light_bg;
export const Model$Model$6 = (value) => value.light_bg;
export const Model$Model$current_name = (value) => value.current_name;
export const Model$Model$7 = (value) => value.current_name;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$8 = (value) => value.drawings;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class TogglePause extends $CustomType {}
export const Msg$TogglePause$const = new TogglePause();
export const Msg$TogglePause = () => Msg$TogglePause$const;
export const Msg$isTogglePause = (value) => value instanceof TogglePause;

export class RestartAnim extends $CustomType {}
export const Msg$RestartAnim$const = new RestartAnim();
export const Msg$RestartAnim = () => Msg$RestartAnim$const;
export const Msg$isRestartAnim = (value) => value instanceof RestartAnim;

export class ToggleTheme extends $CustomType {}
export const Msg$ToggleTheme$const = new ToggleTheme();
export const Msg$ToggleTheme = () => Msg$ToggleTheme$const;
export const Msg$isToggleTheme = (value) => value instanceof ToggleTheme;

const new_drawing_value = "__new_drawing__";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://kimmy-codes.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = true;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let $ = $data.load_library();
  let current_name = $[0];
  let drawings = $[1];
  let initial_code = $result.unwrap($list.key_find(drawings, current_name), "");
  return [
    new Model(
      initial_code,
      true,
      Option$None$const,
      10,
      1.0,
      false,
      false,
      current_name,
      drawings,
    ),
    $effect.batch(
      listPrepend(
        $editor.mount(initial_code, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from(
            (dispatch) => { return dispatch(new SetCode(initial_code)); },
          ),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function update_drawing_code(drawings, name, code) {
  return $list.map(
    drawings,
    (d) => {
      let $ = d[0] === name;
      if ($) {
        return [name, code];
      } else {
        return d;
      }
    },
  );
}

function eval_and_render(model, shape_slider, text) {
  let updated_drawings = update_drawing_code(
    model.drawings,
    model.current_name,
    text,
  );
  let save_fx = $effect.from(
    (_) => { return $data.save_library(model.current_name, updated_drawings); },
  );
  let _block;
  let $ = model.light_bg;
  if ($) {
    _block = "#1d4ed8";
  } else {
    _block = "#89ddff";
  }
  let default_color = _block;
  let $1 = run_source(shape_slider, text);
  if ($1 instanceof Ok) {
    let paths = $1[0];
    let rendered = $list.map(
      paths,
      (p) => { return $render.render_path(p, default_color); },
    );
    return [
      new Model(
        text,
        model.code_open,
        Option$None$const,
        shape_slider,
        model.speed,
        model.paused,
        model.light_bg,
        model.current_name,
        updated_drawings,
      ),
      $effect.batch(
        listPrepend(
          save_fx,
          listPrepend(
            $effect.from((_) => { return $render.set_drawing(rendered); }),
            $List$Empty$const,
          ),
        ),
      ),
    ];
  } else {
    let msg = $1[0];
    return [
      new Model(
        text,
        model.code_open,
        new Some(msg),
        shape_slider,
        model.speed,
        model.paused,
        model.light_bg,
        model.current_name,
        updated_drawings,
      ),
      $effect.batch(
        listPrepend(
          save_fx,
          listPrepend(
            $effect.from(
              (_) => { return $render.set_drawing($List$Empty$const); },
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ];
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    return eval_and_render(model, model.shape_slider, text);
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        model.paused,
        model.light_bg,
        model.current_name,
        model.drawings,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetShapeSlider) {
    let raw = msg[0];
    let val = $result.unwrap($int.parse(raw), model.shape_slider);
    return eval_and_render(model, val, model.source);
  } else if (msg instanceof SetSpeed) {
    let raw = msg[0];
    let _block;
    let $ = $float.parse(raw);
    if ($ instanceof Ok) {
      let f = $[0];
      _block = f;
    } else {
      let $1 = $int.parse(raw);
      if ($1 instanceof Ok) {
        let i = $1[0];
        _block = $int.to_float(i);
      } else {
        _block = model.speed;
      }
    }
    let rate = _block;
    return [
      new Model(
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        rate,
        rate === 0.0,
        model.light_bg,
        model.current_name,
        model.drawings,
      ),
      $effect.from((_) => { return $render.set_speed(rate); }),
    ];
  } else if (msg instanceof SelectDrawing) {
    let choice = msg[0];
    let $ = choice === new_drawing_value;
    if ($) {
      let name = $string.trim($data.prompt_drawing_name());
      let $1 = name === "";
      if ($1) {
        return [model, $effect.none()];
      } else {
        let template = "fn draw(shape_slider: Int) -> List(Path) {\n  []\n}\n";
        let updated_drawings = $list.append(
          model.drawings,
          listPrepend([name, template], $List$Empty$const),
        );
        let next_model = new Model(
          template,
          model.code_open,
          model.error,
          model.shape_slider,
          model.speed,
          model.paused,
          model.light_bg,
          name,
          updated_drawings,
        );
        return [
          next_model,
          $effect.batch(
            listPrepend(
              $editor.mount(template, (var0) => { return new SetCode(var0); }),
              listPrepend(
                $effect.from(
                  (dispatch) => { return dispatch(new SetCode(template)); },
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ];
      }
    } else {
      let code = $result.unwrap($list.key_find(model.drawings, choice), "");
      let next_model = new Model(
        code,
        model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        model.paused,
        model.light_bg,
        choice,
        model.drawings,
      );
      return [
        next_model,
        $effect.batch(
          listPrepend(
            $editor.mount(code, (var0) => { return new SetCode(var0); }),
            listPrepend(
              $effect.from(
                (dispatch) => { return dispatch(new SetCode(code)); },
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ];
    }
  } else if (msg instanceof TogglePause) {
    let next_paused = !model.paused;
    let _block;
    if (next_paused) {
      _block = 0.0;
    } else {
      let $ = model.speed === 0.0;
      if ($) {
        _block = 1.0;
      } else {
        _block = model.speed;
      }
    }
    let applied_rate = _block;
    let _block$1;
    if (next_paused) {
      _block$1 = model.speed;
    } else {
      _block$1 = applied_rate;
    }
    let next_speed = _block$1;
    return [
      new Model(
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        next_speed,
        next_paused,
        model.light_bg,
        model.current_name,
        model.drawings,
      ),
      $effect.from((_) => { return $render.set_speed(applied_rate); }),
    ];
  } else if (msg instanceof RestartAnim) {
    return [model, $effect.from((_) => { return $render.reset_clock(); })];
  } else {
    let next_model = new Model(
      model.source,
      model.code_open,
      model.error,
      model.shape_slider,
      model.speed,
      model.paused,
      !model.light_bg,
      model.current_name,
      model.drawings,
    );
    return eval_and_render(
      next_model,
      next_model.shape_slider,
      next_model.source,
    );
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  let _block;
  let $ = model.light_bg;
  if ($) {
    _block = "background: #f8fafc; color: #0f172a;";
  } else {
    _block = "";
  }
  let area_style = _block;
  let _block$1;
  let $1 = model.paused;
  if ($1) {
    _block$1 = "Play";
  } else {
    _block$1 = "Pause";
  }
  let pause_label = _block$1;
  let _block$2;
  let $2 = model.light_bg;
  if ($2) {
    _block$2 = "Dark Bg";
  } else {
    _block$2 = "Light Bg";
  }
  let theme_label = _block$2;
  return $html.div(
    listPrepend(
      $attr.class$("canvas-area"),
      listPrepend($attr.attribute("style", area_style), $List$Empty$const),
    ),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        (() => {
          let $3 = model.error;
          if ($3 instanceof Some) {
            let msg = $3[0];
            return $html.pre(
              listPrepend($attr.class$("error-banner"), $List$Empty$const),
              listPrepend($html.text(msg), $List$Empty$const),
            );
          } else {
            return $element.none();
          }
        })(),
        listPrepend(
          $html.canvas(
            listPrepend(
              $attr.id("animation-canvas"),
              listPrepend($attr.class$("canvas"), $List$Empty$const),
            ),
          ),
          listPrepend(
            $html.div(
              listPrepend($attr.class$("controls-bar"), $List$Empty$const),
              listPrepend(
                $html.button(
                  listPrepend(
                    $attr.class$("icon-btn"),
                    listPrepend(
                      $attr.attribute("title", "Restart animation"),
                      listPrepend(
                        $event.on_click(Msg$RestartAnim$const),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                  listPrepend($html.text("Restart"), $List$Empty$const),
                ),
                listPrepend(
                  $html.button(
                    listPrepend(
                      $attr.class$("icon-btn"),
                      listPrepend(
                        $attr.attribute("title", "Pause or resume"),
                        listPrepend(
                          $event.on_click(Msg$TogglePause$const),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                    listPrepend($html.text(pause_label), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.button(
                      listPrepend(
                        $attr.class$("icon-btn"),
                        listPrepend(
                          $attr.attribute("title", "Toggle canvas theme"),
                          listPrepend(
                            $event.on_click(Msg$ToggleTheme$const),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                      listPrepend($html.text(theme_label), $List$Empty$const),
                    ),
                    listPrepend(
                      $html.label(
                        listPrepend(
                          $attr.class$("slider-group"),
                          $List$Empty$const,
                        ),
                        listPrepend(
                          $html.text(
                            "Shape: " + $int.to_string(model.shape_slider),
                          ),
                          listPrepend(
                            $html.input(
                              listPrepend(
                                $attr.type_("range"),
                                listPrepend(
                                  $attr.min("0"),
                                  listPrepend(
                                    $attr.max("20"),
                                    listPrepend(
                                      $attr.value(
                                        $int.to_string(model.shape_slider),
                                      ),
                                      listPrepend(
                                        $attr.attribute(
                                          "data-test-id",
                                          "shape-slider",
                                        ),
                                        listPrepend(
                                          $event.on_input(
                                            (var0) => {
                                              return new SetShapeSlider(var0);
                                            },
                                          ),
                                          $List$Empty$const,
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                      listPrepend(
                        $html.label(
                          listPrepend(
                            $attr.class$("slider-group"),
                            $List$Empty$const,
                          ),
                          listPrepend(
                            $html.text(
                              ("Speed: " + $float.to_string(model.speed)) + "x",
                            ),
                            listPrepend(
                              $html.input(
                                listPrepend(
                                  $attr.type_("range"),
                                  listPrepend(
                                    $attr.min("-3.0"),
                                    listPrepend(
                                      $attr.max("3.0"),
                                      listPrepend(
                                        $attr.step("0.5"),
                                        listPrepend(
                                          $attr.value(
                                            $float.to_string(model.speed),
                                          ),
                                          listPrepend(
                                            $attr.attribute(
                                              "data-test-id",
                                              "speed-slider",
                                            ),
                                            listPrepend(
                                              $event.on_input(
                                                (var0) => {
                                                  return new SetSpeed(var0);
                                                },
                                              ),
                                              $List$Empty$const,
                                            ),
                                          ),
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
              ),
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

function view_drawing_select(model) {
  let drawing_options = $list.map(
    model.drawings,
    (d) => {
      return $html.option(
        listPrepend(
          $attr.value(d[0]),
          listPrepend(
            $attr.selected(d[0] === model.current_name),
            $List$Empty$const,
          ),
        ),
        d[0],
      );
    },
  );
  let new_option = $html.option(
    listPrepend(
      $attr.value(new_drawing_value),
      listPrepend($attr.selected(false), $List$Empty$const),
    ),
    "+ New drawing...",
  );
  return $html.select(
    listPrepend(
      $attr.class$("drawing-select"),
      listPrepend(
        $attr.attribute("data-test-id", "drawing-select"),
        listPrepend(
          $event.on_input((var0) => { return new SelectDrawing(var0); }),
          $List$Empty$const,
        ),
      ),
    ),
    $list.append(drawing_options, listPrepend(new_option, $List$Empty$const)),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend(
          $editor.view_panel(Msg$ToggleCode$const, view_drawing_select(model)),
          $List$Empty$const,
        ),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      391,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 11239,
        end: 11288,
        pattern_start: 11250,
        pattern_end: 11255
      }
    )
  }
  return undefined;
}

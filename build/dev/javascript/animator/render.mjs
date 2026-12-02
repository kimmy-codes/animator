//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
} from "./canvas.mjs";
import {
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import * as $shape from "./shape.mjs";
import { Arc, Circle, ColorShape, Line, Point, QuadBezier, RoseCurve } from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

function sin(x) {
  let two_pi = 6.283185307179586;
  let pi = 3.141592653589793;
  let n = $float.round(divideFloat(x, two_pi));
  let r = x - ($int.to_float(n) * two_pi);
  let _block;
  let $ = r > pi;
  if ($) {
    _block = r - two_pi;
  } else {
    let $1 = r < (0.0 - pi);
    if ($1) {
      _block = r + two_pi;
    } else {
      _block = r;
    }
  }
  let r$1 = _block;
  let r2 = r$1 * r$1;
  let r3 = r2 * r$1;
  let r5 = r3 * r2;
  let r7 = r5 * r2;
  let r9 = r7 * r2;
  return (((r$1 - (r3 / 6.0)) + (r5 / 120.0)) - (r7 / 5040.0)) + (r9 / 362880.0);
}

function cos(x) {
  return sin(x + 1.5707963267948966);
}

function range(from, to) {
  let $ = from > to;
  if ($) {
    return $List$Empty$const;
  } else {
    return listPrepend(from, range(from + 1, to));
  }
}

function rose_points(center, radius, petals, turns, steps) {
  let max_theta = turns * 6.283185307179586;
  let _pipe = range(0, steps);
  return $list.map(
    _pipe,
    (i) => {
      let theta = divideFloat(
        (max_theta * $int.to_float(i)),
        $int.to_float(steps)
      );
      let r = radius * cos(petals * theta);
      return new Point(center.x + (r * cos(theta)), center.y + (r * sin(theta)));
    },
  );
}

function bezier_points(p0, p1, p2, steps) {
  let _pipe = range(0, steps);
  return $list.map(
    _pipe,
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(steps));
      let u = 1.0 - t;
      let x = (((u * u) * p0.x) + (((2.0 * u) * t) * p1.x)) + ((t * t) * p2.x);
      let y = (((u * u) * p0.y) + (((2.0 * u) * t) * p1.y)) + ((t * t) * p2.y);
      return new Point(x, y);
    },
  );
}

function arc_points(center, radius, start_deg, end_deg, steps) {
  let step_deg = divideFloat((end_deg - start_deg), $int.to_float(steps));
  let _pipe = range(0, steps);
  return $list.map(
    _pipe,
    (i) => {
      let deg = start_deg + ($int.to_float(i) * step_deg);
      let rad = ((deg * 3.141592653589793)) / 180.0;
      return new Point(
        center.x + (radius * cos(rad)),
        center.y + (radius * sin(rad)),
      );
    },
  );
}

function render_shape(loop$s, loop$thickness, loop$color, loop$start, loop$end) {
  while (true) {
    let s = loop$s;
    let thickness = loop$thickness;
    let color = loop$color;
    let start = loop$start;
    let end = loop$end;
    if (s instanceof Line) {
      let a = s.start;
      let b = s.end;
      return new RenderPath(
        listPrepend(a, listPrepend(b, $List$Empty$const)),
        thickness,
        color,
        start,
        end,
      );
    } else if (s instanceof Circle) {
      let center = s.center;
      let radius = s.radius;
      return new RenderPath(
        arc_points(center, radius, 0.0, 360.0, 64),
        thickness,
        color,
        start,
        end,
      );
    } else if (s instanceof Arc) {
      let center = s.center;
      let radius = s.radius;
      let start_deg = s.start_deg;
      let end_deg = s.end_deg;
      return new RenderPath(
        arc_points(center, radius, start_deg, end_deg, 64),
        thickness,
        color,
        start,
        end,
      );
    } else if (s instanceof QuadBezier) {
      let a = s.start;
      let c = s.control;
      let b = s.end;
      return new RenderPath(
        bezier_points(a, c, b, 40),
        thickness,
        color,
        start,
        end,
      );
    } else if (s instanceof RoseCurve) {
      let center = s.center;
      let radius = s.radius;
      let petals = s.petals;
      let turns = s.turns;
      return new RenderPath(
        rose_points(center, radius, petals, turns, 240),
        thickness,
        color,
        start,
        end,
      );
    } else {
      let inner = s.inner;
      let custom_color = s.color;
      loop$s = inner;
      loop$thickness = thickness;
      loop$color = custom_color;
      loop$start = start;
      loop$end = end;
    }
  }
}

export function render_path(path, color) {
  return render_shape(path.shape, path.thickness, color, path.start, path.end);
}

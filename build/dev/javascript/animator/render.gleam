//// Convert each shape into a list of points called a RenderPath.

import gleam/float
import gleam/int
import gleam/list
import shape.{
  type Path, type Point, Arc, Circle, ColorShape, Line, Point, QuadBezier,
  RoseCurve,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

pub fn render_path(path: Path, color: String) -> RenderPath {
  render_shape(path.shape, path.thickness, color, path.start, path.end)
}

fn render_shape(
  s: shape.Shape,
  thickness: Float,
  color: String,
  start: Float,
  end: Float,
) -> RenderPath {
  case s {
    Line(a, b) -> RenderPath([a, b], thickness, color, start, end)
    Circle(center, radius) ->
      RenderPath(
        arc_points(center, radius, 0.0, 360.0, 64),
        thickness,
        color,
        start,
        end,
      )
    Arc(center, radius, start_deg, end_deg) ->
      RenderPath(
        arc_points(center, radius, start_deg, end_deg, 64),
        thickness,
        color,
        start,
        end,
      )
    QuadBezier(a, c, b) ->
      RenderPath(bezier_points(a, c, b, 40), thickness, color, start, end)
    RoseCurve(center, radius, petals, turns) ->
      RenderPath(
        rose_points(center, radius, petals, turns, 240),
        thickness,
        color,
        start,
        end,
      )
    ColorShape(inner, custom_color) ->
      render_shape(inner, thickness, custom_color, start, end)
  }
}

fn range(from: Int, to: Int) -> List(Int) {
  case from > to {
    True -> []
    False -> [from, ..range(from + 1, to)]
  }
}

fn arc_points(
  center: Point,
  radius: Float,
  start_deg: Float,
  end_deg: Float,
  steps: Int,
) -> List(Point) {
  let step_deg = { end_deg -. start_deg } /. int.to_float(steps)
  range(0, steps)
  |> list.map(fn(i) {
    let deg = start_deg +. int.to_float(i) *. step_deg
    let rad = deg *. 3.141592653589793 /. 180.0
    Point(center.x +. radius *. cos(rad), center.y +. radius *. sin(rad))
  })
}

fn bezier_points(p0: Point, p1: Point, p2: Point, steps: Int) -> List(Point) {
  range(0, steps)
  |> list.map(fn(i) {
    let t = int.to_float(i) /. int.to_float(steps)
    let u = 1.0 -. t
    let x = u *. u *. p0.x +. 2.0 *. u *. t *. p1.x +. t *. t *. p2.x
    let y = u *. u *. p0.y +. 2.0 *. u *. t *. p1.y +. t *. t *. p2.y
    Point(x, y)
  })
}

fn rose_points(
  center: Point,
  radius: Float,
  petals: Float,
  turns: Float,
  steps: Int,
) -> List(Point) {
  let max_theta = turns *. 6.283185307179586
  range(0, steps)
  |> list.map(fn(i) {
    let theta = max_theta *. int.to_float(i) /. int.to_float(steps)
    let r = radius *. cos(petals *. theta)
    Point(center.x +. r *. cos(theta), center.y +. r *. sin(theta))
  })
}

// Pure-Gleam sin and cos using range reduction + 9th-order Taylor polynomials
fn sin(x: Float) -> Float {
  let two_pi = 6.283185307179586
  let pi = 3.141592653589793
  let n = float.round(x /. two_pi)
  let r = x -. int.to_float(n) *. two_pi
  let r = case r >. pi {
    True -> r -. two_pi
    False ->
      case r <. 0.0 -. pi {
        True -> r +. two_pi
        False -> r
      }
  }
  let r2 = r *. r
  let r3 = r2 *. r
  let r5 = r3 *. r2
  let r7 = r5 *. r2
  let r9 = r7 *. r2
  r -. r3 /. 6.0 +. r5 /. 120.0 -. r7 /. 5040.0 +. r9 /. 362880.0
}

fn cos(x: Float) -> Float {
  sin(x +. 1.5707963267948966)
}
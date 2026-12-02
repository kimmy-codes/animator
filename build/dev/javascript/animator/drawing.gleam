//// Drawing a program: call its draw function on the shape slider's value and
//// convert the list it returns into the Paths the animator renders.
////
//// The user's integers become the Float fields the geometry needs.

import errors.{type EvalError, BadDrawing, PathLimit}
import evaluator.{type GlobalFrame, type Value, VData, VInt, VList}
import gleam/int
import gleam/list
import gleam/result
import limits
import shape.{
  type Path, type Point, type Shape, Arc, Circle, ColorShape, Line, Path, Point,
  QuadBezier, RoseCurve,
}

/// Call the program's draw function on shape_slider, returning its list of
/// paths or the evaluation error, so the app can show failures.
pub fn try_draw(
  shape_slider: Int,
  global: GlobalFrame,
) -> Result(List(Path), EvalError) {
  case evaluator.run("draw", [VInt(shape_slider)], global) {
    Ok(VList(items)) ->
      case list.length(items) > limits.path_limit {
        True -> Error(PathLimit)
        False -> list.try_map(items, to_path)
      }
    Ok(_) -> Error(BadDrawing("return value of draw is not a list"))
    Error(err) -> Error(err)
  }
}

fn to_path(v: Value) -> Result(Path, EvalError) {
  case v {
    VData("Path", [shape, VInt(start), VInt(end), VInt(thickness)]) -> {
      use s <- result.try(to_shape(shape))
      Ok(Path(
        s,
        int.to_float(start),
        int.to_float(end),
        int.to_float(thickness),
      ))
    }
    _ -> Error(BadDrawing("some element is not a well-formed path"))
  }
}

fn to_shape(v: Value) -> Result(Shape, EvalError) {
  case v {
    VData("Line", [start, end]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(Line(a, b))
    }
    VData("Circle", [center, VInt(radius)]) -> {
      use c <- result.try(to_point(center))
      Ok(Circle(c, int.to_float(radius)))
    }
    VData("Arc", [center, VInt(radius), VInt(start_deg), VInt(end_deg)]) -> {
      use c <- result.try(to_point(center))
      Ok(Arc(
        c,
        int.to_float(radius),
        int.to_float(start_deg),
        int.to_float(end_deg),
      ))
    }
    VData("QuadBezier", [start, control, end]) -> {
      use a <- result.try(to_point(start))
      use c <- result.try(to_point(control))
      use b <- result.try(to_point(end))
      Ok(QuadBezier(a, c, b))
    }
    VData("RoseCurve", [center, VInt(radius), VInt(petals), VInt(turns)]) -> {
      use c <- result.try(to_point(center))
      Ok(RoseCurve(
        c,
        int.to_float(radius),
        int.to_float(petals),
        int.to_float(turns),
      ))
    }
    VData("ColorShape", [inner, color_val]) -> {
      use s <- result.try(to_shape(inner))
      use color <- result.try(to_color(color_val))
      Ok(ColorShape(s, color))
    }
    _ -> Error(BadDrawing("a Path's shape must be a recognized shape"))
  }
}

fn to_color(v: Value) -> Result(String, EvalError) {
  case v {
    VData("RGB", [VInt(r), VInt(g), VInt(b)]) -> {
      let cr = clamp(r, 0, 255)
      let cg = clamp(g, 0, 255)
      let cb = clamp(b, 0, 255)
      Ok(
        "rgb("
        <> int.to_string(cr)
        <> ", "
        <> int.to_string(cg)
        <> ", "
        <> int.to_string(cb)
        <> ")",
      )
    }
    VData("HSL", [VInt(h), VInt(s), VInt(l)]) -> {
      let ch = wrap_hue(h)
      let cs = clamp(s, 0, 100)
      let cl = clamp(l, 0, 100)
      Ok(
        "hsl("
        <> int.to_string(ch)
        <> ", "
        <> int.to_string(cs)
        <> "%, "
        <> int.to_string(cl)
        <> "%)",
      )
    }
    _ -> Error(BadDrawing("color must be RGB(r, g, b) or HSL(h, s, l)"))
  }
}

fn clamp(val: Int, low: Int, high: Int) -> Int {
  case val < low {
    True -> low
    False ->
      case val > high {
        True -> high
        False -> val
      }
  }
}

fn wrap_hue(h: Int) -> Int {
  let rem = h % 360
  case rem < 0 {
    True -> rem + 360
    False -> rem
  }
}

fn to_point(v: Value) -> Result(Point, EvalError) {
  case v {
    VData("Point", [VInt(x), VInt(y)]) ->
      Ok(Point(int.to_float(x), int.to_float(y)))
    _ -> Error(BadDrawing("expected a Point"))
  }
}
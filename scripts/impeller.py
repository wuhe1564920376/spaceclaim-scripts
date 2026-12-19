# Python Script, API Version = V251
# -*- coding: utf-8 -*-
# 简化离心叶轮。仅演示样条叶型和周向复制，不用于实际叶轮气动设计。
# 在空白设计中运行。尺寸为 mm，角度为度。轮盘顶面为 Z = 0。
import math
from System import Array
from System.Collections.Generic import List
from SpaceClaim.Api.V251 import DesignBody
from SpaceClaim.Api.V251.Geometry import (Point, Frame, Direction, Plane, Circle,
    CurveSegment, ITrimmedCurve, Profile, NurbsCurve, Line, Matrix)
from SpaceClaim.Api.V251.Modeler import Body

disk_r, disk_h = 80.0, 7.0    # 轮盘半径、厚度
bore_r, hub_r = 10.0, 19.0    # 轴孔半径、轮毂外半径
hub_h = 30.0                  # 轮毂高出轮盘顶面的距离
vanes = 12                    # 叶片数
r_in, r_out = 22.0, 78.0      # 叶片内、外半径
height = 23.0                 # 等高叶片
arc_width = 3.2               # 同一半径处两侧的圆弧间距
wrap_deg = 54.0               # 从内缘到外缘的周向偏转角

root = GetRootPart()
if root.Bodies.Count or root.Components.Count or root.Curves.Count:
    raise ValueError("Open a new empty design before running this script.")
if not (0 < bore_r < hub_r < r_in < r_out < disk_r and min(height, disk_h, hub_h) > 0):
    raise ValueError("Check radial order and heights.")
if not isinstance(vanes, int) or not 2 <= vanes <= 48 or abs(wrap_deg) > 120:
    raise ValueError("Use 2 to 48 blades and up to 120 degrees of wrap.")
if not 0 < arc_width < 0.9 * 2 * math.pi * r_in / vanes:
    raise ValueError("Check blade spacing at the inlet.")

def round_body(z, radius, length):
    frame = Frame.Create(Point.Create(0, 0, z / 1000.0), Direction.DirX, Direction.DirY)
    loop = List[ITrimmedCurve]()
    loop.Add(CurveSegment.Create(Circle.Create(frame, radius / 1000.0)))
    return Body.ExtrudeProfile(Profile(Plane.Create(frame), loop), length / 1000.0)

def side(sign):
    points = List[Point]()
    for k in range(25):
        t = k / 24.0
        r = r_in + t * (r_out - r_in)
        a = -math.radians(wrap_deg) * (0.45*t + 0.55*t*t)
        a += sign * arc_width / (2.0 * r)
        points.Add(Point.Create(r * math.cos(a) / 1000.0, r * math.sin(a) / 1000.0, 0))
    return points

def blade():
    low, high = side(-1), side(1)
    high.Reverse()
    wire = List[ITrimmedCurve]()
    for a, b in [(low, high), (high, low)]:
        curve = NurbsCurve.CreateThroughPoints(False, a, 0.000001)
        wire.Add(CurveSegment.Create(curve))
        wire.Add(CurveSegment.Create(a[a.Count - 1], b[0]))
    return Body.ExtrudeProfile(Profile(Plane.PlaneXY, wire), height / 1000.0)

wheel = round_body(-disk_h, disk_r, disk_h)
wheel.Unite(Array[Body]([round_body(-disk_h, hub_r, disk_h + hub_h)]))
wheel.Subtract(Array[Body]([round_body(-disk_h - 1, bore_r, disk_h + hub_h + 2)]))
# 只拟合一次，复制同一片实体并绕 Z 轴等角度旋转。
axis = Line.Create(Point.Create(0, 0, 0), Direction.DirZ)
parts = [blade()]
for i in range(1, vanes):
    copy = parts[0].Copy()
    copy.Transform(Matrix.CreateRotation(axis, 2.0 * math.pi * i / vanes))
    parts.append(copy)
DesignBody.Create(root, "Disk and hub", wheel)
for i, part in enumerate(parts):
    DesignBody.Create(root, "Vane %02d" % (i + 1), part)

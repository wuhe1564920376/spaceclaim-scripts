# Python Script, API Version = V251
# -*- coding: utf-8 -*-
# 法兰盘与圆周沉孔。仅用于几何练习，尺寸不对应法兰标准。
# 空白设计中运行。所有输入尺寸均为 mm，角度为度。
import math
from System import Array
from System.Collections.Generic import List
from SpaceClaim.Api.V251 import DesignBody
from SpaceClaim.Api.V251.Geometry import (Point, Frame, Direction, Plane,
    Circle, CurveSegment, ITrimmedCurve, Profile)
from SpaceClaim.Api.V251.Modeler import Body

outer_d = 160.0           # 盘体外径
plate_h = 14.0            # 盘厚
bore_d = 54.0             # 中心通孔直径
boss_d = 86.0             # 凸台外径
boss_h = 12.0             # 凸台高度
pitch_d = 124.0           # 螺栓孔分布圆直径
hole_n = 8                # 均布孔数
hole_d = 14.0             # 螺栓通孔直径
seat_d = 21.0             # 沉孔直径
seat_depth = 4.0          # 从盘体上表面算起
start_deg = 0.0           # 首孔相对 X 正向的角度

def cylinder(x, y, z, diameter, height):
    center = Point.Create(x / 1000.0, y / 1000.0, z / 1000.0)
    frame = Frame.Create(center, Direction.DirX, Direction.DirY)
    boundary = List[ITrimmedCurve]()
    boundary.Add(CurveSegment.Create(Circle.Create(frame, diameter / 2000.0)))
    return Body.ExtrudeProfile(Profile(Plane.Create(frame), boundary), height / 1000.0)

root = GetRootPart()
if root.Bodies.Count or root.Components.Count or root.Curves.Count:
    raise ValueError("Open a new empty design before running this script.")
if not (0 < bore_d < boss_d < pitch_d < outer_d and 0 < seat_depth < plate_h and boss_h > 0):
    raise ValueError("Check diameters, plate thickness and boss height.")
if not isinstance(hole_n, int) or not 2 <= hole_n <= 120 or not 0 < hole_d < seat_d:
    raise ValueError("Check the hole count and counterbore diameters.")
if seat_d >= min(pitch_d - boss_d, outer_d - pitch_d, pitch_d * math.sin(math.pi / hole_n)):
    raise ValueError("The counterbores intersect the rim, boss or each other.")

# 先在内存中完成布尔运算，最后将一个实体加入设计。
part = cylinder(0, 0, 0, outer_d, plate_h)
part.Unite(Array[Body]([cylinder(0, 0, 0, boss_d, plate_h + boss_h)]))
holes = [cylinder(0, 0, -1, bore_d, plate_h + boss_h + 2)]
seats = []
for i in range(hole_n):
    angle = math.radians(start_deg) + i * 2.0 * math.pi / hole_n
    x = 0.5 * pitch_d * math.cos(angle)
    y = 0.5 * pitch_d * math.sin(angle)
    holes.append(cylinder(x, y, -1, hole_d, plate_h + 2))
    seats.append(cylinder(x, y, plate_h - seat_depth, seat_d, seat_depth + 1))
part.Subtract(Array[Body](holes))
part.Subtract(Array[Body](seats))
DesignBody.Create(root, "Flange", part)

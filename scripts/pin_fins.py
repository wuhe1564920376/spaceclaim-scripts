# Python Script, API Version = V251
# -*- coding: utf-8 -*-
# 错列圆柱针肋。空白设计中运行，底板中心位于 Z 轴上。
# 线性尺寸均为 mm。奇数排比偶数排少一根，并错开半个横向节距。
from System import Array
from System.Collections.Generic import List
from SpaceClaim.Api.V251 import DesignBody
from SpaceClaim.Api.V251.Geometry import (Point, Frame, Direction, Plane,
    Circle, CurveSegment, ITrimmedCurve, Profile)
from SpaceClaim.Api.V251.Modeler import Body

length, width = 80.0, 56.0   # 底板长、宽
plate_h = 5.0                # 底板厚度
pin_d, pin_h = 4.4, 15.0     # 直径、从底板上表面算起的高度
cols, rows = 8, 6            # 首排根数、总排数，从第 0 排开始
pitch_x, pitch_y = 9.0, 9.0  # 横向、纵向中心距

root = GetRootPart()
if root.Bodies.Count or root.Components.Count or root.Curves.Count:
    raise ValueError("Open a new empty design before running this script.")
if not (isinstance(rows, int) and isinstance(cols, int) and rows >= 1 and cols >= 2 and rows * cols <= 500):
    raise ValueError("Use integer counts with 1+ rows, 2+ columns and at most 500 locations.")
if min(plate_h, pin_h, pin_d, pitch_x, pitch_y) <= 0:
    raise ValueError("Heights, diameter and pitches must be positive.")
if (cols - 1) * pitch_x + pin_d >= length or (rows - 1) * pitch_y + pin_d >= width:
    raise ValueError("Increase the plate size or decrease the array span.")
if pin_d >= min(pitch_x, (pitch_y**2 + (pitch_x / 2.0)**2)**0.5, 2 * pitch_y):
    raise ValueError("The pin profiles must not touch or overlap.")

def xy(x, y):
    return Point.Create(x / 1000.0, y / 1000.0, 0)

corners = [xy(sx * length * 0.5, sy * width * 0.5)
           for sx, sy in [(-1,-1), (1,-1), (1,1), (-1,1)]]
border = List[ITrimmedCurve]()
for i in range(4):
    border.Add(CurveSegment.Create(corners[i], corners[(i + 1) % 4]))
plate = Body.ExtrudeProfile(Profile(Plane.PlaneXY, border), plate_h / 1000.0)

pins = []
for row in range(rows):
    n = cols - row % 2
    y = (row - 0.5 * (rows - 1)) * pitch_y
    for j in range(n):
        x = (j - 0.5 * (n - 1)) * pitch_x
        frame = Frame.Create(xy(x, y), Direction.DirX, Direction.DirY)
        edge = List[ITrimmedCurve]()
        edge.Add(CurveSegment.Create(Circle.Create(frame, pin_d / 2000.0)))
        profile = Profile(Plane.PlaneXY, edge)
        pins.append(Body.ExtrudeProfile(profile, (pin_h + plate_h) / 1000.0))
plate.Unite(Array[Body](pins))
DesignBody.Create(root, "Staggered pins - " + str(len(pins)), plate)

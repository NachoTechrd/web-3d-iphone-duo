"""Aplica el contorno trazado sobre la foto original sin alterar los píxeles interiores."""
import math
import subprocess
import sys
from pathlib import Path

source, destination = map(Path, sys.argv[1:3])
width, height = 590, 700
crop = "crop=590:700:545:95"
# Contorno trazado en una prueba a 472 × 560 del recorte original.
points = [(28, 45)]
def line(x, y):
    points.append((x, y))
def curve(cx, cy, x, y):
    ax, ay = points[-1]
    for i in range(1, 25):
        t = i / 24
        points.append(((1-t)**2*ax+2*(1-t)*t*cx+t*t*x, (1-t)**2*ay+2*(1-t)*t*cy+t*t*y))

curve(28,40,34,39); line(34,33); curve(35,23,48,23); line(66,22)
curve(74,19,94,20); line(379,24); curve(436,26,441,84)
line(441,160); curve(445,159,445,167); line(445,247); curve(445,253,442,255)
line(442,283); curve(445,283,445,288); line(445,338); curve(445,343,442,345)
line(441,477); curve(442,541,389,545); line(83,546); curve(67,546,58,542)
line(42,541); curve(34,541,34,530); curve(28,530,28,525); line(28,45)

points = [(x/0.8,y/0.8) for x,y in points]
if len(sys.argv) > 3 and sys.argv[3] == "trasera":
    width, height = 550, 450
    crop = "crop=550:450:565:18"
    points = [(147, 57)]
    line(151,54); line(151,50); curve(151,45,158,45); line(167,45)
    curve(173,43,183,44); line(368,44); curve(407,44,408,84)
    line(408,135); line(410,136); line(410,199); line(408,203)
    line(408,221); line(410,223); line(410,264); line(408,266)
    line(408,361); curve(408,402,373,403); line(178,403)
    curve(169,403,164,402); line(155,402); curve(150,401,150,392)
    line(147,390); line(147,57)
alpha = bytearray(width*height)
for y in range(height):
    coverage = [0.0]*width
    for offset in (0.125,0.375,0.625,0.875):
        row = y+offset
        hits = sorted(ax+(bx-ax)*(row-ay)/(by-ay) for (ax,ay),(bx,by) in zip(points,points[1:]) if min(ay,by)<=row<max(ay,by))
        for left,right in zip(hits[::2],hits[1::2]):
            for x in range(math.floor(left),math.ceil(right)):
                coverage[x] += max(0,min(right,x+1)-max(left,x))/4
    alpha[y*width:(y+1)*width] = bytes(round(x*255) for x in coverage)
rgba = bytearray(subprocess.check_output(["ffmpeg","-v","error","-i",str(source),"-vf",crop,"-frames:v","1","-f","rawvideo","-pix_fmt","rgba","pipe:1"]))
rgba[3::4] = alpha
subprocess.run(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgba","-s",f"{width}x{height}","-i","pipe:0","-frames:v","1","-c:v","libwebp","-quality","95",str(destination)],input=rgba,check=True)

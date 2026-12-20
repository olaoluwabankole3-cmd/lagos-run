"""Cut the existing bridge rail at the service landing's crossing."""
import json
from math import hypot
from pathlib import Path
import bpy

office_path = Path(__file__).resolve().parents[1] / 'public/marina-office.json'

def open_service_landing():
    config = json.loads(office_path.read_text())
    low, high = config['bridgeOpening']
    ax, z0 = config['origin']
    u, v = config['direction']
    length = hypot(u, v)
    tx, tz = u / length, v / length
    def local(p):
        dx, dz = p.x - ax, -p.y - z0
        return dx * tx + dz * tz, -dx * tz + dz * tx
    collection = bpy.data.collections['05  Marina promenade']
    for obj in list(collection.objects):
        if obj.name.startswith('Bridge guardrail posts'):
            along, side = local(obj.matrix_world.translation)
            if low < along < high and abs(side + 3.77) < .10:
                bpy.data.objects.remove(obj, do_unlink=True)
        if obj.type != 'CURVE' or not obj.name.startswith('Bridge guardrail'):
            continue
        line = obj.data.splines[0].points
        if len(line) != 2:
            continue
        start, end = (point.co.copy() for point in line)
        (a, sa), (b, sb) = (local(obj.matrix_world @ p.to_3d()) for p in (start, end))
        if not (a < low < high < b and abs(sa + 3.77) < .10 and abs(sb + 3.77) < .10):
            continue
        second = obj.copy()
        second.data = obj.data.copy()
        collection.objects.link(second)
        second.name = 'Bridge guardrail after service landing'
        second.data.splines[0].points[0].co = start.lerp(end, (high - a) / (b - a))
        line[1].co = start.lerp(end, (low - a) / (b - a))
        obj.name = 'Bridge guardrail before service landing'

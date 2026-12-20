"""Convert an OpenStreetMap XML extract for Lagos Island to game coordinates.

Source: https://api.openstreetmap.org/api/0.6/map?bbox=3.3797,6.4480,3.3941,6.4609
Data © OpenStreetMap contributors, ODbL 1.0.
"""
import json
import math
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

LAT, LON = 6.4546, 3.3869
BOUNDS = [-792, -692, 792, 710]
WIDTHS = {
    "primary": 11, "secondary": 8.4, "tertiary": 7.1,
    "residential": 5.7, "unclassified": 6.6, "service": 4.2,
    "living_street": 4.8, "pedestrian": 5.1,
}

def tags(element):
    return {tag.attrib["k"]: tag.attrib["v"] for tag in element.findall("tag")}

def positive(value):
    try:
        number = float(value.removesuffix(" m"))
    except ValueError:
        return None
    return number if 0 < number < 150 else None

def visible(points, margin=0):
    return (
        max(x for x, z in points) >= BOUNDS[0] - margin
        and min(x for x, z in points) <= BOUNDS[2] + margin
        and max(z for x, z in points) >= BOUNDS[1] - margin
        and min(z for x, z in points) <= BOUNDS[3] + margin
    )

def project(root):
    coords = {}
    for point in root.findall("node"):
        lat, lon = (float(point.attrib[key]) for key in ("lat", "lon"))
        coords[point.attrib["id"]] = [
            round((lon - LON) * 111320 * math.cos(math.radians(LAT)), 2),
            round((LAT - lat) * 110574, 2),
        ]
    return coords

def water_polygons(source):
    from shapely.geometry import LineString, box
    from shapely.ops import polygonize, unary_union

    root = ET.parse(source).getroot()
    coords = project(root)
    ways = {
        way.attrib["id"]: [coords[nd.attrib["ref"]] for nd in way.findall("nd")]
        for way in root.findall("way")
    }
    water = []
    viewport = box(*BOUNDS)
    for relation in root.findall("relation"):
        props = tags(relation)
        if props.get("natural") != "water":
            continue
        outer, inner = [], []
        for member in relation.findall("member"):
            if member.get("type") != "way" or member.get("ref") not in ways:
                continue
            rings = inner if member.get("role") == "inner" else outer
            line = ways[member.attrib["ref"]]
            if len(line) >= 2:
                rings.append(LineString(line))
        land = unary_union(list(polygonize(inner)))
        clipped = unary_union(list(polygonize(outer))).difference(land).intersection(viewport)
        for poly in getattr(clipped, "geoms", [clipped]):
            if poly.geom_type != "Polygon" or poly.area < 3:
                continue
            poly = poly.simplify(.34, preserve_topology=True)
            rings = [
                [[round(x, 2), round(z, 2)] for x, z in ring.coords[:-1]]
                for ring in [poly.exterior, *poly.interiors]
            ]
            water.append(["water", props.get("name", ""), rings[0], rings[1:]])
    return water

def convert(source, water_sources=()):
    root = ET.parse(source).getroot()
    coords = project(root)
    node_index = {}
    nodes, roads, buildings, spaces = [], [], [], []
    for way in root.findall("way"):
        props = tags(way)
        refs = [node.attrib["ref"] for node in way.findall("nd")]
        if len(refs) < 2 or any(ref not in coords for ref in refs):
            continue
        points = [coords[ref] for ref in refs]
        if not visible(points):
            continue
        kind = props.get("highway")
        if kind in WIDTHS and props.get("tunnel") != "yes" and props.get("bridge") not in {"yes", "viaduct"}:
            ids = []
            for ref in refs:
                if ref not in node_index:
                    node_index[ref] = len(nodes)
                    nodes.append(coords[ref])
                if not ids or ids[-1] != node_index[ref]:
                    ids.append(node_index[ref])
            width = positive(props.get("width", "")) or WIDTHS[kind]
            roads.append([kind, props.get("name", ""), width, ids])
        if len(refs) >= 4 and refs[0] == refs[-1]:
            if props.get("leisure") in {"garden", "park"} or props.get("natural") == "water":
                spaces.append([props.get("natural", "park"), props.get("name", ""), points[:-1]])
        building = props.get("building")
        if building and building != "no" and len(refs) >= 4 and refs[0] == refs[-1]:
            height = positive(props.get("height", ""))
            levels = positive(props.get("building:levels", ""))
            buildings.append([
                int(way.attrib["id"]), building, height or (levels * 3.1 if levels else 0),
                points[:-1], props.get("name", ""),
            ])
    for water_source in water_sources:
        spaces.extend(water_polygons(water_source))
    return {"bounds": BOUNDS, "nodes": nodes, "roads": roads, "buildings": buildings, "spaces": spaces}

if __name__ == "__main__":
    target = Path(__file__).resolve().parent.parent / "public" / "lagos-map.json"
    target.write_text(json.dumps(convert(sys.argv[1], sys.argv[2:]), separators=(",", ":")) + "\n")

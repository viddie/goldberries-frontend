import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Box, Dialog, Tooltip } from "@mui/material";
import { useTheme } from "@emotion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCompress, faExpand, faLocationCrosshairs } from "@fortawesome/free-solid-svg-icons";

import { CustomIconButton, LoadingSpinner } from "../basic";

import { ROOM_COLORS } from "./MapDataViewer";
import { useViewerStore } from "./viewer/useViewerStore";

const TILE_SIZE = 8;
// Screen pixels per tile
const DEFAULT_ZOOM = 0.2;
const MIN_ZOOM = 0.02;
const MAX_ZOOM = 4;
// The full minimap is zoomed in by this factor compared to the small one
const FULL_ZOOM_FACTOR = 3;
const ZOOM_SPEED = 1.15;
// Movements below this many pixels count as a click instead of a drag
const DRAG_THRESHOLD = 3;
// Duration of the movement to another room, in milliseconds. Every doubling of the distance (in tiles) adds the same time
const MOVE_BASE_DURATION = 400;
const MOVE_DURATION_PER_DOUBLING = 100;
const MOVE_DISTANCE_UNIT = 40;
const MOVE_MAX_DURATION = 1200;
const CURRENT_ROOM_COLORS = { solids: "#e53935", background: "#7d2b29" };
const CURRENT_ROOM_OUTLINE_COLOR = "#ffffff";
const DEFAULT_ROOM_COLOR = "#ffffff";
// Color that the room colors are faded into
const FADE_COLOR = "#2a2a2a";
// How much of the room color is left. The background has to be distinguishable on its own, since rooms can have few or
// no solid tiles
const ROOM_COLOR_STRENGTHS = {
  untouched: { solids: 1, background: 0.48 },
  visited: { solids: 0.32, background: 0.1 },
};
// Space between adjacent rooms, in screen pixels
const ROOM_GAP = 1;
const PATH_COLOR = "#ffb300";
const PATH_WIDTH = 1;
const MARKER_WIDTH = 2;
// Dark lines around the marker outlines, and around the text of the labels
const MARKER_SEPARATOR_WIDTH = 1;
const MARKER_SEPARATOR_COLOR = "#141414";
const MARKER_LABEL_SEPARATOR = " / ";
const MARKER_LABEL_FONT_SIZES = { small: 10, full: 13 };
const MARKER_LABEL_GAP = 2;

// mapRooms is undefined while loading. visitedRooms are the names of the rooms visited in the current run, in order (oldest first).
// markers are rooms with a special outline and a label, as { room, label, color } with the name of the room
export function MapMinimap({
  mapId,
  mapRooms,
  currentRoom,
  visitedRooms,
  markers,
  showRoomColors,
  showPath,
  minHeight = 120,
}) {
  // Shared between the small and the full minimap, so both show the same spot in their center. The zoom is the one of
  // the small minimap.
  // The view follows the current room as long as center is null
  const [view, setView] = useState({ center: null, zoom: DEFAULT_ZOOM });
  const [isFull, setIsFull] = useState(false);
  const canvasProps = {
    mapRooms,
    currentRoom,
    visitedRooms,
    markers,
    showRoomColors,
    showPath,
    view,
    setView,
  };

  const [viewMapId, setViewMapId] = useState(mapId);
  if (viewMapId !== mapId) {
    setViewMapId(mapId);
    setView((prev) => ({ ...prev, center: null }));
  }

  return (
    <>
      <MinimapCanvas {...canvasProps} minHeight={minHeight} onToggleFull={() => setIsFull(true)} />
      <Dialog
        open={isFull}
        onClose={() => setIsFull(false)}
        maxWidth={false}
        PaperProps={{ sx: { width: "100%", height: "100%", overflow: "hidden" } }}
      >
        <MinimapCanvas {...canvasProps} isFull onToggleFull={() => setIsFull(false)} />
      </Dialog>
    </>
  );
}

function MinimapCanvas({
  mapRooms,
  currentRoom,
  visitedRooms,
  markers,
  showRoomColors,
  showPath,
  view,
  setView,
  minHeight = 0,
  isFull = false,
  onToggleFull,
}) {
  const { t } = useTranslation(undefined, { keyPrefix: "map_data.minimap" });
  const theme = useTheme();
  const antiSpoilerMode = useViewerStore((s) => s.antiSpoilerMode);
  const showFillerRooms = useViewerStore((s) => s.showFillerRooms);
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointersRef = useRef(new Map());
  const isDraggingRef = useRef(false);
  // The center that is currently drawn, the rooms it belongs to and if the view follows the current room. Null if nothing
  // is drawn
  const displayedRef = useRef(null);
  // The current movement to another room, null if the view isn't moving
  const movementRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const zoomFactor = isFull ? FULL_ZOOM_FACTOR : 1;
  const fontFamily = theme.typography.fontFamily;

  const rooms = useMemo(() => (mapRooms ? getMinimapRooms(mapRooms) : []), [mapRooms]);
  const roomsByName = useMemo(() => new Map(rooms.map((room) => [room.name, room])), [rooms]);
  const current = roomsByName.get(currentRoom) ?? null;
  const followedRoom = current ?? rooms.find((room) => !room.isFiller) ?? rooms[0] ?? null;

  const panView = useCallback(
    (from, to) => {
      if (displayedRef.current === null) return;
      const displayedCenter = displayedRef.current.center;
      setView((prev) => {
        const center = prev.center ?? displayedCenter;
        return {
          ...prev,
          center: {
            x: center.x - (to.x - from.x) / (prev.zoom * zoomFactor),
            y: center.y - (to.y - from.y) / (prev.zoom * zoomFactor),
          },
        };
      });
    },
    [zoomFactor, setView],
  );
  // Zooms towards the given position, which can move at the same time (pinching). The small minimap stays centered on the
  // current room while the view follows it, and so does the full one while it's still moving there
  const zoomView = useCallback(
    (from, to, factor) => {
      if (displayedRef.current === null) return;
      const displayedCenter = displayedRef.current.center;
      const staysCentered = !isFull || movementRef.current !== null;
      setView((prev) => {
        const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev.zoom * factor));
        if (zoom === prev.zoom && from === to) return prev;
        if (prev.center === null && staysCentered) return { ...prev, zoom };
        const center = prev.center ?? displayedCenter;
        const oldScale = prev.zoom * zoomFactor;
        const newScale = zoom * zoomFactor;
        return {
          zoom,
          center: {
            x: center.x + (from.x - size.width / 2) / oldScale - (to.x - size.width / 2) / newScale,
            y: center.y + (from.y - size.height / 2) / oldScale - (to.y - size.height / 2) / newScale,
          },
        };
      });
    },
    [size, zoomFactor, isFull, setView],
  );

  useLayoutEffect(() => {
    const container = containerRef.current;
    const update = () => setSize({ width: container.clientWidth, height: container.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (size.width === 0 || size.height === 0) return;
    if (followedRoom === null) {
      canvasRef.current.getContext("2d").clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      displayedRef.current = null;
      movementRef.current = null;
      return;
    }
    const visited = visitedRooms.map((name) => roomsByName.get(name)).filter((room) => room !== undefined);
    const shownRooms = rooms.filter(
      (room) =>
        room === current || ((showFillerRooms || !room.isFiller) && !(antiSpoilerMode && room.isHidden)),
    );
    const content = {
      rooms: shownRooms,
      current,
      visited: visited.filter((room) => room === current || !(antiSpoilerMode && room.isHidden)),
      markedRooms: getMarkedRooms(shownRooms, markers),
      labelFont: { size: MARKER_LABEL_FONT_SIZES[isFull ? "full" : "small"], family: fontFamily },
      zoom: view.zoom * zoomFactor,
      showRoomColors,
      showPath,
      hasTiles: (room) => !(antiSpoilerMode && room.isHidden),
    };
    const draw = (center) => {
      displayedRef.current = { rooms, center, isFollowing: view.center === null };
      drawMinimap(canvasRef.current, size, { ...content, center });
    };

    const start = displayedRef.current?.rooms === rooms ? displayedRef.current.center : null;
    const target = view.center ?? getRoomCenter(followedRoom);
    const distance = start === null ? 0 : Math.hypot(target.x - start.x, target.y - start.y);
    if (view.center !== null || distance === 0 || prefersReducedMotion()) {
      movementRef.current = null;
      draw(target);
      return;
    }

    // An ongoing movement to the same room continues, e.g. when zooming
    const ongoing = movementRef.current;
    if (ongoing === null || ongoing.target.x !== target.x || ongoing.target.y !== target.y) {
      movementRef.current = {
        start,
        target,
        startTime: performance.now(),
        duration: getMoveDuration(distance),
        // Going back to the current room is a response to a click, so it starts at full speed
        ease: displayedRef.current.isFollowing ? easeInOut : easeOut,
      };
    }
    const movement = movementRef.current;
    let frame = null;
    const drawFrame = (time) => {
      const progress = Math.min(1, Math.max(0, (time - movement.startTime) / movement.duration));
      if (progress === 1) {
        movementRef.current = null;
        draw(target);
        return;
      }
      const eased = movement.ease(progress);
      draw({
        x: movement.start.x + (target.x - movement.start.x) * eased,
        y: movement.start.y + (target.y - movement.start.y) * eased,
      });
      frame = requestAnimationFrame(drawFrame);
    };
    drawFrame(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [
    rooms,
    roomsByName,
    current,
    followedRoom,
    visitedRooms,
    markers,
    view,
    zoomFactor,
    isFull,
    fontFamily,
    size,
    antiSpoilerMode,
    showFillerRooms,
    showRoomColors,
    showPath,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      if (followedRoom === null || e.deltaY === 0) return;
      const factor = e.deltaY > 0 ? 1 / ZOOM_SPEED : ZOOM_SPEED;
      const position = getPointerPosition(e, canvas);
      zoomView(position, position, factor);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [followedRoom, zoomView]);

  const onPointerDown = (e) => {
    if (followedRoom === null || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, getPointerPosition(e, e.currentTarget));
  };
  const onPointerMove = (e) => {
    const pointers = pointersRef.current;
    if (!pointers.has(e.pointerId)) return;
    const position = getPointerPosition(e, e.currentTarget);
    if (!isDraggingRef.current && pointers.size === 1) {
      const start = pointers.get(e.pointerId);
      if (Math.hypot(position.x - start.x, position.y - start.y) < DRAG_THRESHOLD) return;
    }
    isDraggingRef.current = true;
    const before = getGesture(pointers);
    pointers.set(e.pointerId, position);
    const after = getGesture(pointers);
    if (before.distance > 0 && after.distance > 0) {
      zoomView(before.center, after.center, after.distance / before.distance);
    } else {
      panView(before.center, after.center);
    }
  };
  const onPointerEnd = (e) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) isDraggingRef.current = false;
  };
  const toggleLabel = isFull ? t("close_full") : t("open_full");

  return (
    <Box
      ref={containerRef}
      sx={{
        position: "relative",
        height: "100%",
        minHeight,
        minWidth: 0,
        overflow: "hidden",
        background: theme.palette.stats.chartBackdrop,
        borderRadius: isFull ? 0 : 2,
        "& .minimap-toggle-full": { opacity: isFull ? 1 : 0, transition: "opacity 0.15s" },
        "&:hover .minimap-toggle-full, & .minimap-toggle-full:focus-visible": { opacity: 1 },
        "@media (hover: none)": { "& .minimap-toggle-full": { opacity: 1 } },
      }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={t("label")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={onToggleFull}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          cursor: "move",
          touchAction: "none",
        }}
      />
      {!mapRooms && (
        <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
          <LoadingSpinner />
        </Box>
      )}
      {view.center !== null && (
        <Tooltip title={t("recenter")} arrow placement="left">
          <CustomIconButton
            variant="contained"
            aria-label={t("recenter")}
            onClick={() => setView((prev) => ({ ...prev, center: null }))}
            sx={{ position: "absolute", top: 6, right: 6, p: 0.75 }}
          >
            <FontAwesomeIcon icon={faLocationCrosshairs} size="sm" />
          </CustomIconButton>
        </Tooltip>
      )}
      <Tooltip title={toggleLabel} arrow placement="left">
        <CustomIconButton
          className="minimap-toggle-full"
          variant="contained"
          aria-label={toggleLabel}
          onClick={onToggleFull}
          sx={{ position: "absolute", bottom: 6, right: 6, p: 0.75 }}
        >
          <FontAwesomeIcon icon={isFull ? faCompress : faExpand} size="sm" />
        </CustomIconButton>
      </Tooltip>
    </Box>
  );
}

//#region Utility Functions
// Converts the rooms to tile coordinates. The game drops the "lvl_" prefix that some map editors add to room names
function getMinimapRooms(mapRooms) {
  return mapRooms
    .filter((room) => room.width > 0 && room.height > 0)
    .map((room) => ({
      name: room.name.replace(/^lvl_/, ""),
      x: room.x / TILE_SIZE,
      y: room.y / TILE_SIZE,
      width: room.width / TILE_SIZE,
      height: room.height / TILE_SIZE,
      isFiller: room.is_filler,
      isHidden: room.is_hidden,
      color: ROOM_COLORS[room.color % ROOM_COLORS.length] ?? DEFAULT_ROOM_COLOR,
      solids: room.solids,
      textures: {},
    }));
}

function getMoveDuration(distance) {
  const doublings = Math.log2(1 + distance / MOVE_DISTANCE_UNIT);
  return Math.min(MOVE_MAX_DURATION, MOVE_BASE_DURATION + MOVE_DURATION_PER_DOUBLING * doublings);
}

function easeInOut(progress) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
}

function easeOut(progress) {
  return 1 - (1 - progress) ** 5;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getRoomCenter(room) {
  return { x: room.x + room.width / 2, y: room.y + room.height / 2 };
}

// Groups the markers by their room, since a room can have multiple ones
function getMarkedRooms(rooms, markers) {
  return rooms
    .map((room) => ({ room, markers: markers.filter((marker) => marker.room === room.name) }))
    .filter((markedRoom) => markedRoom.markers.length > 0);
}

function getPointerPosition(e, element) {
  const rect = element.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

// The center of all active pointers, and the distance between the first two (0 for a single pointer)
function getGesture(pointers) {
  const [a, b] = [...pointers.values()];
  if (b === undefined) return { center: a, distance: 0 };
  return {
    center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    distance: Math.hypot(a.x - b.x, a.y - b.y),
  };
}

function fadeColor(color, strength) {
  const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const target = parse(FADE_COLOR);
  const channels = parse(color).map((value, i) => Math.round(target[i] + (value - target[i]) * strength));
  return "rgb(" + channels.join(",") + ")";
}

// One pixel per tile
function createSolidsTexture(room, color) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(room.width);
  canvas.height = Math.ceil(room.height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  const rows = room.solids.split("\n").slice(0, canvas.height);
  rows.forEach((row, y) => {
    const columns = Math.min(row.length, canvas.width);
    for (let x = 0; x < columns; x++) {
      if (row[x] !== "0") ctx.fillRect(x, y, 1, 1);
    }
  });
  return canvas;
}

function createHalfSizeTexture(texture) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(texture.width / 2);
  canvas.height = Math.ceil(texture.height / 2);
  canvas.getContext("2d").drawImage(texture, 0, 0, texture.width / 2, texture.height / 2);
  return canvas;
}

// Each level has half the size of the previous one. Textures are created when they are first needed, and then kept
function getSolidsTexture(room, color, level) {
  const levels = (room.textures[color] ??= [createSolidsTexture(room, color)]);
  while (levels.length <= level) levels.push(createHalfSizeTexture(levels.at(-1)));
  return levels[level];
}

function drawMinimap(
  canvas,
  size,
  { rooms, current, visited, markedRooms, labelFont, center, zoom, showRoomColors, showPath, hasTiles },
) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(size.width * ratio);
  canvas.height = Math.round(size.height * ratio);
  const ctx = canvas.getContext("2d");
  const scale = zoom * ratio;
  const toCanvasX = (x) => Math.round((x - center.x) * scale + canvas.width / 2);
  const toCanvasY = (y) => Math.round((y - center.y) * scale + canvas.height / 2);

  const textureLevel = Math.max(0, Math.floor(Math.log2(1 / scale)));
  const textureScale = 1 / 2 ** textureLevel;
  ctx.imageSmoothingEnabled = scale < 1;

  const getRoomRect = (room) => {
    const left = toCanvasX(room.x);
    const top = toCanvasY(room.y);
    const gap = Math.round(ROOM_GAP * ratio);
    return {
      left,
      top,
      width: Math.max(gap, toCanvasX(room.x + room.width) - left - gap),
      height: Math.max(gap, toCanvasY(room.y + room.height) - top - gap),
    };
  };

  const visitedSet = new Set(visited);
  const drawRoom = (room, colors) => {
    const { left, top, width, height } = getRoomRect(room);
    if (left > canvas.width || top > canvas.height || left + width < 0 || top + height < 0) return;

    ctx.fillStyle = hasTiles(room) ? colors.background : colors.solids;
    ctx.fillRect(left, top, width, height);
    if (!hasTiles(room)) return;
    const texture = getSolidsTexture(room, colors.solids, textureLevel);
    const sourceWidth = room.width * textureScale;
    const sourceHeight = room.height * textureScale;
    ctx.drawImage(texture, 0, 0, sourceWidth, sourceHeight, left, top, width, height);
  };

  for (const room of rooms) {
    if (room === current) continue;
    const strengths = visitedSet.has(room) ? ROOM_COLOR_STRENGTHS.visited : ROOM_COLOR_STRENGTHS.untouched;
    const color = showRoomColors ? room.color : DEFAULT_ROOM_COLOR;
    drawRoom(room, {
      solids: fadeColor(color, strengths.solids),
      background: fadeColor(color, strengths.background),
    });
  }

  if (showPath && visited.length > 1) {
    ctx.strokeStyle = PATH_COLOR;
    ctx.lineWidth = PATH_WIDTH * ratio;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (const room of visited) {
      const roomCenter = getRoomCenter(room);
      ctx.lineTo(toCanvasX(roomCenter.x), toCanvasY(roomCenter.y));
    }
    ctx.stroke();
  }

  if (current !== null) {
    // Rooms can be red or pink themselves
    if (showRoomColors) {
      const border = Math.max(1, Math.round(ratio));
      const left = toCanvasX(current.x);
      const top = toCanvasY(current.y);
      ctx.fillStyle = CURRENT_ROOM_OUTLINE_COLOR;
      ctx.fillRect(
        left - border,
        top - border,
        toCanvasX(current.x + current.width) - left + border,
        toCanvasY(current.y + current.height) - top + border,
      );
    }
    drawRoom(current, CURRENT_ROOM_COLORS);
  }

  const markedRects = markedRooms.map(({ room, markers }) => {
    let rect = getRoomRect(room);
    const drawOutline = (width, color) => {
      const outer = growRect(rect, Math.max(1, Math.round(width * ratio)));
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.rect(outer.left, outer.top, outer.width, outer.height);
      ctx.rect(rect.left, rect.top, rect.width, rect.height);
      ctx.fill("evenodd");
      rect = outer;
    };
    if (room === current && showRoomColors) rect = growRect(rect, Math.max(1, Math.round(ratio)));
    for (const marker of markers) {
      drawOutline(MARKER_SEPARATOR_WIDTH, MARKER_SEPARATOR_COLOR);
      drawOutline(MARKER_WIDTH, marker.color);
    }
    drawOutline(MARKER_SEPARATOR_WIDTH, MARKER_SEPARATOR_COLOR);
    return rect;
  });

  ctx.font = "bold " + labelFont.size * ratio + "px " + labelFont.family;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3 * ratio;
  ctx.strokeStyle = MARKER_SEPARATOR_COLOR;
  // The direction of a label is chosen without rounding to pixels, so it doesn't change while the view is moving
  const getExactRoomRect = (room) => ({
    left: (room.x - center.x) * scale + canvas.width / 2,
    top: (room.y - center.y) * scale + canvas.height / 2,
    width: room.width * scale,
    height: room.height * scale,
  });
  const exactMarkedRects = markedRooms.map(({ room }, index) =>
    growRect(getExactRoomRect(room), (markedRects[index].width - getRoomRect(room).width) / 2),
  );
  const exactLabelRects = [];
  markedRooms.forEach(({ room, markers }, index) => {
    const parts = markers.flatMap((marker, i) => [
      ...(i > 0 ? [{ text: MARKER_LABEL_SEPARATOR, color: DEFAULT_ROOM_COLOR }] : []),
      { text: marker.label, color: marker.color },
    ]);
    const width = parts.reduce((sum, part) => sum + ctx.measureText(part.text).width, 0);
    const getPositions = (rect) =>
      getLabelPositions(rect, { width, height: labelFont.size * ratio }, MARKER_LABEL_GAP * ratio);
    const obstacles = [
      ...rooms.filter((other) => other !== room).map(getExactRoomRect),
      ...exactMarkedRects.filter((_, i) => i !== index),
      ...exactLabelRects,
    ];
    const exactPositions = getPositions(exactMarkedRects[index]);
    const direction = exactPositions.findIndex(
      (position) => !obstacles.some((obstacle) => doRectsOverlap(position, obstacle)),
    );
    if (direction === -1) return;

    exactLabelRects.push(exactPositions[direction]);
    const labelRect = getPositions(markedRects[index])[direction];
    const y = labelRect.top + labelRect.height / 2;
    for (const draw of ["strokeText", "fillText"]) {
      let x = labelRect.left;
      for (const part of parts) {
        ctx.fillStyle = part.color;
        ctx[draw](part.text, x, y);
        x += ctx.measureText(part.text).width;
      }
    }
  });
}

function growRect({ left, top, width, height }, amount) {
  return {
    left: left - amount,
    top: top - amount,
    width: width + 2 * amount,
    height: height + 2 * amount,
  };
}

function doRectsOverlap(a, b) {
  return (
    a.left < b.left + b.width &&
    b.left < a.left + a.width &&
    a.top < b.top + b.height &&
    b.top < a.top + a.height
  );
}

// Positions of a label next to a room, in the order they are preferred: above, below, left, right
function getLabelPositions(rect, { width, height }, gap) {
  const centeredLeft = rect.left + (rect.width - width) / 2;
  const centeredTop = rect.top + (rect.height - height) / 2;
  return [
    { left: centeredLeft, top: rect.top - gap - height, width, height },
    { left: centeredLeft, top: rect.top + rect.height + gap, width, height },
    { left: rect.left - gap - width, top: centeredTop, width, height },
    { left: rect.left + rect.width + gap, top: centeredTop, width, height },
  ];
}
//#endregion

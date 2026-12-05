export type DroneCommandType =
  | 'arm'
  | 'disarm'
  | 'takeoff'
  | 'hover'
  | 'move'
  | 'vertical'
  | 'rotate'
  | 'goto'
  | 'circle'
  | 'gimbal'
  | 'speed'
  | 'scan'
  | 'rth'
  | 'land'
  | 'log';

export interface CompiledDroneStep {
  index: number;
  line: number;
  type: DroneCommandType;
  commandText: string;
  label: string;
  durationSec: number;
  startSec: number;
  endSec: number;
  fromX: number;
  fromY: number;
  fromZ: number;
  fromYaw: number;
  fromGimbalDeg: number;
  toX: number;
  toY: number;
  toZ: number;
  toYaw: number;
  toGimbalDeg: number;
  speedMs: number;
  distanceM: number;
  orbitCenter?: { x: number; z: number; radius: number; startAngle: number; sweepRad: number };
  scanLabel?: string;
  logMessage?: string;
}

export interface CompileError {
  line: number;
  message: string;
  hint?: string;
}

export interface ScanEventRecord {
  x: number;
  y: number;
  z: number;
  label: string;
  atSec: number;
  gimbalDeg: number;
}

export interface CompiledDroneProgram {
  ok: boolean;
  errors: CompileError[];
  steps: CompiledDroneStep[];
  plannedPath: [number, number, number][];
  variablesSnapshot: Record<string, number>;
  totalDurationSec: number;
  maxAltitudeM: number;
  totalDistanceM: number;
  estimatedEnergyMah: number;
  defaultSpeedMs: number;
  scanEvents: ScanEventRecord[];
  endedLanded: boolean;
  armed: boolean;
  finalDisarmed: boolean;
}

export interface CodeChallengeCheck {
  passed: boolean;
  items: { label: string; ok: boolean }[];
}

export interface DroneCodeChallenge {
  id: string;
  title: string;
  difficulty: 'Ýeňil' | 'Orta' | 'Çylşyrymly';
  category: string;
  estimatedSec: number;
  description: string;
  engineeringFocus: string;
  goalSummary: string;
  targetPoint?: { x: number; y: number; z: number; label: string };
  starterCode: string;
  solutionCode: string;
  check: (prog: CompiledDroneProgram) => CodeChallengeCheck;
}

export interface SampledCodeFlightFrame {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  headingDeg: number;
  groundSpeedMs: number;
  verticalSpeedMs: number;
  gimbalPitchDeg: number;
  throttle: number;
  battery: number;
  voltageV: number;
  currentA: number;
  rotorPhase: number;
  activeLine: number | null;
  activeStepIndex: number | null;
  activeLabel: string;
  scanActive: boolean;
  scanLabel: string | null;
  completed: boolean;
  trail: [number, number, number][];
  completedScans: ScanEventRecord[];
  logs: { atSec: number; line: number; level: 'INFO' | 'SCAN' | 'NAV' | 'WARN'; text: string }[];
}

interface ParsedCall {
  line: number;
  fn: string;
  rawText: string;
  args: (number | string)[];
}

const MATH_CONSTS: Record<string, number> = {
  pi: Math.PI,
  PI: Math.PI,
  tau: Math.PI * 2,
};

const MATH_FUNCS: Record<string, (...args: number[]) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
};

function evalMathExpr(raw: string, vars: Record<string, number>): number | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  // Replace identifiers cleanly while preserving math functions and constants
  const replaced = cleaned.replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (ident) => {
    if (Object.prototype.hasOwnProperty.call(vars, ident)) {
      return String(vars[ident]);
    }
    if (Object.prototype.hasOwnProperty.call(MATH_CONSTS, ident)) {
      return String(MATH_CONSTS[ident]);
    }
    if (Object.prototype.hasOwnProperty.call(MATH_FUNCS, ident)) {
      return `Math.${ident}`;
    }
    return 'NaN';
  });

  // Strict allow-list: digits, arithmetic ops, %, commas (for min/max/pow), parens, whitespace, and Math.fn calls
  const strippedMath = replaced.replace(/Math\.(sin|cos|tan|sqrt|abs|round|floor|ceil|min|max|pow)/g, '');
  if (!/^[0-9+\-*/%().,\s]+$/.test(strippedMath)) return null;

  try {
    const fn = new Function(`"use strict"; return (${replaced});`);
    const result = fn();
    return typeof result === 'number' && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function evalCondition(raw: string, vars: Record<string, number>): boolean | null {
  const ops = ['<=', '>=', '==', '!=', '<', '>'] as const;
  for (const op of ops) {
    const idx = raw.indexOf(op);
    if (idx !== -1) {
      const lhs = evalMathExpr(raw.slice(0, idx), vars);
      const rhs = evalMathExpr(raw.slice(idx + op.length), vars);
      if (lhs === null || rhs === null) return null;
      if (op === '<=') return lhs <= rhs;
      if (op === '>=') return lhs >= rhs;
      if (op === '==') return Math.abs(lhs - rhs) < 1e-6;
      if (op === '!=') return Math.abs(lhs - rhs) >= 1e-6;
      if (op === '<') return lhs < rhs;
      if (op === '>') return lhs > rhs;
    }
  }
  const single = evalMathExpr(raw, vars);
  return single === null ? null : single !== 0;
}

function splitArgs(argStr: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuote: '"' | "'" | null = null;
  let parenDepth = 0;
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (inQuote) {
      cur += ch;
      if (ch === inQuote) inQuote = null;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
      cur += ch;
    } else if (ch === '(') {
      parenDepth++;
      cur += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      cur += ch;
    } else if (ch === ',' && parenDepth === 0) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) result.push(cur.trim());
  return result;
}

function parseArgValue(raw: string, vars: Record<string, number>): number | string | null {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return evalMathExpr(trimmed, vars);
}

interface SourceLine {
  lineNo: number;
  indent: number;
  text: string;
}

function stripComments(line: string): string {
  let inQuote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuote) {
      if (ch === inQuote) inQuote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === '#') {
      return line.slice(0, i);
    } else if (ch === '/' && line[i + 1] === '/') {
      return line.slice(0, i);
    }
  }
  return line;
}

function gatherIndentedBody(lines: SourceLine[], headerIdx: number): { body: SourceLine[]; nextIdx: number } {
  const headerIndent = lines[headerIdx].indent;
  const body: SourceLine[] = [];
  let j = headerIdx + 1;
  while (j < lines.length && lines[j].indent > headerIndent) {
    body.push(lines[j]);
    j++;
  }
  return { body, nextIdx: j };
}

function executeBlock(
  lines: SourceLine[],
  vars: Record<string, number>,
  calls: ParsedCall[],
  errors: CompileError[],
  depth = 0
): void {
  if (depth > 8) {
    errors.push({
      line: lines[0]?.lineNo ?? 1,
      message: 'Aýlaw çuňlugy aşa köp (maksimum 8 gatlak).',
      hint: 'Içki for ýa-da if bloklarynyň sanyny azaldyň.',
    });
    return;
  }

  let i = 0;
  while (i < lines.length) {
    const cur = lines[i];
    const stmt = cur.text.trim();
    if (!stmt) {
      i++;
      continue;
    }

    // `for var in range(a[, b[, step]]):`
    const forMatch = stmt.match(/^for\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+in\s+range\((.+)\)\s*:$/);
    if (forMatch) {
      const loopVar = forMatch[1];
      const rangeArgsRaw = splitArgs(forMatch[2]);
      if (rangeArgsRaw.length < 1 || rangeArgsRaw.length > 3) {
        errors.push({
          line: cur.lineNo,
          message: `range() 1–3 argument kabul edýär (mysal: range(4) ýa-da range(0, 12, 3)).`,
        });
        return;
      }

      const rangeNums = rangeArgsRaw.map((a) => evalMathExpr(a, vars));
      if (rangeNums.some((n) => n === null)) {
        errors.push({
          line: cur.lineNo,
          message: `range(${forMatch[2]}) içinde nädogry san aňlatmasy bar.`,
        });
        return;
      }

      const start = rangeNums.length === 1 ? 0 : Math.trunc(rangeNums[0]!);
      const stop = rangeNums.length === 1 ? Math.trunc(rangeNums[0]!) : Math.trunc(rangeNums[1]!);
      const step = rangeNums.length === 3 ? Math.trunc(rangeNums[2]!) : 1;

      if (step === 0) {
        errors.push({
          line: cur.lineNo,
          message: 'range() ädim bahasy (step) 0 bolup bilmez.',
        });
        return;
      }

      const { body, nextIdx } = gatherIndentedBody(lines, i);
      if (body.length === 0) {
        errors.push({
          line: cur.lineNo,
          message: '"for" aýlawynyň içinde azyndan bir oturyp ýazylan buýruk bolmaly.',
          hint: 'Aşakdaky setiri 2 boşluk öňe süýşürip ýazyň.',
        });
        return;
      }

      const prevHas = Object.prototype.hasOwnProperty.call(vars, loopVar);
      const prevVal = vars[loopVar];
      let iterCount = 0;
      for (let k = start; step > 0 ? k < stop : k > stop; k += step) {
        iterCount++;
        if (iterCount > 40) {
          errors.push({
            line: cur.lineNo,
            message: 'Aýlaw gaýtalanmasy 40 çäginden geçdi.',
          });
          return;
        }
        vars[loopVar] = k;
        executeBlock(body, vars, calls, errors, depth + 1);
        if (calls.length > 220) {
          errors.push({
            line: cur.lineNo,
            message: 'Buýruk sany 220 çäginden geçdi (çäksiz aýlawy barlaň).',
          });
          return;
        }
      }
      if (prevHas) vars[loopVar] = prevVal;
      else delete vars[loopVar];

      i = nextIdx;
      continue;
    }

    // `if cond:` with optional `else:`
    const ifMatch = stmt.match(/^if\s+(.+)\s*:$/);
    if (ifMatch) {
      const condResult = evalCondition(ifMatch[1], vars);
      if (condResult === null) {
        errors.push({
          line: cur.lineNo,
          message: `if şertinde nädogry deňeşdirme: "${ifMatch[1]}".`,
          hint: 'Mysal: if k % 2 == 0: ýa-da if alt < 10:',
        });
        return;
      }
      const { body: ifBody, nextIdx } = gatherIndentedBody(lines, i);
      if (ifBody.length === 0) {
        errors.push({
          line: cur.lineNo,
          message: '"if" şertiniň içinde azyndan bir oturyp ýazylan buýruk bolmaly.',
        });
        return;
      }

      let afterIdx = nextIdx;
      let elseBody: SourceLine[] = [];
      if (
        nextIdx < lines.length &&
        lines[nextIdx].indent === cur.indent &&
        /^else\s*:$/.test(lines[nextIdx].text.trim())
      ) {
        const gatheredElse = gatherIndentedBody(lines, nextIdx);
        elseBody = gatheredElse.body;
        afterIdx = gatheredElse.nextIdx;
      }

      if (condResult) {
        executeBlock(ifBody, vars, calls, errors, depth + 1);
      } else if (elseBody.length > 0) {
        executeBlock(elseBody, vars, calls, errors, depth + 1);
      }
      i = afterIdx;
      continue;
    }

    // Variable assignment `x = expr`
    const assignMatch = stmt.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
    if (assignMatch && !/^[a-zA-Z_][a-zA-Z0-9_]*\s*=/.test(assignMatch[2])) {
      // Allow expressions containing math functions like `dx = cos(0) * 10`
      const val = evalMathExpr(assignMatch[2], vars);
      if (val === null) {
        errors.push({
          line: cur.lineNo,
          message: `"${assignMatch[1]}" üýtgeýjisine nädogry san aňlatmasy berildi: "${assignMatch[2]}".`,
          hint: 'San, arifmetika (+ - * /) ýa-da sin/cos/sqrt ýaly funksiýalary ulanyň.',
        });
      } else {
        vars[assignMatch[1]] = val;
      }
      i++;
      continue;
    }

    // Function call `fn(a, b)` or `drone.fn(a, b)`
    const callMatch = stmt.replace(/;$/, '').match(/^(?:drone\.)?([a-zA-Z_][a-zA-Z0-9_]*)\((.*)\)$/);
    if (!callMatch) {
      errors.push({
        line: cur.lineNo,
        message: `Düşünilmeli däl setir: "${stmt}".`,
        hint: 'Mysal: takeoff(5), forward(10), circle(8, 360) ýa-da alt = 8.',
      });
      i++;
      continue;
    }

    const fnName = callMatch[1].toLowerCase();
    const rawArgs = splitArgs(callMatch[2]);
    const parsedArgs: (number | string)[] = [];
    let argErr = false;
    for (const rawArg of rawArgs) {
      const v = parseArgValue(rawArg, vars);
      if (v === null) {
        errors.push({
          line: cur.lineNo,
          message: `"${fnName}" buýrugynda nädogry argument: "${rawArg}".`,
          hint: 'Setir tekstini "" içine alyň ýa-da dogry san/üýtgeýji ýazyň.',
        });
        argErr = true;
        break;
      }
      parsedArgs.push(v);
    }

    if (!argErr) {
      calls.push({ line: cur.lineNo, fn: fnName, rawText: stmt, args: parsedArgs });
    }
    i++;
  }
}

export function compileDroneProgram(source: string): CompiledDroneProgram {
  const rawLines = source.split(/\r?\n/);
  const cleanedLines: SourceLine[] = [];

  for (let idx = 0; idx < rawLines.length; idx++) {
    const noComment = stripComments(rawLines[idx]);
    if (!noComment.trim()) continue;
    const indentMatch = noComment.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1].replace(/\t/g, '  ').length : 0;
    cleanedLines.push({
      lineNo: idx + 1,
      indent,
      text: noComment,
    });
  }

  const errors: CompileError[] = [];
  const calls: ParsedCall[] = [];
  const vars: Record<string, number> = {};

  executeBlock(cleanedLines, vars, calls, errors);

  if (calls.length === 0 && errors.length === 0) {
    errors.push({
      line: 1,
      message: 'Kod boş. Başlamak üçin arm() we takeoff(5) ýaly buýruklary ýazyň.',
      hint: 'Çepdäki "Çalt Buýruk" düwmelerinden birini basyp başlap bilersiňiz.',
    });
  }

  const steps: CompiledDroneStep[] = [];
  const scanEvents: ScanEventRecord[] = [];
  const plannedPath: [number, number, number][] = [[0, 0.42, 0]];

  let x = 0;
  let y = 0.42;
  let z = 0;
  let yaw = 0; // radians, 0 faces -Z (North)
  let gimbalDeg = -25;
  let defaultSpeed = 4.5;
  let t = 0;
  let armed = false;
  let finalDisarmed = false;
  let landed = true;
  let maxAltitudeM = 0;
  let totalDistanceM = 0;

  const numArg = (arg: number | string | undefined, fallback: number): number =>
    typeof arg === 'number' && Number.isFinite(arg) ? arg : fallback;

  for (const call of calls) {
    const { fn, args, line, rawText } = call;

    if (fn === 'arm') {
      armed = true;
      finalDisarmed = false;
      steps.push({
        index: steps.length,
        line,
        type: 'arm',
        commandText: rawText,
        label: 'Motorlar taýýarlandy (ARM)',
        durationSec: 0.7,
        startSec: t,
        endSec: t + 0.7,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: 0,
        distanceM: 0,
      });
      t += 0.7;
      continue;
    }

    if (fn === 'disarm') {
      if (!landed) {
        errors.push({
          line,
          message: 'Howada motorlary öçürmek (disarm) howply! Ilki land() bilen gonuň.',
          hint: 'disarm() buýrugyndan öň land() ýazyň.',
        });
        break;
      }
      finalDisarmed = true;
      steps.push({
        index: steps.length,
        line,
        type: 'disarm',
        commandText: rawText,
        label: 'Motorlar öçürildi (DISARM)',
        durationSec: 0.5,
        startSec: t,
        endSec: t + 0.5,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: 0,
        distanceM: 0,
      });
      t += 0.5;
      continue;
    }

    if (fn === 'log' || fn === 'mav_status') {
      const msg =
        fn === 'mav_status'
          ? `MAVLink Status · X:${x.toFixed(1)} Alt:${Math.max(0, y - 0.42).toFixed(1)}m Z:${z.toFixed(1)} · Skan:${scanEvents.length}`
          : String(args[0] ?? 'Telemetriýa belligi');
      steps.push({
        index: steps.length,
        line,
        type: 'log',
        commandText: rawText,
        label: `Log: ${msg}`,
        durationSec: 0.25,
        startSec: t,
        endSec: t + 0.25,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: 0,
        distanceM: 0,
        logMessage: msg,
      });
      t += 0.25;
      continue;
    }

    if (fn === 'set_speed') {
      const nextSpd = Math.min(15, Math.max(1.5, numArg(args[0], 5)));
      defaultSpeed = nextSpd;
      steps.push({
        index: steps.length,
        line,
        type: 'speed',
        commandText: rawText,
        label: `Kruiz tizligi: ${nextSpd.toFixed(1)} m/s`,
        durationSec: 0.2,
        startSec: t,
        endSec: t + 0.2,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: nextSpd,
        distanceM: 0,
        logMessage: `Kruiz tizligi ${nextSpd.toFixed(1)} m/s edilip sazlandy`,
      });
      t += 0.2;
      continue;
    }

    if (fn === 'set_gimbal') {
      const nextPitch = Math.min(20, Math.max(-90, numArg(args[0], -45)));
      steps.push({
        index: steps.length,
        line,
        type: 'gimbal',
        commandText: rawText,
        label: `Gimbal burçy: ${nextPitch.toFixed(0)}°`,
        durationSec: 0.4,
        startSec: t,
        endSec: t + 0.4,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: nextPitch,
        speedMs: 0,
        distanceM: 0,
        logMessage: `Kamera gimbali ${nextPitch.toFixed(0)}° burça öwrüldi`,
      });
      gimbalDeg = nextPitch;
      t += 0.4;
      continue;
    }

    if (!armed && fn !== 'takeoff') {
      errors.push({
        line,
        message: `Ilki bilen arm() buýrugyny çagyrmaly (${fn} üçin motorlar işledilmedik).`,
        hint: 'Koduň başyna arm() setirini goşuň.',
      });
      break;
    }

    if (fn === 'takeoff') {
      if (!armed) armed = true;
      finalDisarmed = false;
      const alt = Math.min(35, Math.max(1, numArg(args[0], 5)));
      const targetY = 0.42 + alt;
      const dist = Math.abs(targetY - y);
      const dur = Math.max(1.2, dist / 3.2);
      steps.push({
        index: steps.length,
        line,
        type: 'takeoff',
        commandText: rawText,
        label: `${alt.toFixed(1)} m belentlige galmak`,
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: targetY,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: Number((dist / dur).toFixed(2)),
        distanceM: Number(dist.toFixed(2)),
      });
      y = targetY;
      landed = false;
      maxAltitudeM = Math.max(maxAltitudeM, alt);
      totalDistanceM += dist;
      plannedPath.push([x, y, z]);
      t += dur;
      continue;
    }

    if (fn === 'ascend' || fn === 'descend') {
      if (landed) {
        errors.push({
          line,
          message: `Uçmazdan öň takeoff(belentlik) ýazyň ("${fn}" howada işleýär).`,
        });
        break;
      }
      const delta = Math.min(25, Math.max(0.5, numArg(args[0], 2)));
      const speed = Math.min(8, Math.max(1, numArg(args[1], 2.5)));
      const targetY = fn === 'ascend' ? Math.min(35.42, y + delta) : Math.max(1.42, y - delta);
      const dist = Math.abs(targetY - y);
      const dur = Math.max(0.6, dist / speed);
      steps.push({
        index: steps.length,
        line,
        type: 'vertical',
        commandText: rawText,
        label: fn === 'ascend' ? `Ýokary +${delta.toFixed(1)} m` : `Aşak -${delta.toFixed(1)} m`,
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: targetY,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: Number((dist / dur).toFixed(2)),
        distanceM: Number(dist.toFixed(2)),
      });
      y = targetY;
      maxAltitudeM = Math.max(maxAltitudeM, y - 0.42);
      totalDistanceM += dist;
      plannedPath.push([x, y, z]);
      t += dur;
      continue;
    }

    if (fn === 'hover' || fn === 'wait' || fn === 'sleep') {
      const sec = Math.min(10, Math.max(0.4, numArg(args[0], 1.5)));
      steps.push({
        index: steps.length,
        line,
        type: 'hover',
        commandText: rawText,
        label: `${sec.toFixed(1)} sek asuda durmak`,
        durationSec: sec,
        startSec: t,
        endSec: t + sec,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: 0,
        distanceM: 0,
      });
      t += sec;
      continue;
    }

    if (fn === 'forward' || fn === 'backward' || fn === 'left' || fn === 'right') {
      if (landed) {
        errors.push({
          line,
          message: `Uçmazdan öň takeoff(belentlik) ýazyň ("${fn}" howada işleýär).`,
          hint: 'Hereket buýruklaryndan öň takeoff(5) goýuň.',
        });
        break;
      }
      const dist = Math.min(55, Math.max(0.5, numArg(args[0], 5)));
      const speed = Math.min(15, Math.max(1.5, numArg(args[1], defaultSpeed)));
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      let dx = 0;
      let dz = 0;
      if (fn === 'forward') {
        dx = -sinY * dist;
        dz = -cosY * dist;
      } else if (fn === 'backward') {
        dx = sinY * dist;
        dz = cosY * dist;
      } else if (fn === 'right') {
        dx = cosY * dist;
        dz = -sinY * dist;
      } else {
        dx = -cosY * dist;
        dz = sinY * dist;
      }

      const toX = Number((x + dx).toFixed(2));
      const toZ = Number((z + dz).toFixed(2));
      const dur = Math.max(0.65, dist / speed);
      const labelMap: Record<string, string> = {
        forward: `Öňe ${dist.toFixed(1)} m`,
        backward: `Yza ${dist.toFixed(1)} m`,
        left: `Çepe ${dist.toFixed(1)} m`,
        right: `Saga ${dist.toFixed(1)} m`,
      };
      steps.push({
        index: steps.length,
        line,
        type: 'move',
        commandText: rawText,
        label: labelMap[fn],
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX,
        toY: y,
        toZ,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: Number(speed.toFixed(2)),
        distanceM: Number(dist.toFixed(2)),
      });
      x = toX;
      z = toZ;
      totalDistanceM += dist;
      plannedPath.push([x, y, z]);
      t += dur;
      continue;
    }

    if (fn === 'rotate' || fn === 'yaw' || fn === 'turn') {
      const deg = Math.min(360, Math.max(-360, numArg(args[0], 90)));
      const rad = (deg * Math.PI) / 180;
      const toYaw = yaw - rad;
      const dur = Math.max(0.45, Math.abs(deg) / 95);
      steps.push({
        index: steps.length,
        line,
        type: 'rotate',
        commandText: rawText,
        label: `${deg > 0 ? '+' : ''}${deg.toFixed(0)}° öwrülmek`,
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw,
        toGimbalDeg: gimbalDeg,
        speedMs: 0,
        distanceM: 0,
      });
      yaw = toYaw;
      t += dur;
      continue;
    }

    if (fn === 'circle') {
      if (landed) {
        errors.push({
          line,
          message: 'circle(radius) ulanmazdan öň takeoff(belentlik) bilen galyň.',
        });
        break;
      }
      const radius = Math.min(25, Math.max(2, numArg(args[0], 6)));
      const arcDeg = Math.min(360, Math.max(-360, numArg(args[1], 360)));
      const speed = Math.min(12, Math.max(2, numArg(args[2], defaultSpeed)));
      const sweepRad = (arcDeg * Math.PI) / 180;
      const arcLen = Math.abs(sweepRad) * radius;
      const dur = Math.max(1.2, arcLen / speed);

      // Center sits to the right or ahead-center; placing orbit center `radius` units ahead (-sinYaw, -cosYaw)
      const fwdX = -Math.sin(yaw);
      const fwdZ = -Math.cos(yaw);
      const cx = x + fwdX * radius;
      const cz = z + fwdZ * radius;
      const startAngle = Math.atan2(z - cz, x - cx);
      const endAngle = startAngle + sweepRad;
      const endX = Number((cx + Math.cos(endAngle) * radius).toFixed(2));
      const endZ = Number((cz + Math.sin(endAngle) * radius).toFixed(2));
      const endYaw = yaw - sweepRad;

      steps.push({
        index: steps.length,
        line,
        type: 'circle',
        commandText: rawText,
        label: `Orbital aýlaw R=${radius}m (${arcDeg}°)` ,
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: endX,
        toY: y,
        toZ: endZ,
        toYaw: endYaw,
        toGimbalDeg: gimbalDeg,
        speedMs: Number(speed.toFixed(2)),
        distanceM: Number(arcLen.toFixed(2)),
        orbitCenter: { x: cx, z: cz, radius, startAngle, sweepRad },
      });

      const subSegs = Math.max(8, Math.ceil(Math.abs(arcDeg) / 20));
      for (let s = 1; s <= subSegs; s++) {
        const a = startAngle + (sweepRad * s) / subSegs;
        plannedPath.push([
          Number((cx + Math.cos(a) * radius).toFixed(2)),
          y,
          Number((cz + Math.sin(a) * radius).toFixed(2)),
        ]);
      }

      x = endX;
      z = endZ;
      yaw = endYaw;
      totalDistanceM += arcLen;
      t += dur;
      continue;
    }

    if (fn === 'goto') {
      if (landed) {
        errors.push({
          line,
          message: 'goto(x, alt, z) ulanmazdan öň takeoff(belentlik) bilen galyň.',
        });
        break;
      }
      const gx = Math.min(45, Math.max(-45, numArg(args[0], 0)));
      const gy = Math.min(35, Math.max(1, numArg(args[1], 5))) + 0.42;
      const gz = Math.min(45, Math.max(-45, numArg(args[2], 0)));
      const speed = Math.min(15, Math.max(2, numArg(args[3], defaultSpeed)));
      const dist = Math.hypot(gx - x, gy - y, gz - z);
      const dur = Math.max(0.75, dist / speed);
      const targetYaw =
        Math.hypot(gx - x, gz - z) > 0.2 ? Math.atan2(-(gx - x), -(gz - z)) : yaw;

      steps.push({
        index: steps.length,
        line,
        type: 'goto',
        commandText: rawText,
        label: `Nokada uç (${gx.toFixed(1)}, ${(gy - 0.42).toFixed(1)}, ${gz.toFixed(1)})`,
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: gx,
        toY: gy,
        toZ: gz,
        toYaw: targetYaw,
        toGimbalDeg: gimbalDeg,
        speedMs: Number((dist / dur).toFixed(2)),
        distanceM: Number(dist.toFixed(2)),
      });
      x = gx;
      y = gy;
      z = gz;
      yaw = targetYaw;
      maxAltitudeM = Math.max(maxAltitudeM, y - 0.42);
      totalDistanceM += dist;
      plannedPath.push([x, y, z]);
      t += dur;
      continue;
    }

    if (fn === 'scan') {
      if (landed) {
        errors.push({
          line,
          message: 'Sensor skanirlemesi üçin dron howada bolmaly.',
        });
        break;
      }
      const label = String(args[0] ?? 'Obýekt');
      const dur = 1.4;
      steps.push({
        index: steps.length,
        line,
        type: 'scan',
        commandText: rawText,
        label: `LiDAR/Kamera Skan: ${label}`,
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: y,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: 0,
        distanceM: 0,
        scanLabel: label,
      });
      scanEvents.push({ x, y, z, label, atSec: t + dur * 0.5, gimbalDeg });
      t += dur;
      continue;
    }

    if (fn === 'rth') {
      const dist = Math.hypot(-x, -z);
      const dur = Math.max(0.9, dist / Math.max(5.5, defaultSpeed));
      const cruiseY = Math.max(y, 5.42);
      const homeYaw = dist > 0.2 ? Math.atan2(x, z) : yaw;
      steps.push({
        index: steps.length,
        line,
        type: 'rth',
        commandText: rawText,
        label: 'Başlangyç nokada gaýtmak (RTH)',
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: 0,
        toY: cruiseY,
        toZ: 0,
        toYaw: homeYaw,
        toGimbalDeg: gimbalDeg,
        speedMs: Number((dist / dur).toFixed(2)),
        distanceM: Number(dist.toFixed(2)),
      });
      x = 0;
      y = cruiseY;
      z = 0;
      yaw = homeYaw;
      totalDistanceM += dist;
      plannedPath.push([x, y, z]);
      t += dur;
      continue;
    }

    if (fn === 'land') {
      const dist = Math.max(0, y - 0.42);
      const dur = Math.max(1.0, dist / 2.6);
      steps.push({
        index: steps.length,
        line,
        type: 'land',
        commandText: rawText,
        label: 'Ýumşak gonuş (LAND)',
        durationSec: dur,
        startSec: t,
        endSec: t + dur,
        fromX: x,
        fromY: y,
        fromZ: z,
        fromYaw: yaw,
        fromGimbalDeg: gimbalDeg,
        toX: x,
        toY: 0.42,
        toZ: z,
        toYaw: yaw,
        toGimbalDeg: gimbalDeg,
        speedMs: Number((dist / dur).toFixed(2)),
        distanceM: Number(dist.toFixed(2)),
      });
      y = 0.42;
      landed = true;
      totalDistanceM += dist;
      plannedPath.push([x, y, z]);
      t += dur;
      continue;
    }

    errors.push({
      line,
      message: `Näbelli funksiýa "${fn}()".`,
      hint: 'Goldanylýanlar: arm, takeoff, hover, forward, backward, left, right, ascend, descend, rotate, goto, circle, set_speed, set_gimbal, scan, rth, land, disarm, log, mav_status.',
    });
  }

  // Approximate 6S LiPo consumption (~18A hover + extra per meter)
  const estimatedEnergyMah = Number(((t * 5.1) + totalDistanceM * 1.4).toFixed(0));

  return {
    ok: errors.length === 0 && steps.length > 0,
    errors,
    steps,
    plannedPath,
    variablesSnapshot: vars,
    totalDurationSec: Number(t.toFixed(2)),
    maxAltitudeM: Number(maxAltitudeM.toFixed(2)),
    totalDistanceM: Number(totalDistanceM.toFixed(2)),
    estimatedEnergyMah,
    defaultSpeedMs: defaultSpeed,
    scanEvents,
    endedLanded: landed,
    armed,
    finalDisarmed,
  };
}

function positionAtStepProgress(step: CompiledDroneStep, u: number): { x: number; y: number; z: number; yaw: number } {
  if (step.type === 'circle' && step.orbitCenter) {
    const { x: cx, z: cz, radius, startAngle, sweepRad } = step.orbitCenter;
    const angle = startAngle + sweepRad * u;
    return {
      x: cx + Math.cos(angle) * radius,
      y: step.fromY + (step.toY - step.fromY) * u,
      z: cz + Math.sin(angle) * radius,
      yaw: step.fromYaw + (step.toYaw - step.fromYaw) * u,
    };
  }
  return {
    x: step.fromX + (step.toX - step.fromX) * u,
    y: step.fromY + (step.toY - step.fromY) * u,
    z: step.fromZ + (step.toZ - step.fromZ) * u,
    yaw: step.fromYaw + (step.toYaw - step.fromYaw) * u,
  };
}

export function sampleCodeFlightState(
  program: CompiledDroneProgram,
  elapsedSec: number
): SampledCodeFlightFrame {
  if (!program.ok || program.steps.length === 0) {
    return {
      x: 0,
      y: 0.42,
      z: 0,
      yaw: 0,
      pitch: 0,
      roll: 0,
      headingDeg: 0,
      groundSpeedMs: 0,
      verticalSpeedMs: 0,
      gimbalPitchDeg: -25,
      throttle: 0,
      battery: 100,
      voltageV: 25.2,
      currentA: 0.4,
      rotorPhase: 0,
      activeLine: null,
      activeStepIndex: null,
      activeLabel: 'Kod taýýar däl',
      scanActive: false,
      scanLabel: null,
      completed: false,
      trail: [[0, 0.42, 0]],
      completedScans: [],
      logs: [],
    };
  }

  const clamped = Math.max(0, Math.min(elapsedSec, program.totalDurationSec));
  const completed = elapsedSec >= program.totalDurationSec;

  const trail: [number, number, number][] = [[0, 0.42, 0]];
  const logs: SampledCodeFlightFrame['logs'] = [];
  const completedScans: ScanEventRecord[] = [];

  let activeStep = program.steps[program.steps.length - 1];
  for (const step of program.steps) {
    if (step.endSec <= clamped) {
      if (step.type === 'circle' && step.orbitCenter) {
        for (let s = 1; s <= 12; s++) {
          const pos = positionAtStepProgress(step, s / 12);
          trail.push([pos.x, pos.y, pos.z]);
        }
      } else {
        trail.push([step.toX, step.toY, step.toZ]);
      }

      if (step.type === 'arm') {
        logs.push({ atSec: step.endSec, line: step.line, level: 'INFO', text: 'ESC & FC: Motorlar ARM edildi' });
      } else if (step.type === 'disarm') {
        logs.push({ atSec: step.endSec, line: step.line, level: 'INFO', text: 'Motorlar howpsuz DISARM edildi' });
      } else if (step.logMessage) {
        logs.push({ atSec: step.endSec, line: step.line, level: 'INFO', text: step.logMessage });
      }
      if (step.scanLabel) {
        completedScans.push({
          x: step.toX,
          y: step.toY,
          z: step.toZ,
          label: step.scanLabel,
          atSec: step.endSec,
          gimbalDeg: step.toGimbalDeg,
        });
        logs.push({
          atSec: step.endSec,
          line: step.line,
          level: 'SCAN',
          text: `LiDAR/Kamera Skan: "${step.scanLabel}" @ (${step.toX.toFixed(1)}, ${(step.toY - 0.42).toFixed(1)}m, ${step.toZ.toFixed(1)})`,
        });
      }
    } else if (clamped >= step.startSec && clamped <= step.endSec) {
      activeStep = step;
      break;
    }
  }

  const span = Math.max(0.001, activeStep.endSec - activeStep.startSec);
  const rawU = Math.max(0, Math.min(1, (clamped - activeStep.startSec) / span));
  const u =
    activeStep.type === 'circle'
      ? rawU
      : rawU < 0.5
      ? 4 * rawU * rawU * rawU
      : 1 - Math.pow(-2 * rawU + 2, 3) / 2;

  const pos = positionAtStepProgress(activeStep, u);
  const x = pos.x;
  const y = pos.y;
  const z = pos.z;
  const yaw = pos.yaw;
  const gimbalPitchDeg =
    activeStep.fromGimbalDeg + (activeStep.toGimbalDeg - activeStep.fromGimbalDeg) * u;

  if (activeStep.type === 'circle' && rawU > 0) {
    const partialSegs = Math.max(1, Math.floor(rawU * 12));
    for (let s = 1; s <= partialSegs; s++) {
      const p2 = positionAtStepProgress(activeStep, (rawU * s) / partialSegs);
      trail.push([p2.x, p2.y, p2.z]);
    }
  } else if (trail.length > 0) {
    const last = trail[trail.length - 1];
    if (Math.hypot(last[0] - x, last[1] - y, last[2] - z) > 0.05) {
      trail.push([x, y, z]);
    }
  }

  const movingHoriz =
    (activeStep.type === 'move' ||
      activeStep.type === 'goto' ||
      activeStep.type === 'rth' ||
      activeStep.type === 'circle') &&
    rawU > 0.03 &&
    rawU < 0.97;
  const pitch = movingHoriz ? 0.18 * Math.sin(rawU * Math.PI) : 0;
  const roll =
    activeStep.type === 'circle'
      ? 0.14 * Math.sign(activeStep.orbitCenter?.sweepRad ?? 1)
      : activeStep.type === 'rotate'
      ? 0.08 * Math.sin(rawU * Math.PI) * Math.sign(activeStep.toYaw - activeStep.fromYaw)
      : 0;

  const isHoverOrAir = y > 0.48;
  const groundSpeedMs = completed ? 0 : movingHoriz ? activeStep.speedMs : 0;
  const verticalSpeedMs =
    !completed && (activeStep.type === 'takeoff' || activeStep.type === 'land' || activeStep.type === 'vertical')
      ? Number(((activeStep.toY - activeStep.fromY) / span).toFixed(1))
      : 0;
  const throttle = completed && program.endedLanded ? (program.finalDisarmed ? 0 : 0.1) : isHoverOrAir ? 0.62 + (movingHoriz ? 0.12 : 0) : 0.24;
  const battery = Math.max(12, Number((100 - clamped * 0.45).toFixed(1)));
  const voltageV = Number((21.0 + (battery / 100) * 4.2).toFixed(2));
  const currentA = completed && program.endedLanded ? 0.8 : Number((14.5 + throttle * 22).toFixed(1));
  const rotorPhase = completed && program.endedLanded ? 0 : (clamped * 28) % (Math.PI * 2);

  // Heading in compass degrees (0° = North/-Z, 90° = East/+X)
  const rawHeading = ((-yaw * 180) / Math.PI) % 360;
  const headingDeg = Math.round(rawHeading < 0 ? rawHeading + 360 : rawHeading);

  return {
    x,
    y,
    z,
    yaw,
    pitch,
    roll,
    headingDeg,
    groundSpeedMs: Number(groundSpeedMs.toFixed(1)),
    verticalSpeedMs,
    gimbalPitchDeg: Number(gimbalPitchDeg.toFixed(0)),
    throttle,
    battery,
    voltageV,
    currentA,
    rotorPhase,
    activeLine: completed ? null : activeStep.line,
    activeStepIndex: completed ? null : activeStep.index,
    activeLabel: completed ? 'Maksatnama tamamlandy' : activeStep.label,
    scanActive: !completed && activeStep.type === 'scan',
    scanLabel: !completed && activeStep.type === 'scan' ? activeStep.scanLabel ?? 'Obýekt' : null,
    completed,
    trail,
    completedScans,
    logs,
  };
}

export const DRONE_CODE_CHALLENGES: DroneCodeChallenge[] = [
  {
    id: 'code-first-flight',
    title: '1. Ilkinji Awtonom Uçuş',
    difficulty: 'Ýeňil',
    category: 'Esaslar',
    estimatedSec: 8,
    description:
      'Drony işe taýýarlaň (arm), 5 metr belentlige galyň, 1.5 sekunt asuda saklaň, ýumşak gonuň we motorlary öçüriň.',
    engineeringFocus: 'Awtonom uçuşyň esasy döwri: ARM → TAKEOFF → HOVER → LAND → DISARM.',
    goalSummary: 'arm() + takeoff(>=4m) + hover() + land()',
    starterCode: `# 1-nji Ýumuş: Ilkinji awtonom uçuş
arm()
takeoff(5)
hover(1.5)
log("Uçuş şowly dowam edýär")
land()
disarm()
`,
    solutionCode: `arm()
takeoff(5)
hover(1.5)
log("Uçuş şowly tamamlandy")
land()
disarm()
`,
    check: (prog) => {
      const hasTakeoff = prog.steps.some((s) => s.type === 'takeoff' && s.toY - 0.42 >= 4);
      const hasHover = prog.steps.some((s) => s.type === 'hover');
      const items = [
        { label: 'Motorlary taýýarla (arm)', ok: prog.armed },
        { label: 'Azyndan 4 m belentlige gal (takeoff)', ok: hasTakeoff },
        { label: 'Howada asuda dur (hover)', ok: hasHover },
        { label: 'Ýumşak gonuş et (land)', ok: prog.endedLanded },
      ];
      return { passed: prog.ok && items.every((i) => i.ok), items };
    },
  },
  {
    id: 'code-square-patrol',
    title: '2. Kwadrat Patrul (For Aýlawy)',
    difficulty: 'Ýeňil',
    category: 'Aýlawlar',
    estimatedSec: 16,
    description:
      'for i in range(4): aýlawyny ulanyp, 10 metrlik kwadrat traýektoriýa boýunça uçup başlangyç nokada gaýdyň.',
    engineeringFocus: 'Ýapyk köpburçlyk geometriýasy: ∑Δψ = 4 × 90° = 360°.',
    goalSummary: 'Azyndan 40m umumy ýol, 4 öwrüm (90°) we başlangyç nokatda gonuş',
    starterCode: `# Kwadrat patrul: for aýlawy arkaly 4 tarapy uç
side = 10
arm()
takeoff(5)

for i in range(4):
  forward(side)
  rotate(90)

land()
disarm()
`,
    solutionCode: `side = 10
arm()
takeoff(5)

for i in range(4):
  forward(side)
  rotate(90)

log("Kwadrat patrul tamamlandy")
land()
disarm()
`,
    check: (prog) => {
      const last = prog.steps[prog.steps.length - 1];
      const nearHome = last ? Math.hypot(last.toX, last.toZ) < 1.5 : false;
      const moveCount = prog.steps.filter((s) => s.type === 'move').length;
      const items = [
        { label: 'Azyndan 4 hereket segmenti', ok: moveCount >= 4 },
        { label: 'Umumy aralyk >= 40 m', ok: prog.totalDistanceM >= 40 },
        { label: 'Başlangyç nokadyň golaýynda gonuş (<1.5 m)', ok: nearHome && prog.endedLanded },
      ];
      return { passed: prog.ok && items.every((i) => i.ok), items };
    },
  },
  {
    id: 'code-target-scan',
    title: '3. Koordinata Uçuş we Sensor Skan',
    difficulty: 'Orta',
    category: 'Nawigasiýa',
    estimatedSec: 12,
    description:
      'goto(12, 6, -12) arkaly gözegçilik nokadyna baryň, gimbali -60° burça gönükdirip scan("Bina") ediň we rth() bilen gaýdyň.',
    engineeringFocus: '3D Dekart koordinatalary boýunça ugur hasaby: ψ = atan2(-Δx, -Δz).',
    goalSummary: 'Nokat (12, 6, -12) → scan() → rth() → land()',
    targetPoint: { x: 12, y: 6.42, z: -12, label: 'Gözegçilik Nokady (12, 6, -12)' },
    starterCode: `# Koordinata uçup LiDAR skanirleme ediň
arm()
takeoff(6)
set_speed(6)
goto(12, 6, -12)
set_gimbal(-60)
scan("Bina")
rth()
land()
`,
    solutionCode: `arm()
takeoff(6)
set_speed(6)
goto(12, 6, -12)
set_gimbal(-60)
scan("Bina")
rth()
land()
disarm()
`,
    check: (prog) => {
      const scannedTarget = prog.scanEvents.some(
        (ev) => Math.hypot(ev.x - 12, ev.z + 12) <= 2.5
      );
      const hasRth = prog.steps.some((s) => s.type === 'rth');
      const items = [
        { label: '(12, 6, -12) nokadyna baryp scan() et', ok: scannedTarget },
        { label: 'RTH arkaly başlangyja gaýt', ok: hasRth },
        { label: 'Howpsuz gonuş (land)', ok: prog.endedLanded },
      ];
      return { passed: prog.ok && items.every((i) => i.ok), items };
    },
  },
  {
    id: 'code-grid-survey',
    title: '4. Fotogrammetriýa Skan Toruny Ýazmak',
    difficulty: 'Çylşyrymly',
    category: 'Kartografiýa',
    estimatedSec: 20,
    description:
      'Üç sany tapawutly nokatda gimbali aşak (-90° nadir) gönükdirip scan() ýerine ýetiriň, azyndan 65 m geçiň we başlangyja gonuň.',
    engineeringFocus: 'Nadir fotogrammetriýasy (-90°) we W = 2·h·tan(FOV/2) örtüşme zolagy.',
    goalSummary: '3+ scan() nokady, >= 65m uçuş we RTH + Land',
    targetPoint: { x: -12, y: 7.42, z: -14, label: 'Sektor B (-12, 7, -14)' },
    starterCode: `# Üç nokatly skanirleme missiýasy
arm()
takeoff(7)
set_gimbal(-90)

goto(10, 7, -10)
scan("Sektor A")

goto(-12, 7, -14)
scan("Sektor B")

goto(-10, 7, 10)
scan("Sektor C")

rth()
land()
`,
    solutionCode: `arm()
takeoff(7)
set_gimbal(-90)
goto(10, 7, -10)
scan("Sektor A")
goto(-12, 7, -14)
scan("Sektor B")
goto(-10, 7, 10)
scan("Sektor C")
rth()
land()
`,
    check: (prog) => {
      const items = [
        { label: 'Azyndan 3 tapawutly scan() ýerine ýetir', ok: prog.scanEvents.length >= 3 },
        { label: 'Umumy uçuş ýoly >= 65 m', ok: prog.totalDistanceM >= 65 },
        { label: 'Başlangyç nokatda gonuş (land)', ok: prog.endedLanded },
      ];
      return { passed: prog.ok && items.every((i) => i.ok), items };
    },
  },
  {
    id: 'code-orbit-inspection',
    title: '5. Orbital Aýlaw we Gimbal Gözegçiligi',
    difficulty: 'Orta',
    category: 'Inspeksiýa',
    estimatedSec: 15,
    description:
      'Obýektiň töwereginde 360° orbital aýlaw (circle) ýerine ýetiriň, gimbali -45° egip skan ediň we RTH bilen gonuň.',
    engineeringFocus: 'Merkezi nokada seredýän POI orbital traýektoriýasy we bükülme balansy (bank angle).',
    goalSummary: 'circle() + set_gimbal() + scan() + rth() + land()',
    targetPoint: { x: 0, y: 6.42, z: -8, label: 'Inspeksiýa Merkezi (0, 6, -8)' },
    starterCode: `# Merkezi desga boýunça 360° orbital gözegçilik
arm()
takeoff(6)
set_gimbal(-45)
circle(8, 360, 5)
scan("Orbital Desga")
rth()
land()
disarm()
`,
    solutionCode: `arm()
takeoff(6)
set_gimbal(-45)
circle(8, 360, 5)
scan("Orbital Desga")
rth()
land()
disarm()
`,
    check: (prog) => {
      const hasCircle = prog.steps.some((s) => s.type === 'circle');
      const hasGimbal = prog.steps.some((s) => s.type === 'gimbal');
      const items = [
        { label: 'Orbital aýlaw uçuşy (circle)', ok: hasCircle },
        { label: 'Gimbal burçuny sazla (set_gimbal)', ok: hasGimbal },
        { label: 'Azyndan 1 skan (scan)', ok: prog.scanEvents.length >= 1 },
        { label: 'Başlangyçda gonuş (land)', ok: prog.endedLanded },
      ];
      return { passed: prog.ok && items.every((i) => i.ok), items };
    },
  },
  {
    id: 'code-spiral-sar',
    title: '6. Matematik Spiral Gözleg (SAR)',
    difficulty: 'Çylşyrymly',
    category: 'Algoritm',
    estimatedSec: 22,
    description:
      'Üýtgeýji we aýlaw ulanyp giňelýän spiral gözleg ýazyp çykyň (segment uzynlygy her ädimde ösmeli), if şerti bilen skan ediň we gaýdyň.',
    engineeringFocus: 'Parametrik gözleg algoritmi: L_k = L_0 + k·ΔL we şertli sensor tetiklemesi.',
    goalSummary: '4+ hereket, >= 2 scan(), >= 55 m ýol we land()',
    starterCode: `# Halas ediş (SAR) üçin giňelýän spiral gözleg
arm()
takeoff(8)
set_speed(7)

for k in range(5):
  leg = 6 + k * 3
  forward(leg)
  if k % 2 == 0:
    scan("SAR Sektor")
  rotate(90)

rth()
land()
`,
    solutionCode: `arm()
takeoff(8)
set_speed(7)

for k in range(5):
  leg = 6 + k * 3
  forward(leg)
  if k % 2 == 0:
    scan("SAR Sektor")
  rotate(90)

rth()
land()
disarm()
`,
    check: (prog) => {
      const moveCount = prog.steps.filter((s) => s.type === 'move').length;
      const items = [
        { label: 'Azyndan 4 spiral segment (move)', ok: moveCount >= 4 },
        { label: 'Azyndan 2 sany şertli skan (scan)', ok: prog.scanEvents.length >= 2 },
        { label: 'Umumy gözleg ýoly >= 55 m', ok: prog.totalDistanceM >= 55 },
        { label: 'Howpsuz gonuş (land)', ok: prog.endedLanded },
      ];
      return { passed: prog.ok && items.every((i) => i.ok), items };
    },
  },
  {
    id: 'code-sandbox',
    title: '7. Erkin Awtonom Kod Meýdançasy',
    difficulty: 'Orta',
    category: 'Laboratoriýa',
    estimatedSec: 18,
    description:
      'Ähli matematika (cos, sin, pi), üýtgeýjiler, if/else, for aýlawlary we MAVLink buýruklary bilen öz algoritmiňizi dörediň.',
    engineeringFocus: 'Erkin inženerçilik synagy: parametrli uçuş meýilnamasy we telemetriýa barlagy.',
    goalSummary: 'Islendik dogry kompýutirlenen awtonom kod',
    starterCode: `# Erkin synag: kosinus/sinus we orbital buýruklary bilen synag
speed = 6
alt = 7

arm()
takeoff(alt)
set_speed(speed)
set_gimbal(-35)
mav_status()

for k in range(3):
  angle = k * 120 * pi / 180
  tx = round(cos(angle) * 12)
  tz = round(sin(angle) * 12)
  goto(tx, alt, tz)
  scan("Nokat")

rth()
land()
disarm()
`,
    solutionCode: `arm()
takeoff(7)
set_speed(6)
for k in range(3):
  forward(8, 6)
  scan("Nokat")
  rotate(120)
rth()
land()
disarm()
`,
    check: (prog) => {
      const items = [
        { label: 'Sintaksis taýdan dogry kod', ok: prog.ok },
        { label: 'Uçuş we gonuş amala aşyryldy', ok: prog.maxAltitudeM >= 1 && prog.endedLanded },
      ];
      return { passed: prog.ok && items.every((i) => i.ok), items };
    },
  },
];

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildRange = buildRange;
/* eslint-disable @typescript-eslint/no-explicit-any */
// src/utils/dateRange.ts
function buildRange(dateFrom, dateTo) {
    const range = {};
    if (!dateFrom && !dateTo)
        return range;
    const isYMD = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
    const start = dateFrom
        ? isYMD(dateFrom)
            ? new Date(dateFrom + "T00:00:00.000Z")
            : new Date(dateFrom)
        : undefined;
    const endExclusive = dateTo
        ? isYMD(dateTo)
            ? new Date(new Date(dateTo + "T00:00:00.000Z").getTime() + 24 * 3600 * 1000)
            : new Date(dateTo)
        : undefined;
    if (start)
        range.$gte = start;
    if (endExclusive)
        range.$lt = endExclusive;
    if (range.$gte && !range.$lt)
        range.$lt = new Date(); // from→now
    // swap if reversed
    if (range.$gte && range.$lt && range.$gte > range.$lt) {
        const t = range.$gte;
        range.$gte = range.$lt;
        range.$lt = t;
    }
    return range;
}

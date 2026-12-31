package com.suriya.lockin;

/**
 * Holds back steps until the movement has been checked. Pure logic, so it can be tested without a phone.
 * Times are milliseconds. The caller runs the check when wants() is true, then hands in the answer.
 */
class StepGate {
    interface Out { void add(long steps, long when); }
    private final Out out; private long pending = 0, first = 0, okUntil = 0, checked = 0, late = 0, lateAt = 0; private int no = 0;
    StepGate(Out o) { out = o; }

    /** n new steps taken at time t, heard of at time now. */
    void steps(long n, long t, long now) {
        if (n <= 0) return;
        if (now - t > 6000) { if (late > 0 && t - lateAt > 8000) flush(); late += n; lateAt = t; return; } // the phone was asleep, so the movement can't be checked any more
        flush(); if (pending == 0) first = now; pending += n; if (now < okUntil) commit(t);
    }
    /** Steps that arrive in one go after sleep count when there are enough of them to be a walk. */
    void flush() { if (late >= 12) out.add(late, lateAt); late = 0; }
    boolean wants(long now) { return pending > 0 || (now < okUntil && now - checked > 10000); }
    private void commit(long t) { if (pending > 0) out.add(pending, t); pending = 0; }
    void verdict(int v, long now) {
        checked = now;
        if (v == StepJudge.WALK) { no = 0; okUntil = now + 16000; commit(now); }
        else if (v == StepJudge.SHAKE) { if (now < okUntil && no == 0) { no = 1; return; } okUntil = 0; if (++no >= 2) { pending = 0; no = 0; } }
        else if (pending > 0 && now - first > 60000) pending = 0; // a few steps on the spot, never proven
    }
}

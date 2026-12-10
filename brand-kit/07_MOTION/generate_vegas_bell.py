#!/usr/bin/env python3
"""
Open-source physical modal synthesizer for a Las Vegas 8-inch spun-brass
championship boxing ring bell (single start-of-round strike + arena reverb).
Pure Python 3 stdlib (zero dependencies). 44.1 kHz, 16-bit Stereo WAV.
"""
import math, wave, array, random

SR = 44100
DUR = 3.0
N = int(SR * DUR)
TWO_PI = 2.0 * math.pi

# 8-inch spun-brass championship bell modal frequencies (fundamental ~812 Hz)
# (freq_ratio, amp, decay_sec, doublet_detune_hz)
F0 = 812.0
MODES = [
    (0.502, 0.16, 2.25, 0.9),   # warm lower brass hum
    (1.000, 0.95, 2.45, 1.8),   # primary ring fundamental
    (1.538, 0.58, 1.85, 2.6),   # minor-sixth brass body
    (2.072, 0.72, 1.55, 3.1),   # bright octave overtone
    (2.748, 0.44, 1.15, 4.2),   # upper brass shimmer
    (3.495, 0.36, 0.85, 5.4),   # metallic clang
    (4.360, 0.25, 0.58, 6.1),   # crisp ring edge
    (5.290, 0.18, 0.40, 7.5),   # bright steel/brass ping
    (6.410, 0.12, 0.26, 8.9),   # high shimmer
    (7.680, 0.08, 0.16, 10.2),  # initial brilliance
    (9.120, 0.05, 0.10, 12.0),  # micro-attack sparkle
]

left = [0.0] * N
right = [0.0] * N

# 1. Modal brass shell synthesis with doublet beating & stereo phase spread
for idx, (ratio, amp, decay, detune) in enumerate(MODES):
    w1 = TWO_PI * (F0 * ratio) / SR
    w2 = TWO_PI * (F0 * ratio + detune) / SR
    d_step = math.exp(-1.0 / (decay * SR))
    a_step = math.exp(-1.0 / (0.0004 * SR))
    p1 = (idx * 0.73) % TWO_PI
    p2 = (idx * 1.41) % TWO_PI
    # Recurrence oscillators for fast pure-Python synthesis
    c1, s1 = math.cos(w1), math.sin(w1)
    c2, s2 = math.cos(w2), math.sin(w2)
    x1, y1 = math.cos(p1), math.sin(p1)
    x2, y2 = math.cos(p2), math.sin(p2)
    env_d = 1.0
    env_a = 1.0
    amp_l1, amp_l2 = amp * 0.62, amp * 0.38
    amp_r1, amp_r2 = amp * 0.58, amp * 0.42
    for i in range(N):
        e = (1.0 - env_a) * env_d
        left[i] += e * (amp_l1 * y1 + amp_l2 * y2)
        right[i] += e * (amp_r1 * (y1 * 0.984 + x1 * 0.178) + amp_r2 * (y2 * 0.989 - x2 * 0.149))
        nx1 = x1 * c1 - y1 * s1
        y1 = x1 * s1 + y1 * c1
        x1 = nx1
        nx2 = x2 * c2 - y2 * s2
        y2 = x2 * s2 + y2 * c2
        x2 = nx2
        env_d *= d_step
        env_a *= a_step

# 2. Brass hammer strike transient (first 16ms)
rng = random.Random(42)
prev_n = 0.0
hit_n = int(0.03 * SR)
for i in range(hit_n):
    t = i / SR
    n = rng.gauss(0.0, 1.0)
    clack = (n - prev_n) * math.exp(-t / 0.0042) * 0.52
    prev_n = n
    thud = math.sin(TWO_PI * 295.0 * t) * math.exp(-t / 0.012) * 0.40
    left[i] += clack + thud
    right[i] += clack * 0.95 + thud

# 3. Las Vegas Arena Early Reflections + Low-Passed Reverb Tail
wet_l = list(left)
wet_r = list(right)
for delay_s, gain in [(0.014, 0.22), (0.029, 0.16), (0.047, 0.13), (0.071, 0.10), (0.108, 0.08)]:
    d = int(delay_s * SR)
    for i in range(d, N):
        wet_l[i] += left[i - d] * gain
for delay_s, gain in [(0.017, 0.21), (0.033, 0.15), (0.052, 0.12), (0.079, 0.09), (0.116, 0.08)]:
    d = int(delay_s * SR)
    for i in range(d, N):
        wet_r[i] += right[i - d] * gain

def add_arena_tail(dry, wet, delays_ms, gains):
    tail = [0.0] * N
    for ms, g in zip(delays_ms, gains):
        d = int(ms * SR / 1000.0)
        gk = g
        for k in range(1, 6):
            shift = d * k
            if shift >= N:
                break
            for i in range(shift, N):
                tail[i] += dry[i - shift] * gk
            gk *= g
    acc = 0.0
    alpha = 0.26
    for i in range(N):
        acc += alpha * (tail[i] - acc)
        wet[i] += acc * 0.30

add_arena_tail(left, wet_l, [53, 79, 113, 151], [0.42, 0.36, 0.30, 0.24])
add_arena_tail(right, wet_r, [59, 83, 121, 163], [0.42, 0.36, 0.30, 0.24])

# Smooth 180ms fade-out + normalize to -1.0 dBFS
fade_n = int(0.18 * SR)
for k in range(fade_n):
    f = 1.0 - (k / fade_n)
    idx = N - fade_n + k
    wet_l[idx] *= f
    wet_r[idx] *= f

peak = max(max(abs(v) for v in wet_l), max(abs(v) for v in wet_r))
scale = (0.89 / peak) * 32767.0
pcm = array.array("h", [0] * (N * 2))
for i in range(N):
    pcm[2 * i] = max(-32768, min(32767, int(wet_l[i] * scale)))
    pcm[2 * i + 1] = max(-32768, min(32767, int(wet_r[i] * scale)))

out_wav = "brand-kit/07_MOTION/vegas-fight-bell.wav"
with wave.open(out_wav, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())

print(f"GENERATED: {out_wav} ({DUR:.2f}s, 44.1kHz 16-bit Stereo WAV, pure open-source Python)")

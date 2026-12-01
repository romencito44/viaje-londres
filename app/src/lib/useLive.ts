import { useEffect, useState } from 'react'
import { getRate, getWeather, type Cached, type DayWeather } from './live'
import { readJson } from './storage'
import { SEED_RATE, SEED_WEATHER } from './live.seed'

function initial<T>(suffix: string, seed: Cached<T>): Cached<T> {
  const c = readJson<Cached<T> | null>(suffix, null)
  return c && c.value != null ? { ...c, source: 'caché' } : seed
}

export function useWeather(): Cached<DayWeather[]> {
  const [w, setW] = useState(() => initial('-live-weather', SEED_WEATHER))
  useEffect(() => { let alive = true; getWeather().then(v => alive && setW(v)); return () => { alive = false } }, [])
  return w
}

export function useRate(): Cached<number> {
  const [r, setR] = useState(() => initial('-live-rate', SEED_RATE))
  useEffect(() => { let alive = true; getRate().then(v => alive && setR(v)); return () => { alive = false } }, [])
  return r
}

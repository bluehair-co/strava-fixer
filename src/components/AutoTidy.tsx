"use client";

import { useState } from "react";
import { DEFAULT_TIDY, type TidySettings } from "@/lib/stops";
import styles from "./Editor.module.css";

/** What "Tidy up automatically" is set to. While `on`, it's applied to the track straight away. */
export interface TidyState {
  on: boolean;
  /** Crop off the standing still at the start and end. */
  cropToMoving: boolean;
  /** Straighten the stops, where the GPS wandered around while you stood still. */
  cleanStops: boolean;
  settings: TidySettings;
}

export const TIDY_OFF: TidyState = { on: false, cropToMoving: true, cleanStops: true, settings: DEFAULT_TIDY };

interface Props {
  tidy: TidyState;
  onChange: (tidy: TidyState) => void;
  /** Recorded points are locked, so stops can't be straightened. */
  locked: boolean;
}

function duration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const min = Math.floor(s / 60);
  return s % 60 ? `${min} min ${s % 60} s` : `${min} min`;
}

/**
 * A switch that tidies up the track: it straightens the stops (where the GPS
 * wandered around while you stood still) and, if wanted, crops off the
 * standing still at the start and end. The sliders tune what counts as
 * standing still; every change is applied to the map straight away.
 */
export default function AutoTidy({ tidy, onChange, locked }: Props) {
  const [showInfo, setShowInfo] = useState(false);
  const { settings } = tidy;
  const set = (key: keyof TidySettings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...tidy, settings: { ...settings, [key]: Number(e.target.value) } });
  const isDefault = settings.radius === DEFAULT_TIDY.radius && settings.minStopSeconds === DEFAULT_TIDY.minStopSeconds;

  return (
    <section className={styles.tidy} aria-label="Tidy up automatically">
      <div className={styles.tidyHeader}>
        <label className={styles.switch}>
          <input
            type="checkbox"
            role="switch"
            checked={tidy.on}
            onChange={(e) => onChange({ ...tidy, on: e.target.checked })}
          />
          <strong>Tidy up automatically</strong>
        </label>
        <button
          className={styles.infoButton}
          onClick={() => setShowInfo((on) => !on)}
          aria-expanded={showInfo}
          aria-label="How tidying up works"
          title="How tidying up works"
        >
          i
        </button>
      </div>
      {showInfo && (
        <p className={styles.hint}>
          When you stand still, GPS keeps wandering around and adds distance you never rode. This finds those moments
          from the GPS positions and their times. &ldquo;Clean random points on stops&rdquo; straightens each stop: its
          points move onto a straight line from where the stop began to where it ended. &ldquo;Crop to when you were moving&rdquo; cuts off the standing still
          before you set off and after you arrived. Nothing else in the file changes. The changed areas are circled in
          green on the map. Tune the sliders if it finds too much or too little.
        </p>
      )}
      {tidy.on && (
        <div className={styles.tidySliders}>
          <label className={styles.switch}>
            <input
              type="checkbox"
              role="switch"
              checked={tidy.cropToMoving}
              onChange={(e) => onChange({ ...tidy, cropToMoving: e.target.checked })}
            />
            <span>Crop to when you were moving</span>
          </label>
          <label className={styles.switch}>
            <input
              type="checkbox"
              role="switch"
              checked={tidy.cleanStops}
              onChange={(e) => onChange({ ...tidy, cleanStops: e.target.checked })}
            />
            <span>Clean random points on stops</span>
          </label>
          <label>
            <span>
              Standing still: within <b>{settings.radius} m</b>
            </span>
            <input type="range" min={10} max={80} step={5} value={settings.radius} onChange={set("radius")} />
          </label>
          <label>
            <span>
              Shortest stop: <b>{duration(settings.minStopSeconds * 1000)}</b>
            </span>
            <input
              type="range"
              min={20}
              max={600}
              step={10}
              value={settings.minStopSeconds}
              onChange={set("minStopSeconds")}
            />
          </label>
          <button onClick={() => onChange({ ...tidy, settings: DEFAULT_TIDY })} disabled={isDefault}>
            Default settings
          </button>
        </div>
      )}
      {tidy.on && tidy.cleanStops && locked && (
        <p className={styles.cropInfo}>Recorded points are locked, so stops aren&rsquo;t straightened.</p>
      )}
    </section>
  );
}

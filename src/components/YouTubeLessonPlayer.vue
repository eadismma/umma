<template>
  <div class="w-full">
    <div class="relative w-full aspect-video bg-black rounded-lg overflow-hidden border border-[#1c1d1f]">
      <div :id="playerElementId" class="w-full h-full" />

      <div
        v-if="!youtubeId"
        class="absolute inset-0 flex flex-col items-center justify-center bg-[#1c1d1f] text-white p-6 text-center"
      >
        <p class="text-sm font-semibold">O vídeo desta aula ainda não foi configurado pelo docente.</p>
      </div>

      <!-- Marca de água discreta com o nome e número do estudante -->
      <div
        v-if="watermarkText"
        aria-hidden="true"
        class="pointer-events-none select-none absolute bottom-12 right-4 px-2.5 py-1 rounded bg-black/45 text-white/75 text-[11px] font-semibold tracking-wide"
      >
        {{ watermarkText }}
      </div>
    </div>

    <div class="mt-3 space-y-2">
      <div class="w-full h-2 bg-[#e4e8eb] rounded-full overflow-hidden">
        <div
          class="h-full transition-all duration-300"
          :class="completed ? 'bg-[#1e6055]' : 'bg-[#007981]'"
          :style="{ width: `${percent}%` }"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6a6f73]">
        <div class="flex items-center gap-3 tabular-nums">
          <span>Visualização real: <strong class="text-[#1c1d1f]">{{ percent }}%</strong></span>
          <span>Tempo visto: <strong class="text-[#1c1d1f]">{{ formatTime(watchedSeconds) }}</strong> / {{ formatTime(effectiveDuration) }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span v-if="seekWarning" class="text-[#b32d0f] font-semibold">
            Não é possível saltar partes do vídeo antes de concluir 90%.
          </span>
          <span v-else-if="completed" class="text-[#1e6055] font-bold">
            Aula concluída (90% atingido)
          </span>
          <span v-else class="text-[#6a6f73]">
            Assista pelo menos 90% do vídeo para desbloquear a continuação
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { computeWatchProgressTick, mergeWatchRanges, type WatchRange } from '../utils/lmsLogic';

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: string,
        opts: {
          host?: string;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number; target: YTPlayer }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy: () => void;
}

const props = defineProps<{
  lessonId: string;
  youtubeId: string | null;
  initialWatchedSeconds: number;
  initialDurationSeconds: number;
  initialCompleted: boolean;
  watermarkText: string;
}>();

const emit = defineEmits<{
  progress: [
    payload: {
      watchedSeconds: number;
      durationSeconds: number;
      percent: number;
      completed: boolean;
    }
  ];
}>();

const playerElementId = `yt-player-${Math.random().toString(36).slice(2, 9)}`;
const watchedSeconds = ref(props.initialWatchedSeconds || 0);
const watchedRanges = ref<WatchRange[]>(props.initialWatchedSeconds > 0 ? [[0, props.initialWatchedSeconds]] : []);
const effectiveDuration = ref(Math.max(1, props.initialDurationSeconds || 300));
const lastPosition = ref(props.initialWatchedSeconds || 0);
const completed = ref(props.initialCompleted);
const seekWarning = ref(false);

let player: YTPlayer | null = null;
let tickInterval: ReturnType<typeof setInterval> | null = null;
let lastWallMs = Date.now();
let ticksSinceSave = 0;

const percent = computed(() =>
  Math.min(100, Math.round((watchedSeconds.value / Math.max(1, effectiveDuration.value)) * 100))
);

function formatTime(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function loadYouTubeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => resolve();
      document.head.appendChild(tag);
    }
  });
}

function emitProgress() {
  emit('progress', {
    watchedSeconds: watchedSeconds.value,
    durationSeconds: effectiveDuration.value,
    percent: percent.value,
    completed: completed.value
  });
}

function stopLoop() {
  if (tickInterval) {
    clearInterval(tickInterval);
    tickInterval = null;
  }
}

function runTick(forcePlayingEnd = false) {
  if (!player) return;
  const now = Date.now();
  const elapsedWall = (now - lastWallMs) / 1000;
  lastWallMs = now;

  const ytDuration = player.getDuration?.() || 0;
  if (ytDuration > 0) {
    effectiveDuration.value = Math.round(ytDuration);
  }
  const rawPos = player.getCurrentTime?.() || 0;
  const currentPos = forcePlayingEnd ? Math.max(rawPos, effectiveDuration.value) : rawPos;
  const playingState = window.YT?.PlayerState?.PLAYING ?? 1;
  const isPlaying = forcePlayingEnd || player.getPlayerState?.() === playingState;

  const tick = computeWatchProgressTick({
    watchedSeconds: watchedSeconds.value,
    watchedRanges: watchedRanges.value,
    lastPosition: lastPosition.value,
    currentPosition: currentPos,
    durationSeconds: effectiveDuration.value,
    elapsedWallSeconds: elapsedWall,
    isPlaying,
    alreadyCompleted: completed.value
  });

  watchedSeconds.value = tick.watchedSeconds;
  watchedRanges.value = tick.watchedRanges;
  lastPosition.value = tick.lastPosition;

  if (tick.seekSkipped) {
    seekWarning.value = true;
    if (tick.clampSeekTarget !== null && !completed.value) {
      try {
        player.seekTo(tick.clampSeekTarget, true);
      } catch {
        // Ignore seekTo errors during teardown
      }
    }
  } else if (isPlaying) {
    seekWarning.value = false;
  }

  if (tick.completed && !completed.value) {
    completed.value = true;
    emitProgress();
    ticksSinceSave = 0;
    return;
  }

  ticksSinceSave += 1;
  if (ticksSinceSave >= 5) {
    ticksSinceSave = 0;
    emitProgress();
  }
}

function startLoop() {
  stopLoop();
  lastWallMs = Date.now();
  tickInterval = setInterval(() => runTick(false), 1000);
}

async function mountPlayer() {
  stopLoop();
  if (player) {
    try {
      player.destroy();
    } catch {
      // Ignore destroy errors
    }
    player = null;
  }
  if (!props.youtubeId) return;

  await loadYouTubeApi();
  if (!window.YT?.Player) return;

  player = new window.YT.Player(playerElementId, {
    host: 'https://www.youtube-nocookie.com',
    videoId: props.youtubeId,
    playerVars: {
      rel: 0,
      modestbranding: 1,
      iv_load_policy: 3,
      playsinline: 1,
      origin: window.location.origin
    },
    events: {
      onReady: (e) => {
        const ytDur = e.target.getDuration?.() || 0;
        if (ytDur > 0) effectiveDuration.value = Math.round(ytDur);
        if (props.initialWatchedSeconds > 3 && props.initialWatchedSeconds < effectiveDuration.value - 5) {
          e.target.seekTo(props.initialWatchedSeconds, true);
          lastPosition.value = props.initialWatchedSeconds;
        }
      },
      onStateChange: (e) => {
        const paused = window.YT?.PlayerState?.PAUSED ?? 2;
        const ended = window.YT?.PlayerState?.ENDED ?? 0;
        if (e.data === ended) {
          runTick(true);
          emitProgress();
        } else if (e.data === paused) {
          runTick(false);
          emitProgress();
        }
      }
    }
  });

  startLoop();
}

function onBeforeUnload() {
  emitProgress();
}

watch(
  () => [props.initialWatchedSeconds, props.initialCompleted] as const,
  ([newWatched, newCompleted]) => {
    if (newCompleted && !completed.value) {
      completed.value = true;
    }
    if (newWatched > watchedSeconds.value) {
      watchedSeconds.value = newWatched;
      watchedRanges.value = mergeWatchRanges([...watchedRanges.value, [0, newWatched]]);
      if (newWatched > lastPosition.value) {
        lastPosition.value = newWatched;
      }
    }
  }
);

watch(
  () => [props.lessonId, props.youtubeId],
  () => {
    const initSecs = props.initialWatchedSeconds || 0;
    watchedSeconds.value = initSecs;
    watchedRanges.value = initSecs > 0 ? [[0, initSecs]] : [];
    effectiveDuration.value = Math.max(1, props.initialDurationSeconds || 300);
    lastPosition.value = initSecs;
    completed.value = props.initialCompleted;
    seekWarning.value = false;
    mountPlayer();
  }
);

onMounted(() => {
  window.addEventListener('beforeunload', onBeforeUnload);
  mountPlayer();
});

onUnmounted(() => {
  window.removeEventListener('beforeunload', onBeforeUnload);
  emitProgress();
  stopLoop();
  if (player) {
    try {
      player.destroy();
    } catch {
      // Ignore
    }
  }
});
</script>

<template>
  <div class="audio-player">
    <button @click="togglePlay" class="play-pause">
      {{ isPlaying ? 'Pause' : 'Play' }}
    </button>

    <div class="scrubber">
      <input
        type="range"
        min="0"
        :max="duration"
        :value="currentTime"
        @input="seek"
      />
    </div>

    <div class="time">
      <span>{{ formatTime(currentTime) }}</span> /
      <span>{{ formatTime(duration) }}</span>
    </div>

    <input
      type="range"
      class="volume"
      min="0"
      max="1"
      step="0.01"
      :value="volume"
      @input="setVolume"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { Howl } from 'howler';

const props = defineProps({
  item: Object
});

const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(props.item.data.duration);
const volume = ref(1);

let sound;
let progressInterval;

onMounted(() => {
  sound = new Howl({
    src: [props.item.data.audio_url],
    format: ['mp3', 'ogg'],
    html5: true,
    onplay: () => {
      isPlaying.value = true;
      progressInterval = setInterval(() => {
        currentTime.value = sound.seek();
      }, 100);
    },
    onpause: () => {
      isPlaying.value = false;
      clearInterval(progressInterval);
    },
    onend: () => {
      isPlaying.value = false;
      currentTime.value = 0;
      clearInterval(progressInterval);
    }
  });
});

onUnmounted(() => {
  if (sound) sound.unload();
  if (progressInterval) clearInterval(progressInterval);
});

function togglePlay() {
  if (isPlaying.value) {
    sound.pause();
  } else {
    sound.play();
  }
}

function seek(event) {
  sound.seek(parseFloat(event.target.value));
  currentTime.value = parseFloat(event.target.value);
}

function setVolume(event) {
  const vol = parseFloat(event.target.value);
  sound.volume(vol);
  volume.value = vol;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
</script>

<style scoped>
.audio-player {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}

.play-pause {
  padding: 0.5rem 1rem;
  background: var(--vp-c-brand);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.scrubber {
  flex: 1;
}

.scrubber input {
  width: 100%;
}

.volume {
  width: 100px;
}

.time {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}
</style>

<template>
  <div class="space-y-2">
    <label v-if="label" class="block text-xs font-bold text-[#1c1d1f]">{{ label }}</label>

    <div class="flex flex-wrap gap-1.5">
      <button
        v-for="preset in presets"
        :key="preset.label"
        type="button"
        class="px-2.5 py-1 text-[11px] font-bold rounded border transition-colors cursor-pointer"
        :class="isPresetSelected(preset.minutes) ? 'bg-[#1c1d1f] text-white border-[#1c1d1f]' : 'bg-white text-[#1c1d1f] border-[#d1d7dc] hover:bg-[#f7f9fa]'"
        @click="selectPreset(preset.minutes)"
      >
        {{ preset.label }}
      </button>
      <button
        type="button"
        class="px-2.5 py-1 text-[11px] font-bold rounded border transition-colors cursor-pointer"
        :class="customMode ? 'bg-[#a435f0] text-white border-[#a435f0]' : 'bg-white text-[#1c1d1f] border-[#d1d7dc] hover:bg-[#f7f9fa]'"
        @click="enableCustomMode"
      >
        Personalizado
      </button>
    </div>

    <div v-if="customMode" class="flex items-center gap-2">
      <input
        v-model.number="customValue"
        type="number"
        min="1"
        max="3650"
        class="w-24 border border-[#d1d7dc] rounded px-2.5 py-1.5 text-xs tabular-nums bg-white"
        @input="emitCustom"
      />
      <select
        v-model="customUnit"
        class="border border-[#d1d7dc] rounded px-2.5 py-1.5 text-xs bg-white"
        @change="emitCustom"
      >
        <option value="minutes">Minutos</option>
        <option value="hours">Horas</option>
        <option value="days">Dias</option>
      </select>
    </div>

    <p class="text-[11px] text-[#6a6f73]">
      Configuração actual: <strong class="text-[#007981]">{{ formatAccessDuration(modelValue) }}</strong>
      <span v-if="hint"> · {{ hint }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  durationToMinutes,
  formatAccessDuration,
  minutesToDurationUnit,
  type DurationUnit
} from '../utils/lmsLogic';

const props = defineProps<{
  modelValue: number | null | undefined;
  label?: string;
  hint?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | null): void;
}>();

const presets: Array<{ label: string; minutes: number | null }> = [
  { label: 'Ilimitado', minutes: null },
  { label: '5 minutos', minutes: 5 },
  { label: '1 hora', minutes: 60 },
  { label: '1 dia', minutes: 1440 },
  { label: '7 dias', minutes: 10080 },
  { label: '30 dias', minutes: 43200 }
];

const customMode = ref(false);
const customValue = ref(30);
const customUnit = ref<DurationUnit>('days');

function isPresetSelected(minutes: number | null): boolean {
  if (customMode.value) return false;
  if (minutes === null) return !props.modelValue || props.modelValue <= 0;
  return props.modelValue === minutes;
}

watch(
  () => props.modelValue,
  (val) => {
    if (!val || val <= 0) {
      customMode.value = false;
      return;
    }
    const matchesPreset = presets.some((p) => p.minutes === val);
    if (!matchesPreset) {
      customMode.value = true;
      const parsed = minutesToDurationUnit(val);
      customValue.value = Math.max(1, parsed.value);
      customUnit.value = parsed.unit;
    }
  },
  { immediate: true }
);

function selectPreset(minutes: number | null) {
  customMode.value = false;
  emit('update:modelValue', minutes);
}

function enableCustomMode() {
  customMode.value = true;
  if (props.modelValue && props.modelValue > 0) {
    const parsed = minutesToDurationUnit(props.modelValue);
    customValue.value = Math.max(1, parsed.value);
    customUnit.value = parsed.unit;
  } else {
    customValue.value = 15;
    customUnit.value = 'minutes';
  }
  emitCustom();
}

function emitCustom() {
  const mins = durationToMinutes(customValue.value, customUnit.value);
  emit('update:modelValue', mins);
}
</script>

<script setup lang="ts">
/**
 * Full-screen viewer for the gallery (motion M-11). Native dialog: focus is kept inside and returns to
 * the image that opened it; Escape closes. Arrow keys and buttons go from one image to the next.
 */
export interface LightboxImage {
  src: string
  srcset: string
  alt: string
  caption: string | null
}
const props = defineProps<{ images: LightboxImage[] }>()
const { t } = useI18n()
const { $lenis } = useNuxtApp()

const dialog = ref<HTMLDialogElement | null>(null)
const index = ref<number | null>(null)
const image = computed(() => (index.value === null ? null : props.images[index.value]))

function open(i: number) {
  index.value = i
  dialog.value?.showModal()
  // The page behind stays where it is.
  $lenis?.()?.stop()
}
function onClose() {
  index.value = null
  $lenis?.()?.start()
}
function go(step: number) {
  if (index.value === null) return
  index.value = (index.value + step + props.images.length) % props.images.length
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') go(1)
  else if (e.key === 'ArrowLeft') go(-1)
}
onBeforeUnmount(() => $lenis?.()?.start())

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="lightbox" :aria-label="t('case.gallery')" @click.self="dialog?.close()" @close="onClose" @keydown="onKey">
    <figure v-if="image" @click.self="dialog?.close()">
      <img :key="image.src" :src="image.src" :srcset="image.srcset" sizes="96vw" :alt="image.alt">
      <figcaption>
        <span v-if="images.length > 1" class="count" aria-live="polite">{{ t('case.counter', { n: (index ?? 0) + 1, total: images.length }) }}</span>
        <span v-if="image.caption">{{ image.caption }}</span>
      </figcaption>
    </figure>
    <button type="button" class="btn close" :aria-label="t('case.close')" @click="dialog?.close()">×</button>
    <template v-if="images.length > 1">
      <button type="button" class="btn prev" :aria-label="t('case.prevImage')" @click="go(-1)">←</button>
      <button type="button" class="btn follow" :aria-label="t('case.nextImage')" @click="go(1)">→</button>
    </template>
  </dialog>
</template>

<style scoped>
.lightbox {
  width: 100vw;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  background: transparent;
  color: var(--cover-ink-text);
}

.lightbox::backdrop {
  background: color-mix(in srgb, var(--cover-dark) 94%, transparent);
}

figure {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  gap: 14px;
  justify-items: center;
  height: 100%;
  margin: 0;
  padding: 72px 84px 24px;
}

img {
  align-self: center;
  max-width: 100%;
  max-height: 100%;
  min-height: 0;
  border-radius: var(--radius-md);
  object-fit: contain;
}

html[data-motion] .lightbox[open] img {
  animation: zoom var(--duration-base) var(--ease-out);
}

@keyframes zoom {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
}

figcaption {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 16px;
  min-height: 24px;
  font-size: 15px;
  text-align: center;
}

.count {
  opacity: 0.75;
}

.btn {
  position: absolute;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 50%;
  background: var(--cover-light);
  color: var(--cover-dark);
  font-size: 20px;
  cursor: pointer;
  transition: background var(--duration-fast);
}

.btn:hover {
  background: var(--marker);
}

.btn:focus-visible {
  outline: 2px solid var(--cover-light);
  outline-offset: 3px;
}

.close {
  top: 14px;
  right: 18px;
  font-size: 26px;
}

.prev,
.follow {
  top: calc(50% - 24px);
}

.prev { left: 18px; }
.follow { right: 18px; }

@media (max-width: 899px) {
  figure {
    padding: 72px 12px 84px;
  }

  .prev,
  .follow {
    top: auto;
    bottom: 18px;
  }
}
</style>

<script setup lang="ts">
import { useId } from "vue";

withDefaults(
  defineProps<{
    /** 是否播放左右张望（含 3D 转头） */
    looking?: boolean;
    class?: string;
  }>(),
  {
    looking: true,
  },
);

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
const headGradId = `melobox-head-${uid}`;
</script>

<template>
  <div
    class="melobox-mark relative inline-block overflow-hidden rounded-[22%] [perspective:640px]"
    :class="[$props.class, { 'melobox-mark--looking': looking }]"
  >
    <!-- 蓝底固定，不参与旋转 -->
    <div class="absolute inset-0 bg-[#269AEC]" aria-hidden="true" />

    <!-- 仅机器人脸做 3D 旋转 -->
    <svg
      class="melobox-face relative z-[1] block size-full"
      viewBox="0 0 128 128"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="MeloBox"
    >
      <defs>
        <radialGradient :id="headGradId" class="melobox-grad" cx="36%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="52%" stop-color="#F3F8FD" />
          <stop offset="100%" stop-color="#C9DDF2" />
        </radialGradient>
      </defs>
      <g class="melobox-head-group">
        <circle class="melobox-head" cx="52" cy="78" r="46" :fill="`url(#${headGradId})`" />
        <g class="melobox-eyes">
          <ellipse
            class="melobox-eye melobox-eye--left"
            cx="40"
            cy="72"
            rx="7"
            ry="13"
            fill="#063476"
          />
          <ellipse
            class="melobox-eye melobox-eye--right"
            cx="62"
            cy="70"
            rx="7"
            ry="13"
            fill="#063476"
          />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.melobox-face {
  transform-style: preserve-3d;
  transform-origin: 41% 61%;
}

.melobox-head-group {
  transform-box: fill-box;
  transform-origin: center;
}

.melobox-eyes {
  transform-box: fill-box;
  transform-origin: center;
}

.melobox-eye {
  transform-box: fill-box;
  transform-origin: center;
}

.melobox-mark--looking .melobox-face {
  animation: melobox-turn 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

.melobox-mark--looking .melobox-head-group {
  animation: melobox-head-squash 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

.melobox-mark--looking .melobox-eyes {
  animation: melobox-eye-span 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

.melobox-mark--looking .melobox-eye--left {
  animation: melobox-eye-left 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

.melobox-mark--looking .melobox-eye--right {
  animation: melobox-eye-right 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
}

/* 整脸绕 Y 轴转头 */
@keyframes melobox-turn {
  0%,
  8% {
    transform: rotateY(0deg) rotateX(0deg);
  }
  26%,
  36% {
    transform: rotateY(-28deg) rotateX(4deg);
  }
  50% {
    transform: rotateY(0deg) rotateX(0deg);
  }
  66%,
  76% {
    transform: rotateY(28deg) rotateX(4deg);
  }
  92%,
  100% {
    transform: rotateY(0deg) rotateX(0deg);
  }
}

/* 球体透视：侧脸时头略压扁 */
@keyframes melobox-head-squash {
  0%,
  8%,
  50%,
  92%,
  100% {
    transform: scaleX(1) scaleY(1);
  }
  26%,
  36%,
  66%,
  76% {
    transform: scaleX(0.9) scaleY(1.03);
  }
}

/*
 * 眼距：侧视时双眼向中线收拢（scaleX），
 * 并整体往视线方向平移（视差）
 */
@keyframes melobox-eye-span {
  0%,
  8% {
    transform: translate(0, 0) scaleX(1);
  }
  26%,
  36% {
    transform: translate(-10px, 1.5px) scaleX(0.72);
  }
  50% {
    transform: translate(0, 0) scaleX(1);
  }
  66%,
  76% {
    transform: translate(11px, 1.5px) scaleX(0.72);
  }
  92%,
  100% {
    transform: translate(0, 0) scaleX(1);
  }
}

/*
 * 左眼形变：
 * 看左（近侧）→ 更圆、略放大
 * 看右（远侧）→ 压扁成细椭圆，并向右眼靠拢一点
 */
@keyframes melobox-eye-left {
  0%,
  8%,
  50%,
  92%,
  100% {
    transform: translate(0, 0) scale(1, 1) skewY(0deg);
  }
  /* 看左：近眼 */
  26%,
  36% {
    transform: translate(2px, 0) scale(1.12, 0.92) skewY(-4deg);
  }
  /* 看右：远眼 */
  66%,
  76% {
    transform: translate(5px, 0.5px) scale(0.38, 1.12) skewY(6deg);
  }
}

/*
 * 右眼形变：与左眼镜像
 */
@keyframes melobox-eye-right {
  0%,
  8%,
  50%,
  92%,
  100% {
    transform: translate(0, 0) scale(1, 1) skewY(0deg);
  }
  /* 看左：远眼 */
  26%,
  36% {
    transform: translate(-5px, 0.5px) scale(0.38, 1.12) skewY(-6deg);
  }
  /* 看右：近眼 */
  66%,
  76% {
    transform: translate(-2px, 0) scale(1.12, 0.92) skewY(4deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .melobox-mark--looking .melobox-face,
  .melobox-mark--looking .melobox-head-group,
  .melobox-mark--looking .melobox-eyes,
  .melobox-mark--looking .melobox-eye--left,
  .melobox-mark--looking .melobox-eye--right {
    animation: none;
  }
}
</style>

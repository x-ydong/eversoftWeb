<template>
  <div style="display: flex; align-items: center">
    <!-- <svg-icon
      :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'"
      @click="click"
    /> -->
    <img
      v-if="!isFullscreen"
      src="@/assets/images/ipmProduction/Header/quanping.svg"
      style="width: 0.65rem; height: 0.65rem"
      alt=""
      @click="click"
    />
    <img
      v-else
      src="@/assets/images/ipmProduction/Header/quxiao_QP.svg"
      style="width: 0.65rem; height: 0.65rem"
      alt=""
      @click="click"
    />
  </div>
</template>

<script>
import screenfull from "screenfull";

export default {
  name: "Screenfull",
  data() {
    return {
      isFullscreen: false,
    };
  },
  mounted() {
    if (screenfull.enabled) {
      screenfull.on("change", this.change);
    }
  },
  beforeDestroy() {
    if (screenfull.enabled) {
      screenfull.off("change", this.change);
    }
  },
  methods: {
    click() {
      if (!screenfull.enabled) {
        this.$message({
          message: "you browser can not work",
          type: "warning",
        });
        return false;
      }
      screenfull.toggle();
    },
    change() {
      console.log(screenfull, "screenfull");
      this.isFullscreen = screenfull.isFullscreen;
    },
  },
};
</script>

<style scoped>
.screenfull-svg {
  display: inline-block;
  cursor: pointer;
  fill: #5a5e66;
  width: 20px;
  height: 20px;
  vertical-align: 10px;
}
</style>

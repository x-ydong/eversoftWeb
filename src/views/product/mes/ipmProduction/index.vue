<template>
  <div class="ipmProduction">
    <HeaderVue />
    <div class="Content">
      <router-view />
    </div>
    <FooterVue />
  </div>
</template>

<script>
import HeaderVue from "./components/Header";
import FooterVue from "./components/Footer";
import "@/utils/rem.js";
export default {
  name: "ipmProduction",
  components: { HeaderVue, FooterVue },
  data() {
    return {};
  },
};
</script>

<style lang="scss" scoped>
.ipmProduction {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.Content {
  width: 100%;
  flex: 1;
  background: #e8e8e8;
  overflow: auto;
  box-sizing: border-box;
}
</style>
<style>
.el-message {
  font-size: 14px;
}
</style>
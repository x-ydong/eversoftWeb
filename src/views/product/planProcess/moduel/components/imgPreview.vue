<template>
  <div class="app-container">
    <div class="dialog-img">
      <el-carousel :interval="5000">
        <el-carousel-item v-for="item in showImgList" :key="item.id">
          <img :src="item.path" alt="">
        </el-carousel-item>
      </el-carousel>
    </div>
  </div>
</template>

<script>
export default {
  name: "imgPreview",
  components: {},
  props: {
    showImgList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {};
  },
  watch: {},
  mounted() {},
  created() {},
  methods: {},
}
</script>

<style lang="scss" scoped>
.dialog-img {
  width: 100%;
  height: 100%;
  ::v-deep .el-carousel--horizontal {
    height: 100%;
  }
  ::v-deep .el-carousel--horizontal {
    height: 100%;
  }
  ::v-deep .el-carousel__container {
    height: 100%;
  }
  img {
    cursor: pointer;
    width: 100%;
    height: 100%;
    object-fit: fill;
    display: block;
    margin: auto;
  }
}
</style>
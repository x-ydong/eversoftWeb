<template>
  <el-dialog
    :title="title"
    append-to-body
    :close-on-click-modal="false"
    :visible="dailogVisible"
    width="800px"
    :before-close="close"
  >
    <el-carousel height="400px">
      <el-carousel-item v-for="(item, index) in picList" :key="index">
        <el-image :src="item"></el-image>
      </el-carousel-item>
    </el-carousel>
  </el-dialog>
</template>

<script>
export default {
  name: "picPreview",
  props: {
    picList: {
      type: Array,
      default: []
    },
    title: {
      type: String,
      default: "图片预览"
    }
  },
  data() {
    return {
      dailogVisible: false
    };
  },
  methods: {
    open() {
      this.dailogVisible = true;
    },

    close() {
      this.dailogVisible = false;
    }
  }
};
</script>

<style></style>

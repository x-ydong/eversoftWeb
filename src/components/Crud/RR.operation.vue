<!--搜索与重置-->
<template>
  <span>
    <el-button class="filter-item" size="mini" type="success" icon="el-icon-search" @click="crud.toQuery">搜索</el-button>
    <el-button v-if="crud.optShow.reset" class="filter-item" size="mini" type="warning" icon="el-icon-refresh-left" @click="reset">重置</el-button>
    <el-button
      v-if="crud.optShow.column"
      class="filter-item"
      size="mini"
      type="primary"
      icon="el-icon-edit"
      @click="columnConfig"
    >编辑列</el-button>
  </span>
</template>
<script>
import { crud } from '@crud/crud'
import ColumnConfig from "../ColumnConfig1";
import { iframeLocation } from "@/utils/index.js";
export default {
  mixins: [crud()],
  props: {
    itemClass: {
      type: String,
      required: false,
      default: ''
    },
    formData: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    reset() {
      this.$emit('beforeReset')
      this.crud.resetQuery()
      this.$emit('clearParams')
    },
    /**
     * 编辑列/表单
     */
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.formData,
          },
        },
        area: ["1000px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    // 保存column
    saveColumn(data) {
      console.log('12345', data);
      this.$parent.saveColumn(data);
    },
  }
}
</script>

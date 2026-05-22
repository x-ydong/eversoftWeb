<template>
  <el-dialog
    title="瓦楞配方"
    :visible.sync="dialogVisible"
    width="650px"
    top="15vh"
    :before-close="handleClose"
    center
  >
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      border
      style="width: 100%;max-height:500px;"
    >
      <el-table-column
        prop="sort"
        label="序号"
        align="center"
      />
      <el-table-column
        prop="recipe"
        label="配方"
        align="center"
      />
      <el-table-column
        prop="type"
        label="类型"
        align="center"
      />
      <el-table-column
        prop="materialName"
        label="物料名称"
        align="center"
      />
      <el-table-column
        prop="size"
        label="规格"
        align="center"
      />
      <el-table-column
        prop="shrinkageThan"
        label="缩比"
        align="center"
      />
      <el-table-column
        prop="usedKg"
        label="使用公斤"
        align="center"
      />
    </el-table>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false;tableData=[]">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { getCorrugationDetails } from '@/api/production/plan'
export default {
  data() {
    return {
      dialogVisible: false,
      tableLoading: false,
      tableData: []
    }
  },
  methods: {
    async getTable(id) {
      this.dialogVisible = true
      this.tableLoading = true
      const res = await getCorrugationDetails(id)
      if (res.success) {
        this.tableLoading = false
        this.tableData = res.data.content
      } else {
        this.tableLoading = false
      }
    }
  }
}
</script>

<style lang="sass" scoped>

</style>

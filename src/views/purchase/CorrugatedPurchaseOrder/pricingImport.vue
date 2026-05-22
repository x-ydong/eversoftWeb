<template>
  <div class="main">
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      border
      style="width:805px;"
      height="560"
      @select="tableChecked"
      @select-all="tableCheckedAll"
    >
      <el-table-column
        type="selection"
        width="55"
      />
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          :key="index"
          :prop="item.field"
          :label="item.title"
          show-overflow-tooltip
          align="center"
        />
      </template>
    </el-table>
    <div class="footer">
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :disabled="checkTable.length!==1" @click="checkeSuccess">确定</el-button>
    </div>
  </div>
</template>

<script>
import * as purchaseOrderApi from '@/api/purchase/order'
export default {
  props: {
    layerid: {
      type: String
    },
    materialId: {
      type: String
    }
  },
  data() {
    return {
      tableData: [],
      tableLoading: false,
      checkTable: [],
      tableColumn: [
        {
          display: true,
          field: 'outCorrugatedName',
          title: '外部代码',
          width: null
        },
        {
          display: true,
          field: 'inCorrugatedName',
          title: '内部代码',
          width: null
        },
        { display: true, field: 'squarePrice', title: '平方价', width: null },
        {
          display: true,
          field: 'priceSize',
          title: '计价尺寸',
          width: null
        },
        {
          display: true,
          field: 'edgeDamageLength',
          title: '边损长',
          width: null
        },
        {
          display: true,
          field: 'edgeDamageWidth',
          title: '边损宽',
          width: null
        },
        { display: true, field: 'price', title: '参考价', width: null }
      ]
    }
  },
  mounted() {
    this.getTable()
  },
  methods: {
    async getTable() {
      this.tableLoading = true
      const res = await purchaseOrderApi.getPricing(this.materialId)
      if (res.success) {
        this.tableData = res.data.content
        this.tableLoading = false
      } else {
        this.tableLoading = false
      }
    },
    close() {
      this.$layer.close(this.layerid)
    },
    checkeSuccess() {
      this.$parent.pricingPriceOver(this.checkTable)
      this.close()
    },
    // 表格勾选
    tableChecked(selection, row) {
      this.checkTable = [...selection]
    },
    // 表格全选
    tableCheckedAll(selection) {
      this.checkTable = [...selection]
    }
  }
}
</script>

<style lang="scss" scoped>
.main{
  padding: 10px;
}
.footer{
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>

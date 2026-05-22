<template>
  <!-- 回单记录 -->
  <div class="record">
    <div class="title">回单记录</div>
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      lazy
      stripe
      highlight-current-row
      :data="crud.data"
      row-key="id"
      :header-cell-style="{ backgroundColor: '#f9f9fb' }"
      @select="crud.selectChange"
      @select-all="crud.selectAllChange"
      @selection-change="crud.selectionChangeHandler"
    >
      <el-table-column :show-overflow-tooltip="true" label="回收数" align="center" prop="number" />
      <el-table-column :show-overflow-tooltip="true" label="单价" align="center" prop="price" />
      <el-table-column :show-overflow-tooltip="true" label="金额" align="center" prop="amount" />
      <el-table-column :show-overflow-tooltip="true" label="收货人" align="center" prop="receivePeopleName" />
      <el-table-column :show-overflow-tooltip="true" label="本次损耗" align="center" prop="lossNumber" />
      <el-table-column :show-overflow-tooltip="true" label="回收托盘" align="center" prop="recycleNumber" />
      <el-table-column :show-overflow-tooltip="true" label="确认数量" align="center" prop="confirmNumber" />
      <el-table-column :show-overflow-tooltip="true" label="收货时间" align="center" prop="reqTime" />
      <el-table-column :show-overflow-tooltip="true" label="备注" align="center" prop="receiveRemark" />
      <el-table-column label="操作" align="center">
        <template slot-scope="scope">
          <el-button icon="el-icon-document-remove" size="mini" type="danger" @click="back(scope.row)">
            驳回
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination />
  </div>
</template>

<script>
import CRUD, { presenter, crud } from '@crud/crud'
import pagination from '@crud/Pagination'
import { rejectReceive } from '@/api/out/out'

export default {
  name: 'Record',
  components: {
    pagination
  },
  mixins: [presenter(), crud()],
  props: {
    backBillId: {
      type: String,
      required: true
    }
  },
  cruds() {
    const outDetailId = this.propsData.backBillId
    return CRUD({
      url: '/mes/out/receiveHistory',
      params: {
        outDetailId
      }
    })
  },
  data() {
    return {}
  },
  methods: {
    // 回单驳回
    async back(row) {
      const res = await rejectReceive(row.id)
      if (res.success) {
        this.$message.success('操作成功')
        this.crud.refresh()
        this.$emit('refresh')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.record {
  .title {
    font-size: 16px;
    font-weight: bold;
    padding: 5px 0;
  }
}
 ::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>

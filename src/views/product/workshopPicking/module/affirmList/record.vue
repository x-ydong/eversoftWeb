<template>
  <!-- 回单记录 -->
  <div class="record">
    <div class="title">领料记录</div>
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      lazy
      stripe
      highlight-current-row
      :data="crud.data"
      row-key="id"
      max-height="500"
      :header-cell-style="{ backgroundColor: '#f9f9fb' }"
      @select="crud.selectChange"
      @select-all="crud.selectAllChange"
      @selection-change="crud.selectionChangeHandler"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="item.field !== 'enabled'"
          align="center"
        />
      </template>
      <el-table-column min-width="10px" />
      <el-table-column label="操作" align="center">
        <template slot-scope="scope">
          <el-button  icon="el-icon-document-remove" size="mini" type="danger" @click="back(scope.row)">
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
import WordshopPicking from '@/api/product/wordshopPicking.js'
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
    const id = this.propsData.backBillId
    return CRUD({
      url: '/mes/material-confirm/queryRecord',
      params: {
        id
      }
    })
  },
  data() {
    return {
      tableColumn: []
    }
  },
  mounted() {
    this.affirmRecordColumn()
  },
  methods: {
    // 回单驳回
    async back(row) {
      const res = await WordshopPicking.confirmReject(row)
      if (res.success) {
        this.$message.success('驳回成功')
        console.log(res.data.content)
        this.crud.refresh()
      }
    },
    async affirmRecordColumn() {
      const res = await WordshopPicking.affirmRecordColumn()
      if (res.success) {
        this.tableColumn = res.data.content
        console.log(res.data.content)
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

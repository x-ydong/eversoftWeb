<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <div>
        <el-input
          v-model="blurry"
          placeholder="请输入搜索内容"
          clearable
          style="width:240px;margin-bottom:10px;"
          @change="getTable"
        />
      </div>
      <el-button v-permission="['admin','corrugated:add']" icon="el-icon-plus" type="primary" @click="add">新增</el-button>
    </div>
    <el-table
      ref="table"
      v-loading="tableDataLoading"
      border
      class="tableData"
      :data="tableData"
      style="width: 100%;"
      :row-key="getRowKeys"
    >
      <el-table-column prop="items" type="expand">
        <template slot-scope="scope">
          <el-table
            :data="scope.row.tableData"
            style="width:100%;padding:0;"
          >
            <el-table-column width="48" />
            <el-table-column
              show-overflow-tooltip
              label="代号"
              prop="code"
              width="150px"
            />
            <el-table-column
              show-overflow-tooltip
              label="材质名称"
              prop="name"
              width="150px"
            />
            <el-table-column
              show-overflow-tooltip
              label="创建时间"
              prop="gmtCreate"
              width="180px"
            />
            <!-- <el-table-column /> -->
          </el-table>
        </template>
      </el-table-column>
      <el-table-column
        prop="name"
        label="供应商"
      />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin','corrugated:edit']"
        label="操作"
        width="130px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button icon="el-icon-edit" v-permission="['admin','corrugated:edit']" type="primary" @click="edit(scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!--表单渲染-->
    <eForm ref="form" @closeForm="getTable" />
  </div>
</template>

<script>
import corrugated from '@/api/base/corrugated'
import eForm from './module/form'
export default {
  name: 'Corrugated',
  components: {
    eForm
  },
  data() {
    return {
      tableData: [],
      tableDataLoading: false,
      blurry: ''
      // permission: {
      //   add: ['admin', 'corrugated:add'],
      //   edit: ['admin', 'corrugated:edit'],
      //   del: ['admin', 'corrugated:del']
      // }
    }
  },
  created() {
    this.getTable()
  },
  methods: {
    async getTable() {
      this.tableDataLoading = true
      const params = {
        blurry: this.blurry || null
      }
      const res = await corrugated.getTable(params)
      if (res.success) {
        const arr = []
        Object.keys(res.data).forEach(key => {
          if (res.data[key].length > 0) {
            arr.push({
              index: arr.length,
              name: key,
              supplierId: res.data[key][0].supplierId,
              tableData: res.data[key]
            })
          }
        })
        this.tableData = [...arr]
        this.tableDataLoading = false
      }
    },
    add() {
      this.$refs.form.showDio()
    },
    edit(row) {
      this.$refs.form.showDio(row)
    },
    getRowKeys(row) {
      return row.index
    }

  }
}
</script>

<style  lang="scss" scoped>
.tableData ::v-deep.el-table__expanded-cell{
  padding: 0 !important;
}
</style>

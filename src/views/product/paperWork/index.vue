<template>
  <div class="app-container">
    <div class="head-container">
      <div>
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入你要搜索的内容"
          style="width: 200px"
          class="filter-item"
        />
        <el-button
          class="filter-item"
          size="mini"
          type="success"
          icon="el-icon-search"
          @click="getlist"
        >搜索</el-button>
        <el-button
          class="filter-item"
          size="mini"
          type="warning"
          icon="el-icon-refresh-right"
          @click="reset"
        >重置</el-button>
      </div>
    </div>

    <div class="head-container">
      <el-button
        class="filter-item"
        size="mini"
        type="primary"
        icon="el-icon-plus"
        @click="add"
      >新增</el-button>
    </div>

    <!--表格渲染-->
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="workCode" label="工单号" width="180" />
      <el-table-column prop="code" label="复卷单号" width="180" />
      <el-table-column prop="customerName" label="公司" width="180" />
      <el-table-column prop="prodName" label="成品简称" width="180" />
      <el-table-column prop="machineName" label="设备名称" width="180" />
      <el-table-column prop="deliveryTime" label="交货时间" width="180" />
      <el-table-column label="操作" fixed="right" width="350">
        <template slot-scope="scope">
          <div class="my-buttons">
            <el-button
              size="mini"
              type="success"
              icon="el-icon-s-order"
              :disabled="scope.row.state === 'DELETED'||scope.row.state === 'SAVED'"
              @click="receipt(scope.row.id,scope.row.machineName,scope.row.state)"
            >回单</el-button>
            <el-button
              icon="el-icon-edit"
              size="mini"
              type="primary"
              @click="handleEdit(scope.row.id)"
            >编辑</el-button>
            <el-button
              size="mini"
              type="danger"
              icon="el-icon-document-remove"
              :disabled="scope.row.state === 'REVIEWED'||scope.row.state === 'DELETED'"
              @click="rejectclick(scope.row)"
            >驳回</el-button>
            <el-button
              size="mini"
              type="warning"
              icon="el-icon-circle-check"
              :disabled="scope.row.state !== 'REVIEWED'"
              @click="okclick(scope.row)"
            >完成</el-button>
            <el-button
              size="mini"
              type="danger"
              icon="el-icon-delete"
              :disabled="scope.row.state === 'DELETED'"
              @click="handleDelete(scope.row.id)"
            >作废</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!--分页组件-->
    <el-pagination
      :current-page="query.current"
      :page-sizes="[10, 20, 30, 40, 50, 100]"
      :page-size="query.size"
      layout="total, prev, pager, next, sizes"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import * as crudMat from '@/api/paperWork/rollCut'
import AddEditReview from './module/form'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import fromok from './module/formok'
const defaultQuery = {
  blurry: '',
  gmtCreate: '',
  sort: ['id,desc'],
  current: 1,
  size: 10
}
export default {
  data() {
    return {
      tableData: [],
      query: {
        blurry: '',
        gmtCreate: '',
        sort: ['id,desc'],
        current: 1,
        size: 10
      },
      loading: true,
      total: 0
    }
  },

  mounted() {
    this.getlist()
  },

  methods: {
    rejectclick(item) {
      crudMat.rejectSavelist(item).then((res) => {
        if (res.success) {
          this.$message.success('驳回成功')
          this.getlist()
        }
      })
    },
    okclick(item) {
      crudMat.okSavelist(item).then((res) => {
        if (res.success) {
          this.$message.success('完成成功')
          this.getlist()
        }
      })
    },
    receipt(id, workPartName, state) {
      // return
      this.$layer.iframe({
        content: {
          content: fromok,
          parent: this,
          data: {
            id: id,
            workPartName: workPartName,
            state: state
          }
        },
        area: defaultWindowSize(),
        title: '完工界面',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        end: () => {}
      })
    },
    handleEdit(id) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: {
            id: id
          }
        },
        area: ['1100px', '660px'],
        title: '修改复卷单',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: '#eee',
        end: () => {
          this.getlist()
        }
      })
    },
    add() {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: {
            id: null
          }
        },
        area: ['1100px', '620px'],
        title: '新增复卷单',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: '#eee',
        end: () => {
          this.getlist()
        }
      })
    },
    // 获取数据
    getlist() {
      this.loading = true
      crudMat.getResourceVo(this.query).then((res) => {
        this.loading = false
        if (res.success) {
          this.tableData = res.data.content
          this.total = res.data.totalElements
        }
      })
    },
    // 作废
    handleDelete(id) {
      crudMat.del(id).then((res) => {
        this.loading = false
        if (res.success) {
          this.$message.success('作废成功')
          this.getlist()
        }
      })
    },
    // 重置
    reset() {
      this.query = defaultQuery
      this.getlist()
    },

    handleCurrentChange(val) {
      this.query.current = val
      this.getlist()
    },

    handleSizeChange(val) {
      this.query.size = val
      this.getlist()
    }
  }
}
</script>
<style lang="scss" scoped>

.my-buttons {
  display: flex;
  justify-content: center;
  ::v-deep .el-button--mini {
    padding: 7px;
    margin-right: 5px;
  }
}
</style>

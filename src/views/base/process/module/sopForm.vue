<template>
  <div class="app-container">
    <div class="add">
      <el-form :inline="true" class="demo-form-inline">
        <el-form-item>
          <el-button type="success" @click="add">添加</el-button>
        </el-form-item>
        <el-form-item>
          <el-button type="warning" @click="importSopBtn">导入</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="tableData" style="width: 100%">
        <el-table-column width="50" type="index">
        </el-table-column>
        <el-table-column prop="name" label="工艺要求" width="180">
          <template slot-scope="scope">
            <el-input v-model="scope.row.detail" @blur="processNameBlur(scope.row)"> </el-input>
          </template>
        </el-table-column>
        <!-- <el-table-column prop="name" label="是否启用" width="180">
          <template slot-scope="scope">
            <el-switch v-model="scope.row.enabled" @change="switchChange($event, scope.row)" active-color="#13ce66"
              inactive-color="#ff4949">
            </el-switch>
          </template>
        </el-table-column> -->
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button size="mini" type="danger" @click="handleDelete(scope.$index, scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!--  -->
      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
        :page-sizes="[10, 20, 30, 40]" layout="total, sizes, prev, pager, next" :total="total">
      </el-pagination>
    </div>
  </div>
</template>

<script>
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import { sopModel, sopModelCreate, importData, delSop } from '@/api/base/sopModel'
import importSop from './importSop'
export default {
  name: 'sopForm',
  props: {
    row: {
      type: Object,
      default: () => { },
    }
  },
  data() {
    return {
      processTypeData: [],
      tableData: [],
      total: '',
      query: {
        size: 10,
        current: 1
      }
    }
  },
  mounted() {
    this.getData()
  },
  methods: {
    async handleDelete(index, row) {
      if (row.id) {
        const res = await delSop(row.id)
        if (res.success) {
          this.$message.success('删除成功')
          this.getData()
        }
      }
      this.tableData.splice(index,1)

    },
    // 接收 导入数据
    async importSopData(list) {
      try {
        const res = await importData(list, this.row.id)
        if (res.success) {
          this.$message.success('导入成功')
          this.getData()
        }
      } catch (error) {
        this.$message.error('导入失败')
      }
    },
    add() {
      this.tableData.push({
        enabled: true,
        detail: "",
        processId: this.row.id,
        // processName: this.row.processTypeName
      })
    },
    importSopBtn() {
      this.$layer.iframe({
        content: {
          content: importSop,
          parent: this,
          data: {
            row: this.row
          },
        },
        shadeClose: false,
        maxmin: false,
        shade: true,
        area: ["500px", "800px"],
        offset: iframeLocation(),
        title: "导入SOP模板",
        backgroundColor: "#eee",
      });
    },
    async processNameBlur(row) {
      console.log(row)
      try {
        if (!row.detail) {
          this.$message.warning('请填写工艺要求')
          return
        }
        const res = await sopModelCreate(row)
      } catch (error) {
        console.log(error)
      }
    },
    async switchChange(e, row) {
      try {
        const res = await sopModelCreate(row)
      } catch (error) {
        console.log(error)
      }
    },
    handleSizeChange(val) {
      this.query.size = val
      this.getData()
    },
    handleCurrentChange(val) {
      this.query.current = val
      this.getData()
    },
    async getData() {
      const query = Object.assign(this.query, { processId: this.row.id })
      const res = await sopModel(query)
      if (res.success) {
        this.tableData = res.data.content
        this.total = res.data.totalElements;
      }
    }
  }
}
</script>


<style lang="scss" scoped>
.app-container {
  padding-top: 10px;
}
</style>
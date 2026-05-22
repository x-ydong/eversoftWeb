<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :visible.sync="show"
    :title="title"
    width="720px"
    destroy-on-close
    @close="close"
  >
    <el-form ref="form" :inline="true" :model="form" :rules="rules" size="small" label-width="70px">
      <el-form-item label="供应商" prop="supplierId">
        <el-select
          v-model="form.supplierId"
          placeholder="请选择"
          style="width: 200px"
          filterable
          @change="supplierIdChange"
        >
          <el-option v-for="item in supplierSelect" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <div style="display:inline-block;margin-left: 340px;">
        <el-button icon="el-icon-plus" circle @click="addTableRow" />
      </div>
    </el-form>
    <el-table
      v-loading="tableDataLoading"
      :data="form.tableData"
      border
      style="width: 100%"
      height="450px"
      highlight-current-row
    >
      <el-table-column align="center" prop="code" label="代号">
        <template slot-scope="scope">
          <el-input v-model="scope.row.code" @change="rowChange(scope.row)" />
        </template>
      </el-table-column>
      <el-table-column
        v-if="form.supplierId !== '内部代码'"
        align="center"
        prop="pid"
        label="内部代号"
      >
        <template slot-scope="scope">
          <el-select
            v-if="form.supplierId!=='内部代码'"
            v-model="scope.row.pid"
            placeholder="请选择"
            filterable
            clearable
            @change="pidChange(scope.row)"
          >
            <el-option
              v-for="item in corrugatedCodeSlect"
              :key="item.id"
              :label="item.code"
              :value="item.id"
            >
              <div class="optionRow">
                <div>
                  <span class="title">内部代号:</span>
                  <el-tooltip class="item" effect="dark" :content="item.pid" placement="bottom">
                    <span>{{ item.code }}</span>
                  </el-tooltip>
                </div>
                <div>
                  <span class="title">材质:</span>
                  <el-tooltip class="item" effect="dark" :content="item.name" placement="bottom">
                    <span>{{ item.name }}</span>
                  </el-tooltip>
                </div>
              </div>
            </el-option>
          </el-select>
          <el-input v-else v-model="scope.row.pid" readonly />
        </template>
      </el-table-column>
      <el-table-column align="center" prop="name" label="材质">
        <template slot-scope="scope">
          <el-input v-model="scope.row.name" />
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button size="mini" @click="save(scope.row)">保存</el-button>
          <el-popconfirm
            title="确认删除该数据吗?"
            @confirm="handleDelete(scope.row)"
          >
            <el-button
              slot="reference"
              v-permission="['admin', 'corrugated:del']"
              size="mini"
              type="danger"
              :disabled="!scope.row.id"
            >删除</el-button>
          </el-popconfirm>

        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<script>
import corrugated from '@/api/base/corrugated'
export default {
  data() {
    return {
      rules: {
        // supplierId: [
        //   { required: true, message: '请选择供应商', trigger: 'change' }
        // ]
      },
      formCopy: {
        tableData: [],
        supplierId: ''
      },
      form: {
        tableData: [],
        supplierId: ''
      },
      supplierSelect: [],
      show: false,
      title: '新增瓦楞配方',
      tableDataLoading: false,
      // 内部代码下拉框数据源
      corrugatedCodeSlect: []
    }
  },
  mounted() {
    this.getSupplierSelect()
  },
  methods: {
    // 获取内部代码下拉框
    async getCorrugatedCodeSlect() {
      const res = await corrugated.getTable({ supplierId: null })
      if (res.success) {
        let arr = []
        let arr2 = []
        Object.keys(res.data).forEach(key => {
          arr = [...res.data[key]]
          arr2 = arr2.concat(arr)
        })
        this.corrugatedCodeSlect = arr2.filter(item => item.supplierId == null || item.supplierId == '')
      }
    },
    showDio(form) {
      if (form) {
        this.form = JSON.parse(JSON.stringify(form))
        this.title = '编辑瓦楞配方'
      } else {
        this.form = this.formCopy
        this.title = '新增瓦楞配方'
        this.form.supplierId = '内部代码'
      }
      this.supplierIdChange(this.form.supplierId)
      this.show = true
    },
    // 获取供应商数据
    async getSupplierSelect() {
      const res = await corrugated.getSupplier()
      if (res.success) {
        res.data.content.unshift({
          enableLocation: false,
          key: '内部代码',
          label: '内部代码',
          name: null,
          value: '内部代码'
        })
        this.supplierSelect = res.data.content
      }
    },
    // 供应商选择
    async supplierIdChange(id) {
      if (id == '内部代码') {
        id = null
      } else {
        this.getCorrugatedCodeSlect()
      }
      const res2 = await corrugated.getTable({ supplierId: id })
      this.tableDataLoading = true
      if (res2.success) {
        this.form.tableData = []
        let formTableData = []
        let tableData = []
        if (id == null) {
          Object.keys(res2.data).forEach(key => {
            tableData = [...res2.data[key]]
            formTableData = formTableData.concat(tableData)
          })
          this.form.tableData = formTableData.filter(item => item.supplierId == null || item.supplierId == '')
        } else {
          Object.keys(res2.data).forEach(key => {
            this.form.tableData = [...res2.data[key]]
          })
        }
        this.tableDataLoading = false
      }
    },
    // 内部代号改变
    rowChange(row) {
      if(this.form.tableData.filter(item=>item.code == row.code).length > 1){
        this.$set(row, 'code', '')
        this.$message({
          message: '代号不能重复',
          type: 'error'
        })
        return true
      }
      if (this.form.supplierId == '内部代码') {
        this.$set(row, 'pid', row.code)
      }
    },
    //选择内部代号带入材质
    pidChange(row){
      const pidRow = this.corrugatedCodeSlect.find(item=>item.id == row.pid)
      row.name = pidRow.name
    },
    // 添加行
    addTableRow() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.form.tableData.push({
            name: '',
            code: '',
            pid: '',
            id: null
          })
        } else {
          return false
        }
      })
    },
    // 保存
    async save(row) {
      if (!row.code || !row.name) {
        this.$message({
          message: '请输入代号,材质',
          type: 'error'
        })
        return
      }
      const params = { ...row, supplierId: this.form.supplierId }
      if (params.supplierId == '内部代码') {
        params.supplierId = null
        params.pid = null
      }
      const res = await corrugated.save(params)
      if (res.success) {
        this.$message({
          message: '保存成功',
          type: 'success'
        })
        this.supplierIdChange(this.form.supplierId || null)
      }
    },
    // 删除
    async handleDelete(row) {
      const res = await corrugated.del(row.id)
      if (res.success) {
        this.$message({
          message: '删除成功',
          type: 'success'
        })
        const arr = []
        this.form.tableData.some(item => {
          if (item.id !== row.id) {
            arr.push(item)
          }
        })
        this.form.tableData = [...arr]
      }
    },
    close() {
      this.form = this.formCopy
      this.show = false
      this.$emit('closeForm')
    }
  }
}
</script>

<style lang="scss" scoped>
  .optionRow{
    display: flex;
    align-items: center;
    div{
      min-width:150px;
      max-width:150px;
      .title{
        font-weight: 600;
      }
    }
  }
</style>

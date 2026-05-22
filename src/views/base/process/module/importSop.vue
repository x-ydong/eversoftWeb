<template>
  <div class="app-container">
    <div class="add">
      <el-form :inline="true" :model="formInline" class="demo-form-inline">
        <el-form-item label="">
          <el-cascader v-model="formInline.value" ref="formCascader" :options="processTypeData"
            :props="{  checkStrictly: true, value: 'id', label: 'label' }" collapse-tags clearable @change="casscaderChange">
          </el-cascader>
        </el-form-item>
        <el-form-item>
          <el-input v-model="value" placeholder="请输入内容"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="success" @click="search">搜索</el-button>
        </el-form-item>
        <el-form-item>
          <el-button type="warning" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="tableData" style="width: 100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55">
        </el-table-column>
        <el-table-column prop="processName" label="工艺名称" width="180">
        </el-table-column>
        <el-table-column prop="detail" label="SOP模板" width="180">
        </el-table-column>
      </el-table>

      <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
        :page-sizes="[10, 20, 30, 40]" layout="total, sizes, prev, pager, next" :total="total">
      </el-pagination>

      <div style="display:flex;justify-content: end;">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">确定</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import crudProcs from '@/api/base/processType'
import { sopModel } from '@/api/base/sopModel'
export default {
  name: 'sopForm',
  props: {
    layerid: {
      type: String,
      default: "",
    },
    row:{
      type:Object
    }
  },
  data() {
    return {
      processTypeData: [],
      total: 5,
      query: {
        size: 10,
        current: 1
      },
      tableData: [],
      formInline: {
        value: []
      },
      value: '',
      modelIds:[]
    }
  },
  mounted() {
    this.getTreeData()
    this.getData()
  },
  methods: {
    casscaderChange(val){
      console.log(val,'3333')
    },
    search() {
      console.log(this.row)
      const processTypeId = this.formInline.value[this.formInline.value.length - 1]
      // this.query.processId = this.row.id
      this.query.processTypeId = processTypeId
      this.query.blurry = this.value
      this.getData()
    },
    reset() {
      this.query = {
        size: 10,
        current: 1
      }
      this.getData()
    },
    handleSelectionChange(val) {
      this.modelIds =[]
      val.forEach(item=>{
        this.modelIds.push(item.id)
      })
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
      const query = Object.assign(this.query)
      console.log('query',query)
      const res = await sopModel(query)
      if (res.success) {
        this.tableData = res.data.content
        this.total = res.data.totalElements;
      }
    },
    cancel() {
      this.$layer.close(this.layerid)
    },
    confirm(){
      this.$parent.importSopData(this.modelIds)
      this.$layer.close(this.layerid)
    },
    // 直接获取树数据
    async getTreeData() {
      function fn(data) {
        if (data.children && data.children.length > 0) {
          const arr = data.children.filter(item => item.enabled)
          if (arr.length > 0) {
            data.children = arr
            data.children.forEach(item => {
              if (item.children && item.children.length > 0) fn(item)
            })
          } else {
            delete data.children
          }
        }
      }
      const res = await crudProcs.queryProcessTypeTree()
      console.log(res, 'res')

      if (res.success) {
        if (!this.checked) {
          res.data.content = res.data.content.filter(item => item.enabled)
          res.data.content.forEach(item => fn(item))
        }
        this.processTypeData = res.data.content
      }

      console.log(this.processTypeData)
    },

  }
}
</script>


<style lang="scss" scoped>
.app-container {
  padding-top: 10px;
}
</style>